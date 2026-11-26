import { test } from "node:test";
import assert from "node:assert/strict";

import {
  getActivePaymentAccounts,
  getPreferredPaymentAccountId,
  getQuoteBlockReason,
  isWithdrawalAmountValid,
} from "@/components/referrals/WithdrawalDialog";
import type { UserPaymentAccount } from "@/lib/api/user-payment-accounts";

function paymentAccount(overrides: Partial<UserPaymentAccount> = {}): UserPaymentAccount {
  return {
    id: 1,
    mobileMoneyProvider: 4,
    bankProvider: null,
    accountIdentifierMasked: "******1234",
    accountName: "",
    isDefault: false,
    isVerified: false,
    isActive: true,
    createdAt: "2026-01-01T00:00:00Z",
    updatedAt: "2026-01-01T00:00:00Z",
    ...overrides,
  };
}

test("explique pourquoi le devis est indisponible tant que les comptes chargent", () => {
  assert.equal(
    getQuoteBlockReason({
      accountsState: "loading",
      hasActiveAccount: false,
      amountValid: true,
      isQuoting: false,
    }),
    "Vos comptes Mobile Money sont en cours de chargement.",
  );
});

test("bloque le devis sans compte actif ou lorsque le chargement échoue", () => {
  assert.match(
    getQuoteBlockReason({
      accountsState: "ready",
      hasActiveAccount: false,
      amountValid: true,
      isQuoting: false,
    }) || "",
    /Ajoutez ou activez un compte Mobile Money/,
  );
  assert.match(
    getQuoteBlockReason({
      accountsState: "error",
      hasActiveAccount: true,
      amountValid: true,
      isQuoting: false,
    }) || "",
    /doivent être chargés/,
  );
});

test("autorise le devis avec un compte actif et un montant valide", () => {
  assert.equal(
    getQuoteBlockReason({
      accountsState: "ready",
      hasActiveAccount: true,
      amountValid: true,
      isQuoting: false,
    }),
    null,
  );
});

test("refuse les montants hors des limites du retrait", () => {
  assert.equal(isWithdrawalAmountValid(0.009, 0.01, 0.11), false);
  assert.equal(isWithdrawalAmountValid(0.12, 0.01, 0.11), false);
  assert.equal(isWithdrawalAmountValid(0.11, 0.01, 0.11), true);
});

test("n'affiche que les comptes Mobile Money actifs", () => {
  const accounts = getActivePaymentAccounts([
    paymentAccount({ id: 1 }),
    paymentAccount({ id: 2, isActive: false }),
    paymentAccount({ id: 3, mobileMoneyProvider: null }),
  ]);

  assert.deepEqual(accounts.map((account) => account.id), [1]);
});

test("préserve la sélection courante après le rafraîchissement des comptes", () => {
  const accounts = [
    paymentAccount({ id: 10, isDefault: true }),
    paymentAccount({ id: 42 }),
  ];

  assert.equal(getPreferredPaymentAccountId(accounts, 42), 42);
  assert.equal(getPreferredPaymentAccountId(accounts, null), 10);
  assert.equal(getPreferredPaymentAccountId(accounts, 99), 10);
});
