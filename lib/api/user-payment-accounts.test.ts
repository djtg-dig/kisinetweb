import { afterEach, test } from "node:test";
import assert from "node:assert/strict";

import {
  confirmReferralWithdrawalQuote,
  createUserPaymentAccount,
  getMobileMoneyProviders,
  getReferralWithdrawalQuote,
  getUserPaymentAccounts,
  getWithdrawalAccountOptions,
} from "./user-payment-accounts";
import { ApiAuthError } from "@/lib/api";
import { setApiFetchImpl } from "./request";

const originalWindow = Object.getOwnPropertyDescriptor(globalThis, "window");
const originalDocument = Object.getOwnPropertyDescriptor(globalThis, "document");

afterEach(() => {
  setApiFetchImpl((input, init) => fetch(input, init));
  if (originalWindow) Object.defineProperty(globalThis, "window", originalWindow);
  else delete (globalThis as { window?: unknown }).window;
  if (originalDocument) Object.defineProperty(globalThis, "document", originalDocument);
  else delete (globalThis as { document?: unknown }).document;
});

function installCsrfCookie() {
  Object.defineProperty(globalThis, "window", { value: {}, configurable: true });
  Object.defineProperty(globalThis, "document", {
    value: { cookie: "kisinet_csrf=" + "a".repeat(64) }, configurable: true,
  });
}

test("demande un devis de retrait avec le compte Mobile Money enregistré", async () => {
  installCsrfCookie();
  let sent: Record<string, unknown> | undefined;
  setApiFetchImpl(async (input, init) => {
    assert.match(String(input), /referral-withdrawals\/quote\/$/);
    sent = JSON.parse(String(init?.body)) as Record<string, unknown>;
    return Response.json({ quote_token: "signed-quote", expires_in_seconds: 300, available_balance: "20.00", total_debited: "20.00", fee_amount: "1.60", net_payout: "18.40", minimum_amount: "1.00", maximum_amount: "20.00", wallet_currency: "USD", fee_currency: "USD", payout_currency: "USD", conversion_available: false, conversion_status: "UNAVAILABLE" });
  });

  const quote = await getReferralWithdrawalQuote({ amount: "20.00", currency: "USD", country: "CD", userPaymentAccountId: 42 });

  assert.equal(quote.netPayout, "18.40");
  assert.deepEqual(
    {
      walletCurrency: quote.walletCurrency,
      feeCurrency: quote.feeCurrency,
      payoutCurrency: quote.payoutCurrency,
      conversionAvailable: quote.conversionAvailable,
    },
    { walletCurrency: "USD", feeCurrency: "USD", payoutCurrency: "USD", conversionAvailable: false },
  );
  assert.deepEqual(sent, { amount: "20.00", currency: "USD", country: "CD", payment_method: "MOBILE_MONEY", user_payment_account_id: 42 });
});

test("confirme le devis sans envoyer de frais calculés par le frontend", async () => {
  installCsrfCookie();
  let sent: Record<string, unknown> | undefined;
  setApiFetchImpl(async (input, init) => {
    assert.match(String(input), /referral-withdrawals\/confirm-quote\/$/);
    sent = JSON.parse(String(init?.body)) as Record<string, unknown>;
    return Response.json({ reference: "WD12345678", status: "REQUESTED" }, { status: 201 });
  });

  const withdrawal = await confirmReferralWithdrawalQuote({ quoteToken: "signed-quote", userPaymentAccountId: 42 });

  assert.deepEqual(withdrawal, { reference: "WD12345678", status: "REQUESTED" });
  assert.deepEqual(sent, { quote_token: "signed-quote", user_payment_account_id: 42 });
});

test("préserve le compte actif par défaut retourné par l'API", async () => {
  setApiFetchImpl(async () => Response.json([
    {
      id: 42,
      mobile_money_provider: 4,
      bank_provider: null,
      account_identifier_masked: "******1234",
      account_name: "Amina",
      is_default: true,
      is_verified: false,
      is_active: true,
      created_at: "2026-01-01T00:00:00Z",
      updated_at: "2026-01-01T00:00:00Z",
    },
  ]));

  const accounts = await getUserPaymentAccounts();

  assert.deepEqual(accounts.map((account) => ({ id: account.id, isDefault: account.isDefault, isActive: account.isActive })), [
    { id: 42, isDefault: true, isActive: true },
  ]);
});

test("accepte une réponse paginée pour les comptes de retrait", async () => {
  setApiFetchImpl(async () => Response.json({
    count: 1,
    results: [{
      id: 42,
      mobile_money_provider: 1,
      bank_provider: null,
      account_identifier_masked: "••••3436",
      account_name: "carrive",
      is_default: true,
      is_verified: false,
      is_active: true,
    }],
  }));

  const accounts = await getUserPaymentAccounts();

  assert.equal(accounts[0]?.id, 42);
  assert.equal(accounts[0]?.mobileMoneyProvider, 1);
  assert.equal(accounts[0]?.isVerified, false);
});

test("conserve les comptes quand le catalogue des opérateurs échoue", async () => {
  setApiFetchImpl(async (input) => {
    if (String(input).includes("user-payment-accounts")) {
      return Response.json([{ id: 1, mobile_money_provider: 1, bank_provider: null, account_identifier_masked: "••••3436", account_name: "carrive", is_default: true, is_verified: false, is_active: true }]);
    }
    return Response.json({ detail: "Service opérateurs indisponible" }, { status: 503 });
  });

  const options = await getWithdrawalAccountOptions([{ id: 1, code: "AIRTEL", name: "Airtel Money", logo: "" }]);

  assert.equal(options.accounts[0]?.id, 1);
  assert.equal(options.providers[0]?.name, "Airtel Money");
  assert.match(options.providersError, /opérateurs Mobile Money/i);
});

test("signale une réponse JSON invalide au lieu d'effacer silencieusement les comptes", async () => {
  setApiFetchImpl(async () => new Response("<html>proxy failure</html>", { status: 200 }));

  await assert.rejects(getUserPaymentAccounts(), /réponse du serveur.*invalide/i);
});

test("signale une erreur réseau sans la confondre avec une liste vide", async () => {
  setApiFetchImpl(async () => { throw new TypeError("fetch failed"); });

  await assert.rejects(getUserPaymentAccounts(), /connexion/i);
});

test("charge les opérateurs Mobile Money depuis le backend", async () => {
  setApiFetchImpl(async (input) => {
    assert.match(String(input), /payment\/mobile-money\/providers\/$/);
    return Response.json([{ id: 4, code: "MPESA", name: "M-Pesa", logo: "" }]);
  });

  const providers = await getMobileMoneyProviders();

  assert.deepEqual(providers, [{ id: 4, code: "MPESA", name: "M-Pesa", logo: "" }]);
});

test("crée un compte Mobile Money avec le contrat partagé par les retraits", async () => {
  installCsrfCookie();
  let sent: Record<string, unknown> | undefined;
  setApiFetchImpl(async (input, init) => {
    assert.match(String(input), /user-payment-accounts\/$/);
    assert.equal(init?.method, "POST");
    sent = JSON.parse(String(init?.body)) as Record<string, unknown>;
    return Response.json({
      id: 43,
      mobile_money_provider: 4,
      bank_provider: null,
      account_identifier_masked: "******5678",
      account_name: "Amina",
      is_default: true,
      is_verified: false,
      is_active: true,
      created_at: "2026-01-01T00:00:00Z",
      updated_at: "2026-01-01T00:00:00Z",
    }, { status: 201 });
  });

  const account = await createUserPaymentAccount({
    mobileMoneyProvider: 4,
    accountIdentifier: "+243900000000",
    accountName: "Amina",
    isDefault: true,
  });

  assert.deepEqual(sent, {
    mobile_money_provider: 4,
    account_identifier: "+243900000000",
    account_name: "Amina",
    is_default: true,
  });
  assert.deepEqual(
    { id: account.id, isActive: account.isActive, isDefault: account.isDefault },
    { id: 43, isActive: true, isDefault: true },
  );
});

test("conserve l'erreur de création du backend pour permettre une nouvelle tentative", async () => {
  installCsrfCookie();
  setApiFetchImpl(async () => Response.json({ account_identifier: ["Numéro Mobile Money invalide."] }, { status: 400 }));

  await assert.rejects(
    createUserPaymentAccount({ mobileMoneyProvider: 4, accountIdentifier: "invalide" }),
    /Numéro Mobile Money invalide/,
  );
});

test("signale une session expirée sans la confondre avec une liste vide", async () => {
  setApiFetchImpl(async () => Response.json({ detail: "Non authentifié" }, { status: 401 }));

  await assert.rejects(getUserPaymentAccounts(), ApiAuthError);
});
