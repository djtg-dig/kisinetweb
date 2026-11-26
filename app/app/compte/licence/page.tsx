"use client";

import { useEffect, useRef, useState } from "react";
import { MainLayout } from "@/components/layout/main-layout";
import { LinkButton } from "@/components/ui/link-button";
import { LoadingBubble } from "@/components/ui/loading-bubble";
import { createUserLicensePurchase, getSafePayInCheckoutUrl, getUserLicensePlans, getUserLicensePurchases, type PayInProviderCode, type UserLicensePlan, type UserLicensePurchase } from "@/lib/api";

const optgatewayEnabled = process.env.NEXT_PUBLIC_OPTGATEWAY_ENABLED === "true";
const maishaPayEnabled = process.env.NEXT_PUBLIC_MAISHAPAY_PAYIN_SANDBOX_ENABLED === "true" && process.env.NODE_ENV !== "production";

export default function UserLicensePage() {
  const [plans, setPlans] = useState<UserLicensePlan[]>([]);
  const [purchases, setPurchases] = useState<UserLicensePurchase[]>([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [providerCode, setProviderCode] = useState<PayInProviderCode>("OPTGATEWAY");
  const [channel, setChannel] = useState<"MOBILEMONEY" | "CARD">("MOBILEMONEY");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [operator, setOperator] = useState("AIRTEL");
  const [cardProvider, setCardProvider] = useState<"VISA" | "MASTERCARD" | "AMERICAN EXPRESS">("VISA");
  const submitting = useRef(false);

  async function refresh() {
    const [availablePlans, history] = await Promise.all([getUserLicensePlans(), getUserLicensePurchases()]);
    setPlans(availablePlans);
    setPurchases(history);
  }

  useEffect(() => {
    refresh().catch(() => setMessage("Impossible de charger vos licences.")).finally(() => setLoading(false));
  }, []);

  async function buy(plan: UserLicensePlan) {
    if (submitting.current || (providerCode === "OPTGATEWAY" && !optgatewayEnabled) || (providerCode === "MAISHAPAY" && !maishaPayEnabled)) return;
    submitting.current = true;
    setMessage("");
    try {
      const idempotencyKey = crypto.randomUUID();
      const purchase = await createUserLicensePurchase(plan.code, idempotencyKey, providerCode, providerCode === "MAISHAPAY" ? { paymentChannel: channel, phoneNumber, operator: channel === "MOBILEMONEY" ? operator : undefined, cardProvider: channel === "CARD" ? cardProvider : undefined } : undefined);
      if (!purchase.checkoutUrl && providerCode === "MAISHAPAY" && channel === "MOBILEMONEY") { setMessage("Demande Mobile Money en attente : confirmez sur votre téléphone puis consultez à nouveau votre achat."); return; }
      if (!purchase.checkoutUrl) throw new Error("La session de paiement sécurisée est indisponible.");
      window.location.assign(getSafePayInCheckoutUrl(providerCode, purchase.checkoutUrl));
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Impossible d'initialiser l'achat.");
      submitting.current = false;
    }
  }

  return <MainLayout><main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
    <LinkButton href="/app/compte" variant="secondary">Retour au compte</LinkButton>
    <h1 className="mt-6 text-3xl font-bold text-app-text">Ma licence utilisateur</h1>
    <p className="mt-2 text-sm leading-6 text-app-muted">Une licence est personnelle et permanente. Elle définit uniquement le nombre de pharmacies que vous pouvez créer ; elle ne remplace pas leur abonnement.</p>
    {loading && <LoadingBubble label="Chargement des licences" className="mt-8 min-h-[160px]" />}
    {message && <p role="status" className="mt-6 rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700">{message}</p>}
    {maishaPayEnabled && <section className="mt-6 rounded-lg border border-app-border bg-app-card p-5"><p className="font-semibold text-app-text">Fournisseur de test</p><div className="mt-3 flex flex-wrap gap-3 text-sm"><label><input type="radio" checked={providerCode === "OPTGATEWAY"} onChange={() => setProviderCode("OPTGATEWAY")} /> OPTGateway</label><label><input type="radio" checked={providerCode === "MAISHAPAY"} onChange={() => setProviderCode("MAISHAPAY")} /> MaishaPay Sandbox</label></div>{providerCode === "MAISHAPAY" && <div className="mt-4 grid gap-3 sm:grid-cols-2"><select value={channel} onChange={(event) => setChannel(event.target.value as "MOBILEMONEY" | "CARD")}><option value="MOBILEMONEY">Mobile Money</option><option value="CARD">Carte bancaire</option></select><input value={phoneNumber} onChange={(event) => setPhoneNumber(event.target.value)} placeholder="Numéro international" />{channel === "MOBILEMONEY" ? <select value={operator} onChange={(event) => setOperator(event.target.value)}><option value="AIRTEL">Airtel Money</option><option value="ORANGE">Orange Money</option><option value="MPESA">M-Pesa</option></select> : <select value={cardProvider} onChange={(event) => setCardProvider(event.target.value as "VISA" | "MASTERCARD" | "AMERICAN EXPRESS")}><option value="VISA">Visa</option><option value="MASTERCARD">Mastercard</option><option value="AMERICAN EXPRESS">American Express</option></select>}</div>}</section>}
    {!loading && <section className="mt-6 grid gap-4 sm:grid-cols-2">{plans.map((plan) => <article key={plan.code} className="rounded-lg border border-app-border bg-app-card p-5 shadow-sm"><h2 className="text-xl font-bold text-app-text">{plan.name}</h2><p className="mt-2 text-sm text-app-muted">{plan.isUnlimited ? "Pharmacies illimitées" : `${plan.maxPharmacies ?? 0} pharmacies`}</p><p className="mt-4 text-2xl font-bold text-primary-700">{plan.price} {plan.currency}</p><p className="mt-1 text-sm text-app-muted">Paiement unique — sans renouvellement périodique.</p><button type="button" onClick={() => buy(plan)} disabled={providerCode === "OPTGATEWAY" ? !optgatewayEnabled : !maishaPayEnabled} className="mt-5 rounded bg-primary-700 px-4 py-2 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60">{providerCode === "MAISHAPAY" ? "Tester MaishaPay" : optgatewayEnabled ? "Acheter avec OPTGateway" : "Paiement indisponible"}</button></article>)}</section>}
    {!loading && <section className="mt-8 rounded-lg border border-app-border bg-app-card p-5"><h2 className="text-lg font-bold text-app-text">Mes achats</h2>{purchases.length ? <ul className="mt-3 space-y-3 text-sm text-app-muted">{purchases.map((purchase) => <li key={purchase.reference} className="flex flex-wrap justify-between gap-2 border-b border-app-border pb-3 last:border-0"><span>{purchase.plan.name} — {purchase.amount} {purchase.currency}</span><strong className="text-app-text">{purchase.status}</strong></li>)}</ul> : <p className="mt-3 text-sm text-app-muted">Aucun achat de licence.</p>}<p className="mt-4 text-sm text-app-muted">Après le retour de paiement, rechargez cette page : seul le statut confirmé par le backend active la licence.</p></section>}
  </main></MainLayout>;
}
