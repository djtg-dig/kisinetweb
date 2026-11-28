import type { PharmacySummary } from "@/lib/api";

const PLAN_RANK: Record<string, number> = {
  BASIC: 1,
  STANDARD: 2,
  ENTERPRISE: 3,
};

export function isPaidSubscriptionActive(pharmacy: PharmacySummary) {
  if (
    pharmacy.subscriptionStatus !== "ACTIVE" ||
    pharmacy.subscriptionIsTrialActive ||
    !pharmacy.subscriptionExpiresAt
  ) {
    return false;
  }

  const expiry = new Date(pharmacy.subscriptionExpiresAt);
  return !Number.isNaN(expiry.getTime()) && expiry.getTime() > Date.now();
}

export function getSubscriptionPurchaseError(
  pharmacy: PharmacySummary | null,
  requestedPlan?: string,
) {
  return getSubscriptionPurchaseRestriction(pharmacy, requestedPlan)?.message || "";
}

export type SubscriptionPurchaseRestriction = {
  kind: "SAME_PLAN" | "LOWER_PLAN";
  currentPlan: string;
  message: string;
};

export function getSubscriptionPurchaseRestriction(
  pharmacy: PharmacySummary | null,
  requestedPlan?: string,
): SubscriptionPurchaseRestriction | null {
  if (!pharmacy || !requestedPlan || !isPaidSubscriptionActive(pharmacy)) {
    return null;
  }

  const currentPlan = (pharmacy.planName || "").trim();
  const currentRank = PLAN_RANK[currentPlan.toUpperCase()] || 0;
  const requestedRank = PLAN_RANK[requestedPlan.toUpperCase()] || 0;
  if (!currentRank || !requestedRank) {
    return null;
  }
  if (requestedRank === currentRank) {
    return {
      kind: "SAME_PLAN",
      currentPlan,
      message: "Votre pharmacie bénéficie déjà de ce forfait jusqu'à son expiration.",
    };
  }
  if (requestedRank < currentRank) {
    return {
      kind: "LOWER_PLAN",
      currentPlan,
      message: "Un forfait inférieur ne peut pas être acheté tant que l'abonnement actuel est valide.",
    };
  }
  return null;
}
