import type { PaymentOrder } from "@/lib/api";

export const PAYMENT_STATUS_POLL_INTERVAL_MS = 5_000;
export const PAYMENT_STATUS_POLL_TIMEOUT_MS = 120_000;

export function shouldPollPaymentStatus(state: PaymentOrder["attemptState"]) {
  return ["SUBMITTING", "ACCEPTED", "UNKNOWN"].includes(state);
}

export function nextPaymentStatusPollDelay(state: PaymentOrder["attemptState"], startedAt: number, now: number) {
  if (!shouldPollPaymentStatus(state)) {
    return null;
  }
  const remaining = PAYMENT_STATUS_POLL_TIMEOUT_MS - (now - startedAt);
  return remaining > 0 ? Math.min(PAYMENT_STATUS_POLL_INTERVAL_MS, remaining) : null;
}

export function paymentStatusLabel(order: PaymentOrder) {
  if (order.businessState === "REQUIRES_ADMIN_REVIEW") return "Paiement confirmé — traitement en attente";
  if (order.status === "VALIDATED" || order.providerStatus === "SUCCEEDED") return "Paiement confirmé";
  if (order.status === "FAILED" || order.providerStatus === "FAILED") return "Paiement échoué";
  if (order.status === "CANCELED" || order.providerStatus === "CANCELLED") return "Paiement annulé";
  if (["SUBMITTING", "ACCEPTED", "UNKNOWN"].includes(order.attemptState)) return "Vérification en cours";
  if (order.providerStatus === "EXPIRED") return "Paiement expiré";
  if (order.providerStatus === "PROCESSING") return "Paiement en cours";
  if (order.providerStatus === "PENDING") return "Paiement en attente";
  return "Paiement non initié";
}

export function paymentAttemptMessage(order: PaymentOrder) {
  if (order.businessState === "REQUIRES_ADMIN_REVIEW") {
    return "Votre paiement est confirmé. Son attribution nécessite une vérification administrative.";
  }
  switch (order.attemptState) {
    case "SUBMITTING":
      return "Initialisation du paiement…";
    case "ACCEPTED":
      return "En attente de confirmation du paiement.";
    case "UNKNOWN":
      return "Vérification du statut du paiement en cours.";
    case "REJECTED":
      return "Le prestataire a refusé l'initialisation du paiement.";
    case "CONFIRMED":
      return "Paiement confirmé.";
    case "CANCELLED":
      return "Paiement annulé.";
    default:
      return "Paiement non initié.";
  }
}

export function paymentSuccessDestination(order: PaymentOrder) {
  if ((order.kind === "SUBSCRIPTION" || order.kind === "CREDIT_PURCHASE") && order.pharmacyReference) {
    return "/app/pharmacies/" + encodeURIComponent(order.pharmacyReference) + "/dashboard";
  }
  if (order.kind === "LICENSE") return "/app/compte/licence";
  return "/app/compte";
}
