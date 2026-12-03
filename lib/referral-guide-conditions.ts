export type PublicReferralConfig = {
  commissionRate: string;
  subscriptionCommissionLimit: number | null;
};

export type ReferralGuideConditions =
  | {
      kind: "unavailable" | "disabled";
      message: string;
    }
  | {
      kind: "unlimited";
      commissionRate: string;
      paymentLabel: string;
      durationLabel: string;
      explanation: string;
    }
  | {
      kind: "limited";
      commissionRate: string;
      paymentLabel: string;
      durationLabel: string;
      explanation: string;
      clarification: string;
    };

export const REFERRAL_CONDITIONS_UNAVAILABLE_MESSAGE =
  "Les conditions de rémunération du parrainage sont temporairement indisponibles. Veuillez réessayer ultérieurement.";

const REFERRAL_CONDITIONS_DISABLED_MESSAGE =
  "Aucune nouvelle commission de parrainage n’est actuellement générée.";

/** Affiche un pourcentage sans zéros décimaux qui n'apportent aucune information. */
export function formatReferralCommissionRate(rate: string): string {
  const numericRate = Number(rate);
  if (!Number.isFinite(numericRate)) {
    return rate;
  }

  return numericRate.toString();
}

export function getReferralGuideConditions(
  config: PublicReferralConfig | null,
): ReferralGuideConditions {
  if (!config) {
    return { kind: "unavailable", message: REFERRAL_CONDITIONS_UNAVAILABLE_MESSAGE };
  }

  if (
    Number(config.commissionRate) === 0 ||
    config.subscriptionCommissionLimit === 0
  ) {
    return { kind: "disabled", message: REFERRAL_CONDITIONS_DISABLED_MESSAGE };
  }

  if (config.subscriptionCommissionLimit === null) {
    return {
      kind: "unlimited",
      commissionRate: formatReferralCommissionRate(config.commissionRate),
      paymentLabel: "Illimité",
      durationLabel: "Sans limite prédéfinie",
      explanation:
        `Recevez une commission de ${config.commissionRate} % sur chaque paiement d'abonnement validé effectué par une pharmacie que vous avez parrainée. ` +
        "Vous continuez à percevoir vos commissions lors de ses renouvellements, sans limitation du nombre de paiements, tant que le parrainage reste actif et que les conditions du programme sont respectées.",
    };
  }

  const limit = config.subscriptionCommissionLimit;
  const isSingular = limit === 1;
  const paymentLabel = `${limit} ${isSingular ? "paiement" : "paiements"}`;
  const monthLabel = `${limit} mois`;
  const eligiblePayments = isSingular
    ? "le premier paiement d'abonnement éligible"
    : `les ${limit} premiers paiements d'abonnement éligibles`;

  return {
    kind: "limited",
    commissionRate: formatReferralCommissionRate(config.commissionRate),
    paymentLabel,
    durationLabel: monthLabel,
    explanation:
      `Recevez une commission de ${config.commissionRate} % sur ${eligiblePayments} de chaque pharmacie que vous avez parrainée. ` +
      `Cela correspond à ${monthLabel} de rémunération lorsque la pharmacie paie son abonnement tous les mois.`,
    clarification:
      "La limite est calculée en nombre de paiements et non en mois calendaires. Un abonnement de plusieurs mois payé en une seule fois compte comme un seul paiement.",
  };
}
