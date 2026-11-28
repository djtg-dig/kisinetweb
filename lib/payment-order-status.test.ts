import assert from "node:assert/strict";
import test from "node:test";

import {
  PAYMENT_STATUS_POLL_INTERVAL_MS,
  PAYMENT_STATUS_POLL_TIMEOUT_MS,
  nextPaymentStatusPollDelay,
  paymentStatusLabel,
} from "@/lib/payment-order-status";

test("payment status polling stops after confirmation", () => {
  assert.equal(nextPaymentStatusPollDelay("CONFIRMED", 0, 0), null);
});

test("payment status polling runs every five seconds for no more than two minutes", () => {
  assert.equal(nextPaymentStatusPollDelay("UNKNOWN", 0, 0), PAYMENT_STATUS_POLL_INTERVAL_MS);
  assert.equal(nextPaymentStatusPollDelay("UNKNOWN", 0, PAYMENT_STATUS_POLL_TIMEOUT_MS - 1), 1);
  assert.equal(nextPaymentStatusPollDelay("UNKNOWN", 0, PAYMENT_STATUS_POLL_TIMEOUT_MS), null);
});

test("unknown provider attempts are not presented as uninitiated", () => {
  assert.equal(paymentStatusLabel({
    attemptState: "UNKNOWN", businessState: "PENDING", status: "PENDING", providerStatus: "UNKNOWN",
  } as import("@/lib/api").PaymentOrder), "Vérification en cours");
});
