import { test } from "node:test";
import assert from "node:assert/strict";

import { getSafeMaishaPayPaymentPage, getSafeOPTGatewayCheckoutUrl } from "../api";

test("accepte uniquement une URL HTTPS OPTGateway", () => {
  assert.equal(
    getSafeOPTGatewayCheckoutUrl("https://pay.optgateway.com/pay/cs_test_1"),
    "https://pay.optgateway.com/pay/cs_test_1",
  );
});

test("refuse une URL de checkout inattendue", () => {
  assert.throws(
    () => getSafeOPTGatewayCheckoutUrl("https://evil.example/pay"),
    /URL de paiement OPTGateway invalide/,
  );
});

test("accepte uniquement la page HTTPS hébergée MaishaPay", () => {
  assert.equal(
    getSafeMaishaPayPaymentPage("https://marchand.maishapay.online/pay/card-session"),
    "https://marchand.maishapay.online/pay/card-session",
  );
  assert.throws(
    () => getSafeMaishaPayPaymentPage("https://marchand.maishapay.online.evil.test/pay"),
    /URL de paiement MaishaPay invalide/,
  );
});
