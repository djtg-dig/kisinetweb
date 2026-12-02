import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

const source = (...segments: string[]) =>
  readFileSync(join(process.cwd(), ...segments), "utf8");

test("les abonnements, licences et crédits redirigent vers la page PayIn générique", () => {
  const subscriptionPage = source("app", "tarifs", "[name]", "page-client.tsx");
  const licensePage = source("app", "app", "compte", "licence", "page.tsx");
  const createPharmacyPage = source("app", "app", "pharmacies", "create", "page.tsx");
  const creditsPage = source("app", "app", "compte", "credits-ia", "page.tsx");

  assert.match(subscriptionPage, /createSubscriptionPaymentOrder/);
  assert.match(licensePage, /createLicensePaymentOrder/);
  assert.equal(
    (createPharmacyPage.match(/onPurchase=\{async \(planCode\) => \{[\s\S]*?const order = await createLicensePaymentOrder\(\s*planCode,\s*"license-" \+ crypto\.randomUUID\(\),?\s*\);[\s\S]*?window\.location\.assign\("\/paiement\/" \+ encodeURIComponent\(order\.reference\)\);[\s\S]*?\}\}/g) || []).length,
    2,
  );
  assert.match(subscriptionPage, /\/paiement\//);
  assert.match(licensePage, /\/paiement\//);
  assert.match(creditsPage, /createCreditPaymentOrder/);
  assert.match(creditsPage, /\/paiement\//);
  assert.doesNotMatch(creditsPage, /createCreditPurchase/);
  assert.doesNotMatch(createPharmacyPage, /createOPTGatewayUserLicensePurchase|getSafeOPTGatewayCheckoutUrl/);
});

test("le formulaire PayIn n'existe que dans la route dynamique partagée", () => {
  const paymentPage = source("app", "paiement", "[reference]", "page.tsx");
  const subscriptionPage = source("app", "tarifs", "[name]", "page-client.tsx");
  const licensePage = source("app", "app", "compte", "licence", "page.tsx");

  assert.match(paymentPage, /MOBILE_MONEY/);
  assert.match(paymentPage, /initiatePaymentOrder/);
  assert.doesNotMatch(subscriptionPage, /PayInProviderSelector|MOBILE_MONEY/);
  assert.doesNotMatch(licensePage, /PayInProviderSelector|MOBILE_MONEY/);
});

test("la page commune distingue un refus fournisseur d'une attente de paiement", () => {
  const paymentPage = source("app", "paiement", "[reference]", "page.tsx");
  const paymentStatus = source("lib", "payment-order-status.ts");

  assert.match(paymentPage, /paymentAttemptMessage/);
  assert.match(paymentStatus, /Le prestataire a refusé l'initialisation du paiement/);
  assert.match(paymentStatus, /Vérification du statut du paiement en cours/);
  assert.match(paymentPage, /isSubmitting/);
});

test("la page commune borne le polling et permet une actualisation manuelle", () => {
  const paymentPage = source("app", "paiement", "[reference]", "page.tsx");
  const paymentStatus = source("lib", "payment-order-status.ts");

  assert.match(paymentPage, /refreshManually/);
  assert.match(paymentPage, /Actualiser le statut/);
  assert.match(paymentPage, /refreshPaymentOrder/);
  assert.match(paymentPage, /Vérification du paiement…/);
  assert.match(paymentStatus, /PAYMENT_STATUS_POLL_TIMEOUT_MS = 120_000/);
  assert.match(paymentStatus, /PAYMENT_STATUS_POLL_INTERVAL_MS = 5_000/);
});

test("la page commune affiche les montants confirmés sans nommer le prestataire", () => {
  const paymentPage = source("app", "paiement", "[reference]", "page.tsx");
  const api = source("lib", "api.ts");

  assert.doesNotMatch(paymentPage, /quotePaymentOrder/);
  assert.match(paymentPage, /feeNotice/);
  assert.match(paymentPage, /Prix commercial/);
  assert.match(paymentPage, /Frais de transaction/);
  assert.doesNotMatch(paymentPage, /MaishaPay|OPTGateway|pawaPay/);
  assert.match(paymentPage, /Orange Money/);
  assert.match(paymentPage, /Airtel Money/);
  assert.match(paymentPage, /M-Pesa/);
  assert.match(paymentPage, /Total payé/);
  assert.match(paymentPage, /confirmedPaymentAmounts/);
  assert.match(paymentPage, /cardNetworks/);
  assert.match(api, /confirmed_payment_amounts/);
  assert.match(api, /ConfirmedPaymentAmounts/);
});

test("les écrans client d'achat ne présentent pas les agrégateurs techniques", () => {
  const creditsPage = source("app", "app", "compte", "credits-ia", "page.tsx");
  const pharmacyPage = source("app", "app", "pharmacies", "create", "page.tsx");
  const providerSelector = source("components", "pricing", "pay-in-provider-selector.tsx");

  assert.doesNotMatch(creditsPage, /Payer avec OPTGateway|Continuer vers OPTGateway|initiation pawaPay/);
  assert.doesNotMatch(creditsPage, /OPTGateway|pawaPay|PAWAPAY/);
  assert.doesNotMatch(pharmacyPage, /sécurisé par OPTGateway/);
  assert.doesNotMatch(providerSelector, /MaishaPay Sandbox|OPTGateway reste|Moyen de paiement MaishaPay/);
  assert.match(providerSelector, /Mode de paiement/);
  assert.match(providerSelector, /Paiement direct sécurisé/);
});

test("la vérification d'abonnement explique une restriction ou réouvre une commande existante", () => {
  const subscriptionPage = source("app", "tarifs", "[name]", "page-client.tsx");

  assert.match(subscriptionPage, /SubscriptionRestrictionModal/);
  assert.match(subscriptionPage, /Paiement en cours de vérification/);
  assert.match(subscriptionPage, /Consulter cette commande/);
  assert.match(subscriptionPage, /getSubscriptionPurchaseRestriction/);
});
