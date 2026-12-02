import "server-only";

import { signedBackendFetch } from "@/lib/server/backend-fetch";
import type { PublicReferralConfig } from "@/lib/referral-guide-conditions";

type UnknownRecord = Record<string, unknown>;

export const PUBLIC_REFERRAL_CONFIG_PATH = "/api/paiements/public/referral-config/";

function isRecord(value: unknown): value is UnknownRecord {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function normalizePublicReferralConfig(value: unknown): PublicReferralConfig | null {
  if (!isRecord(value)) {
    return null;
  }

  const { commission_rate: commissionRate, subscription_commission_limit: limit } = value;
  if (
    typeof commissionRate !== "string" ||
    !/^\d+(?:\.\d{1,2})?$/.test(commissionRate) ||
    (limit !== null &&
      (typeof limit !== "number" || !Number.isSafeInteger(limit) || limit < 0))
  ) {
    return null;
  }

  return {
    commissionRate,
    subscriptionCommissionLimit: limit as number | null,
  };
}

/**
 * Lit la configuration publique à chaque rendu. Une erreur reste une absence de
 * données : le composant Guide affichera alors son message d'indisponibilité,
 * sans inventer de conditions de rémunération.
 */
export async function getPublicReferralConfigServer(): Promise<PublicReferralConfig | null> {
  try {
    const response = await signedBackendFetch({
      path: PUBLIC_REFERRAL_CONFIG_PATH,
      method: "GET",
      headers: { Accept: "application/json" },
      cache: "no-store",
    });

    if (!response.ok) {
      return null;
    }

    return normalizePublicReferralConfig((await response.json()) as unknown);
  } catch {
    return null;
  }
}
