import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

const source = (...segments: string[]) =>
  readFileSync(join(process.cwd(), ...segments), "utf8");

test("les abonnements et les licences redirigent vers la page PayIn générique", () => {
  const subscriptionPage = source("app", "tarifs", "[name]", "page-client.tsx");
  const licensePage = source("app", "app", "compte", "licence", "page.tsx");

  assert.match(subscriptionPage, /createSubscriptionPaymentOrder/);
  assert.match(licensePage, /createLicensePaymentOrder/);
  assert.match(subscriptionPage, /\/paiement\//);
  assert.match(licensePage, /\/paiement\//);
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
