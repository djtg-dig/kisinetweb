"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
import { MainLayout } from "@/components/layout/main-layout";
import { Button } from "@/components/ui/button";
import { LinkButton } from "@/components/ui/link-button";
import {
  getPaymentOrder,
  getSafePaymentCheckoutUrl,
  initiatePaymentOrder,
  refreshPaymentOrder,
  type PaymentOrder,
} from "@/lib/api";
import {
  nextPaymentStatusPollDelay,
  paymentAttemptMessage,
  paymentSuccessDestination,
  paymentStatusLabel,
  shouldPollPaymentStatus,
} from "@/lib/payment-order-status";

export default function PaymentPage() {
  const { reference } = useParams<{ reference: string }>();
  const [order, setOrder] = useState<PaymentOrder | null>(null);
  const [method, setMethod] = useState("MOBILE_MONEY");
  const [operator, setOperator] = useState("");
  const [cardProvider, setCardProvider] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [pollStartedAt, setPollStartedAt] = useState<number | null>(null);
  const [pollingTimedOut, setPollingTimedOut] = useState(false);
  const submitting = useRef(false);

  const refreshStatus = useCallback(async () => {
    if (!reference) return;
    const value = await getPaymentOrder(reference);
    setOrder(value);
    return value;
  }, [reference]);

  useEffect(() => {
    if (!reference) return;

    refreshStatus()
      .then((value) => {
        if (!value) return;
        setOrder(value);
        setMethod(value.methods[0] || "HOSTED_CHECKOUT");
        setOperator(value.operators[0] || "");
        setCardProvider(value.cardNetworks[0] || "");
      })
      .catch((error) => {
        setMessage(error instanceof Error ? error.message : "Paiement introuvable.");
      });
  }, [reference, refreshStatus]);

  useEffect(() => {
    if (!order || !shouldPollPaymentStatus(order.attemptState)) {
      if (pollStartedAt !== null) setPollStartedAt(null);
      if (pollingTimedOut) setPollingTimedOut(false);
      return;
    }
    const startedAt = pollStartedAt ?? Date.now();
    if (pollStartedAt === null) setPollStartedAt(startedAt);
    const delay = nextPaymentStatusPollDelay(order.attemptState, startedAt, Date.now());
    if (delay === null) {
      setPollingTimedOut(true);
      return;
    }

    const timer = window.setTimeout(() => {
      refreshStatus()
        .catch(() => undefined);
    }, delay);
    return () => window.clearTimeout(timer);
  }, [order, pollStartedAt, pollingTimedOut, refreshStatus]);

  async function refreshManually() {
    setIsRefreshing(true);
    setMessage("");
    setPollStartedAt(Date.now());
    setPollingTimedOut(false);
    try {
      const result = await refreshPaymentOrder(reference);
      setOrder(result.order);
      setMessage(result.verification.message);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Impossible de vérifier le paiement.");
    } finally {
      setIsRefreshing(false);
    }
  }

  async function pay() {
    if (!order || submitting.current || !order.canInitiate) return;

    if (
      order.paymentMode === "DIRECT" &&
      (!isInternationalPhoneNumber(phoneNumber) || (method === "MOBILE_MONEY" && !operator) || (method === "CARD" && !cardProvider))
    ) {
      setMessage("Indiquez un numéro international valide et le moyen de paiement sélectionné.");
      return;
    }

    submitting.current = true;
    setIsSubmitting(true);
    setMessage("");

    try {
      const next = await initiatePaymentOrder(order.reference, {
        method,
        phoneNumber,
        operator,
        cardProvider,
      });
      setOrder(next);
      setPollStartedAt(shouldPollPaymentStatus(next.attemptState) ? Date.now() : null);
      setPollingTimedOut(false);

      if (next.checkoutUrl) {
        window.location.assign(getSafePaymentCheckoutUrl(next.checkoutUrl));
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Paiement indisponible.");
    } finally {
      submitting.current = false;
      setIsSubmitting(false);
    }
  }

  return (
    <MainLayout>
      <main className="mx-auto max-w-xl px-4 py-10 sm:px-6">
        <LinkButton href="/tarifs" variant="secondary">
          Retour
        </LinkButton>
        <section className="mt-6 rounded-lg border border-app-border bg-app-card p-6 shadow-soft">
          <p className="text-sm font-semibold uppercase tracking-wide text-app-muted">Kisinet</p>
          <h1 className="mt-2 text-3xl font-bold text-app-text">Paiement sécurisé</h1>
          {order ? (
            <>
              <dl className="mt-6 grid gap-3 text-sm">
                <div>
                  <dt className="text-app-muted">Référence</dt>
                  <dd className="font-semibold text-app-text">{order.reference}</dd>
                </div>
                <div>
                  <dt className="text-app-muted">Commande</dt>
                  <dd className="font-semibold text-app-text">{order.label}</dd>
                </div>
                <div>
                  <dt className="text-app-muted">Prix commercial</dt>
                  <dd className="text-xl font-bold text-app-text">
                    {order.amount} {order.currency}
                  </dd>
                </div>
                <div>
                  <dt className="text-app-muted">Statut</dt>
                  <dd className="font-semibold text-app-text">
                    {paymentStatusLabel(order)}
                  </dd>
                </div>
              </dl>
              {(order.attemptState !== "NOT_INITIATED" || order.businessState === "REQUIRES_ADMIN_REVIEW") && (
                <p className="mt-4 rounded-md border border-app-border bg-app-surface p-3 text-sm text-app-muted">
                  {pollingTimedOut
                    ? "Votre paiement est toujours en cours de vérification. Vous pouvez quitter cette page et consulter son statut ultérieurement."
                    : paymentAttemptMessage(order)}
                </p>
              )}
              {order.paymentMode === "DIRECT" && order.canInitiate && (
                <div className="mt-6 grid gap-4">
                  <select
                    value={method}
                    onChange={(event) => setMethod(event.target.value)}
                    className="rounded-md border border-app-border bg-app-background px-3 py-2"
                  >
                    <option value="MOBILE_MONEY">Mobile Money</option>
                    <option value="CARD">Carte bancaire</option>
                  </select>
                  <input
                    value={phoneNumber}
                    onChange={(event) => setPhoneNumber(event.target.value)}
                    placeholder="Numéro international"
                    className="rounded-md border border-app-border bg-app-background px-3 py-2"
                  />
                  {method === "MOBILE_MONEY" && (
                    <select
                      value={operator}
                      onChange={(event) => setOperator(event.target.value)}
                      className="rounded-md border border-app-border bg-app-background px-3 py-2"
                    >
                      {order.operators.map((value) => (
                        <option key={value} value={value}>
                          {paymentOperatorLabel(value)}
                        </option>
                      ))}
                    </select>
                  )}
                  {method === "CARD" && (
                    <select
                      value={cardProvider}
                      onChange={(event) => setCardProvider(event.target.value)}
                      className="rounded-md border border-app-border bg-app-background px-3 py-2"
                    >
                      <option value="">Réseau de carte</option>
                      {order.cardNetworks.map((value) => (
                        <option key={value} value={value}>{value}</option>
                      ))}
                    </select>
                  )}
                  {order.feeNotice && <p className="text-sm text-app-muted">{order.feeNotice}</p>}
                </div>
              )}
              {shouldPollPaymentStatus(order.attemptState) && (
                <Button className="mt-6 w-full" variant="secondary" onClick={() => void refreshManually()} disabled={isRefreshing}>
                  {isRefreshing ? "Vérification du paiement…" : "Actualiser le statut"}
                </Button>
              )}
              {order.canInitiate && (
                <Button className="mt-6 w-full" onClick={() => void pay()} disabled={isSubmitting}>
                  {isSubmitting
                    ? "Initialisation du paiement…"
                    : order.paymentMode === "HOSTED" ? "Continuer vers le paiement" : "Payer maintenant"}
                </Button>
              )}
              {(order.businessState === "CONFIRMED" || order.providerStatus === "SUCCEEDED") && (
                <section className="mt-6 rounded-md border border-app-border bg-app-surface p-4 text-sm text-app-muted">
                  <p className="font-semibold text-app-text">
                    {order.businessState === "CONFIRMED" ? "Paiement effectué avec succès." : "Paiement confirmé."}
                  </p>
                  <dl className="mt-3 grid gap-2">
                    <div><dt className="inline">Référence : </dt><dd className="inline font-medium text-app-text">{order.reference}</dd></div>
                    {order.confirmedPaymentAmounts ? (
                      <>
                        <div><dt className="inline">Prix commercial : </dt><dd className="inline font-medium text-app-text">{order.confirmedPaymentAmounts.commercialAmount} {order.confirmedPaymentAmounts.currency}</dd></div>
                        <div><dt className="inline">Frais de transaction : </dt><dd className="inline font-medium text-app-text">{order.confirmedPaymentAmounts.maishapayFeeAmount} {order.confirmedPaymentAmounts.currency}</dd></div>
                        <div><dt className="inline">Total payé : </dt><dd className="inline font-medium text-app-text">{order.confirmedPaymentAmounts.totalPaidAmount} {order.confirmedPaymentAmounts.currency}</dd></div>
                      </>
                    ) : (
                      <div><dt className="inline">Montants constatés : </dt><dd className="inline font-medium text-app-text">indisponibles</dd></div>
                    )}
                    <div><dt className="inline">Forfait acheté : </dt><dd className="inline font-medium text-app-text">{order.label}</dd></div>
                    {order.pharmacyName && <div><dt className="inline">Pharmacie : </dt><dd className="inline font-medium text-app-text">{order.pharmacyName}</dd></div>}
                    {order.subscriptionExpiresAt && <div><dt className="inline">Expiration : </dt><dd className="inline font-medium text-app-text">{new Intl.DateTimeFormat("fr-FR", { dateStyle: "long" }).format(new Date(order.subscriptionExpiresAt))}</dd></div>}
                  </dl>
                  {order.businessState === "CONFIRMED" ? (
                    <LinkButton href={paymentSuccessDestination(order)} className="mt-5 w-full">
                      {order.kind === "SUBSCRIPTION" ? "Retour au tableau de bord" : "Retourner vers mes licences"}
                    </LinkButton>
                  ) : (
                    <p className="mt-4">L’activation nécessite encore une vérification administrative.</p>
                  )}
                </section>
              )}
            </>
          ) : (
            <p className="mt-6 text-app-muted">Chargement…</p>
          )}
          {message && (
            <p className="mt-4 rounded-md border border-app-border bg-app-surface p-3 text-sm text-app-muted">
              {message}
            </p>
          )}
        </section>
      </main>
    </MainLayout>
  );
}

function isInternationalPhoneNumber(value: string) {
  return /^\+[1-9]\d{7,14}$/.test(value.trim());
}

function paymentOperatorLabel(value: string) {
  const labels: Record<string, string> = {
    AIRTEL: "Airtel Money",
    AIRTEL_COD: "Airtel Money",
    MPESA: "M-Pesa",
    ORANGE: "Orange Money",
    ORANGE_COD: "Orange Money",
    VODACOM_MPESA: "M-Pesa",
    VODACOM_MPESA_COD: "M-Pesa",
  };
  return labels[value] || value;
}
