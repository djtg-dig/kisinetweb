import { describe, test } from "node:test";
import assert from "node:assert/strict";

import {
  getReferralDurationIllustrations,
  getReferralRevenueProjection,
} from "@/lib/referral-guide-content";
import { getReferralGuideConditions } from "@/lib/referral-guide-conditions";

const plans = [
  {
    id: 1,
    code: "BASIC",
    name: "Basic",
    description: "",
    priceMonthly: "20.00",
    currency: "USD",
    maxUsers: 1,
    maxBranches: null,
    unlimitedUsers: false,
    unlimitedProducts: false,
    unlimitedBranches: false,
    features: [],
    durations: [],
    highlighted: false,
  },
];

describe("contenu pédagogique du guide de parrainage", () => {
  test("illustre toutes les fréquences à partir de la limite réelle", () => {
    const conditions = getReferralGuideConditions({
      commissionRate: "5.00",
      subscriptionCommissionLimit: 3,
    });

    assert.deepEqual(getReferralDurationIllustrations(conditions), [
      { paymentFrequency: "Paiement mensuel", equivalentDuration: "3 mois" },
      { paymentFrequency: "Paiement trimestriel", equivalentDuration: "9 mois" },
      { paymentFrequency: "Paiement semestriel", equivalentDuration: "18 mois" },
      { paymentFrequency: "Paiement annuel", equivalentDuration: "3 ans" },
    ]);
  });

  test("calcule les exemples avec le tarif public et le taux dynamiques", () => {
    const conditions = getReferralGuideConditions({
      commissionRate: "5.00",
      subscriptionCommissionLimit: 3,
    });
    const projection = getReferralRevenueProjection(conditions, plans);

    assert.ok(projection);
    assert.equal(projection.planName, "Basic");
    assert.equal(projection.cumulativeLabel, "3 paiements mensuels éligibles");
    assert.deepEqual(projection.examples.map((example) => example.referredPharmacies), [1, 10, 50, 100]);
    assert.equal(projection.examples[0]?.monthlyCommission, "1,00 $US");
    assert.equal(projection.examples[0]?.cumulativeCommission, "3,00 $US");
  });

  test("ne calcule aucun revenu lorsque la rémunération est indisponible ou désactivée", () => {
    assert.equal(getReferralRevenueProjection(getReferralGuideConditions(null), plans), null);
    assert.equal(
      getReferralRevenueProjection(
        getReferralGuideConditions({ commissionRate: "0.00", subscriptionCommissionLimit: null }),
        plans,
      ),
      null,
    );
  });
});
