"use client";

import { useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
import { MainLayout } from "@/components/layout/main-layout";
import { Button } from "@/components/ui/button";
import { LinkButton } from "@/components/ui/link-button";
import {
  getPaymentOrder,
  getSafePaymentCheckoutUrl,
  initiatePaymentOrder,
  type PaymentOrder,
} from "@/lib/api";

export default function PaymentPage() {
  const { reference } = useParams<{ reference: string }>();
  const [order, setOrder] = useState<PaymentOrder | null>(null);
  const [method, setMethod] = useState("MOBILE_MONEY");
  const [operator, setOperator] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submitting = useRef(false);

  useEffect(() => {
    if (!reference) return;

    getPaymentOrder(reference)
      .then((value) => {
        setOrder(value);
        setMethod(value.methods[0] || "HOSTED_CHECKOUT");
        setOperator(value.operators[0] || "");
      })
      .catch((error) => {
        setMessage(error instanceof Error ? error.message : "Paiement introuvable.");
      });
  }, [reference]);

  useEffect(() => {
    if (!reference || !order || !["SUBMITTING", "ACCEPTED", "UNKNOWN"].includes(order.attemptState)) return;

    const timer = window.setTimeout(() => {
      getPaymentOrder(reference)
        .then(setOrder)
        .catch(() => undefined);
    }, 5000);
    return () => window.clearTimeout(timer);
  }, [order, reference]);

  async function pay() {
    if (!order || submitting.current || !order.canInitiate) return;

    if (
      order.paymentMode === "DIRECT" &&
      (!isInternationalPhoneNumber(phoneNumber) || (method === "MOBILE_MONEY" && !operator))
    ) {
      setMessage("Indiquez un numéro international valide et un opérateur.");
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
        cardProvider: "VISA",
      });
      setOrder(next);

      if (next.checkoutUrl) {
        window.location.assign(getSafePaymentCheckoutUrl(next.checkoutUrl));
      } else {
        setMessage(attemptStateMessage(next.attemptState));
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
                  <dt className="text-app-muted">Montant</dt>
                  <dd className="text-xl font-bold text-app-text">
                    {order.amount} {order.currency}
                  </dd>
                </div>
                <div>
                  <dt className="text-app-muted">Statut</dt>
                  <dd className="font-semibold text-app-text">
                    {paymentStatusLabel(order.status, order.providerStatus)}
                  </dd>
                </div>
              </dl>
              {order.attemptState !== "NOT_INITIATED" && (
                <p className="mt-4 rounded-md border border-app-border bg-app-surface p-3 text-sm text-app-muted">
                  {attemptStateMessage(order.attemptState)}
                </p>
              )}
              {order.paymentMode === "DIRECT" && (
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
                          {value}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              )}
              <Button className="mt-6 w-full" onClick={() => void pay()} disabled={!order.canInitiate || isSubmitting}>
                {isSubmitting
                  ? "Initialisation du paiement…"
                  : order.paymentMode === "HOSTED" ? "Continuer vers le paiement" : "Payer maintenant"}
              </Button>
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

function paymentStatusLabel(orderStatus: string, providerStatus: string) {
  if (orderStatus === "VALIDATED" || providerStatus === "SUCCEEDED") return "Paiement confirmé";
  if (orderStatus === "FAILED" || providerStatus === "FAILED") return "Paiement échoué";
  if (orderStatus === "CANCELED" || providerStatus === "CANCELLED") return "Paiement annulé";
  if (providerStatus === "EXPIRED") return "Paiement expiré";
  if (providerStatus === "PROCESSING") return "Paiement en cours";
  if (providerStatus === "PENDING") return "Paiement en attente";
  return "Paiement non initié";
}

function attemptStateMessage(state: PaymentOrder["attemptState"]) {
  switch (state) {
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
