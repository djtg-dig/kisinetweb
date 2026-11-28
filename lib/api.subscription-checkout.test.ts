import { afterEach, test } from "node:test";
import assert from "node:assert/strict";

import { initiateAgregateurSubscriptionCheckout } from "@/lib/api";
import { setApiFetchImpl } from "@/lib/api/request";

const originalWindow = Object.getOwnPropertyDescriptor(globalThis, "window");
const originalDocument = Object.getOwnPropertyDescriptor(globalThis, "document");

afterEach(() => {
  setApiFetchImpl((input, init) => fetch(input, init));
  if (originalWindow) Object.defineProperty(globalThis, "window", originalWindow);
  else delete (globalThis as { window?: unknown }).window;
  if (originalDocument) Object.defineProperty(globalThis, "document", originalDocument);
  else delete (globalThis as { document?: unknown }).document;
});

test("construit le POST BFF MaishaPay Mobile Money sans redirection Next.js", async () => {
  Object.defineProperty(globalThis, "window", { value: {}, configurable: true });
  Object.defineProperty(globalThis, "document", {
    value: { cookie: "kisinet_csrf=" + "a".repeat(64) },
    configurable: true,
  });
  let capturedUrl = "";
  let capturedInit: RequestInit | undefined;
  setApiFetchImpl(async (input, init) => {
    capturedUrl = String(input);
    capturedInit = init;
    return Response.json({
      checkout_url: null,
      provider_code: "MAISHAPAY",
      provider_transaction_reference: "PT-MAISHA-TEST",
      payment_status: "PENDING",
      payment: { amount: "162.00", currency: "USD", status: "PENDING" },
      subscription: {},
    }, { status: 201 });
  });

  const checkout = await initiateAgregateurSubscriptionCheckout({
    pharmacyReference: "PH12345678",
    planCode: "STANDARD",
    planId: 12,
    durationMonths: 12,
    currency: "USD",
    providerCode: "MAISHAPAY",
    maishaPay: {
      paymentChannel: "MOBILEMONEY",
      phoneNumber: "+243812345678",
      operator: "AIRTEL",
    },
  });

  assert.equal(
    capturedUrl,
    "/api/backend/api/paiements/pharmacy-subscriptions/agregateur/checkout",
  );
  assert.equal(capturedInit?.method, "POST");
  assert.equal(new Headers(capturedInit?.headers).get("X-Kisinet-CSRF"), "a".repeat(64));
  assert.deepEqual(JSON.parse(String(capturedInit?.body)), {
    pharmacy_reference: "PH12345678",
    plan_code: "STANDARD",
    duration_months: 12,
    currency: "USD",
    provider_code: "MAISHAPAY",
    payment_channel: "MOBILEMONEY",
    phone_number: "+243812345678",
    operator: "AIRTEL",
    plan_id: 12,
  });
  assert.equal(checkout.providerCode, "MAISHAPAY");
  assert.equal(checkout.paymentStatus, "PENDING");
  assert.equal(checkout.checkoutUrl, "");
});
