import { describe, test } from "node:test";
import assert from "node:assert/strict";

import {
  formatReferralCommissionRate,
  getReferralGuideConditions,
  REFERRAL_CONDITIONS_UNAVAILABLE_MESSAGE,
} from "@/lib/referral-guide-conditions";

describe("conditions de parrainage du Guide", () => {
  test("présente une rémunération illimitée avec les données exactes de Django", () => {
    const conditions = getReferralGuideConditions({
      commissionRate: "5.00",
      subscriptionCommissionLimit: null,
    });

    assert.equal(conditions.kind, "unlimited");
    if (conditions.kind !== "unlimited") return;
    assert.equal(conditions.commissionRate, "5");
    assert.equal(conditions.paymentLabel, "Illimité");
    assert.equal(conditions.durationLabel, "Sans limite prédéfinie");
    assert.match(conditions.explanation, /chaque paiement d'abonnement validé/);
    assert.match(conditions.explanation, /sans limitation du nombre de paiements/);
  });

  test("retire uniquement les décimales non significatives du taux affiché", () => {
    assert.equal(formatReferralCommissionRate("5.00"), "5");
    assert.equal(formatReferralCommissionRate("5.50"), "5.5");
    assert.equal(formatReferralCommissionRate("0.25"), "0.25");
  });

  test("présente les limites 1, 3, 6 et 12 en paiements et mois", () => {
    for (const limit of [1, 3, 6, 12]) {
      const conditions = getReferralGuideConditions({
        commissionRate: "10.00",
        subscriptionCommissionLimit: limit,
      });

      assert.equal(conditions.kind, "limited");
      if (conditions.kind !== "limited") continue;
      assert.equal(conditions.paymentLabel, `${limit} ${limit === 1 ? "paiement" : "paiements"}`);
      assert.equal(conditions.durationLabel, `${limit} mois`);
      assert.match(conditions.explanation, new RegExp(`${limit} mois de rémunération`));
      assert.match(conditions.clarification, /nombre de paiements et non en mois calendaires/);
    }
  });

  test("n'affiche pas la rémunération comme un revenu quand le taux ou la limite vaut zéro", () => {
    for (const config of [
      { commissionRate: "0.00", subscriptionCommissionLimit: null },
      { commissionRate: "5.00", subscriptionCommissionLimit: 0 },
    ]) {
      const conditions = getReferralGuideConditions(config);
      assert.equal(conditions.kind, "disabled");
      assert.equal(
        conditions.message,
        "Aucune nouvelle commission de parrainage n’est actuellement générée.",
      );
    }
  });

  test("n'invente aucune condition lorsque l'API est indisponible", () => {
    assert.deepEqual(getReferralGuideConditions(null), {
      kind: "unavailable",
      message: REFERRAL_CONDITIONS_UNAVAILABLE_MESSAGE,
    });
  });
});
