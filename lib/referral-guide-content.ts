import type { PharmacyPlan } from "@/lib/api";
import type { ReferralGuideConditions } from "@/lib/referral-guide-conditions";

type ActiveReferralGuideConditions = Extract<
  ReferralGuideConditions,
  { kind: "unlimited" | "limited" }
>;

export type ReferralDurationIllustration = {
  paymentFrequency: string;
  equivalentDuration: string;
};

export type ReferralRevenueExample = {
  referredPharmacies: number;
  monthlyCommission: string;
  cumulativeCommission: string;
};

export type ReferralRevenueProjection = {
  planName: string;
  monthlyPrice: string;
  currency: string;
  cumulativeLabel: string;
  examples: ReferralRevenueExample[];
};

function isActiveConditions(
  conditions: ReferralGuideConditions,
): conditions is ActiveReferralGuideConditions {
  return conditions.kind === "unlimited" || conditions.kind === "limited";
}

function formatMoney(value: number, currency: string): string {
  try {
    return new Intl.NumberFormat("fr-FR", {
      style: "currency",
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  } catch {
    return `${value.toFixed(2)} ${currency}`;
  }
}

function usableMonthlyPlan(plans: PharmacyPlan[]) {
  return plans.find((plan) => {
    const monthlyPrice = Number(plan.priceMonthly);
    return Boolean(plan.name && plan.currency) && Number.isFinite(monthlyPrice) && monthlyPrice > 0;
  });
}

export function getReferralDurationIllustrations(
  conditions: ReferralGuideConditions,
): ReferralDurationIllustration[] | null {
  if (conditions.kind !== "limited") {
    return null;
  }

  const payments = Number(conditions.paymentLabel.split(" ")[0]);
  const annualDuration = payments === 1 ? "1 an" : `${payments} ans`;

  return [
    { paymentFrequency: "Paiement mensuel", equivalentDuration: `${payments} mois` },
    { paymentFrequency: "Paiement trimestriel", equivalentDuration: `${payments * 3} mois` },
    { paymentFrequency: "Paiement semestriel", equivalentDuration: `${payments * 6} mois` },
    { paymentFrequency: "Paiement annuel", equivalentDuration: annualDuration },
  ];
}

export function getReferralRevenueProjection(
  conditions: ReferralGuideConditions,
  plans: PharmacyPlan[],
): ReferralRevenueProjection | null {
  if (!isActiveConditions(conditions)) {
    return null;
  }

  const plan = usableMonthlyPlan(plans);
  if (!plan || !plan.priceMonthly || !plan.currency) {
    return null;
  }

  const monthlyPrice = Number(plan.priceMonthly);
  const currency = plan.currency;
  const commissionForOnePayment = monthlyPrice * Number(conditions.commissionRate) / 100;
  const paymentsForIllustration = conditions.kind === "limited"
    ? Number(conditions.paymentLabel.split(" ")[0])
    : 12;
  const cumulativeLabel = conditions.kind === "limited"
    ? `${paymentsForIllustration} paiements mensuels éligibles`
    : "12 paiements mensuels éligibles (illustration)";

  return {
    planName: plan.name,
    monthlyPrice: formatMoney(monthlyPrice, currency),
    currency,
    cumulativeLabel,
    examples: [1, 10, 50, 100].map((referredPharmacies) => ({
      referredPharmacies,
      monthlyCommission: formatMoney(
        commissionForOnePayment * referredPharmacies,
        currency,
      ),
      cumulativeCommission: formatMoney(
        commissionForOnePayment * paymentsForIllustration * referredPharmacies,
        currency,
      ),
    })),
  };
}
