import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const BACKEND_URL = "http://django.test";

type CapturedFetch = {
  url: URL;
  method: string;
  headers: Headers;
  cache?: RequestCache;
};

async function loadPublicReferralConfig() {
  process.env.KISINET_BACKEND_URL = BACKEND_URL;
  process.env.KISINET_HMAC_CLIENT_ID = "kisinet-web";
  process.env.KISINET_HMAC_SIGNATURE_VERSION = "v1";
  process.env.KISINET_HMAC_SECRET = "test-hmac-secret-for-public-referral";

  return import("@/lib/server/public-referral-config");
}

function mockResponse(data: unknown, init?: ResponseInit) {
  const calls: CapturedFetch[] = [];
  globalThis.fetch = ((input: RequestInfo | URL, requestInit?: RequestInit) => {
    calls.push({
      url: input instanceof URL ? input : new URL(String(input)),
      method: requestInit?.method ?? "GET",
      headers: new Headers(requestInit?.headers),
      cache: requestInit?.cache,
    });
    return Promise.resolve(Response.json(data, init));
  }) as typeof fetch;
  return calls;
}

describe("getPublicReferralConfigServer", () => {
  test("lit la configuration publique sans cache et avec le HMAC BFF", async () => {
    const { getPublicReferralConfigServer, PUBLIC_REFERRAL_CONFIG_PATH } =
      await loadPublicReferralConfig();
    const calls = mockResponse({
      commission_rate: "5.00",
      subscription_commission_limit: null,
    });

    assert.deepEqual(await getPublicReferralConfigServer(), {
      commissionRate: "5.00",
      subscriptionCommissionLimit: null,
    });
    const call = calls[0];
    assert.ok(call);
    assert.equal(call.url.href, BACKEND_URL + PUBLIC_REFERRAL_CONFIG_PATH);
    assert.equal(call.method, "GET");
    assert.equal(call.cache, "no-store");
    assert.equal(call.headers.get("Accept"), "application/json");
    assert.equal(call.headers.get("X-Kisinet-Client-Id"), "kisinet-web");
    assert.ok(call.headers.get("X-Kisinet-Signature"));
  });

  test("reflète chaque valeur actuelle de limite sans valeur frontend codée en dur", async () => {
    const { getPublicReferralConfigServer } = await loadPublicReferralConfig();
    for (const limit of [1, 3, 6, 12]) {
      mockResponse({ commission_rate: "10.00", subscription_commission_limit: limit });
      assert.deepEqual(await getPublicReferralConfigServer(), {
        commissionRate: "10.00",
        subscriptionCommissionLimit: limit,
      });
    }
  });

  test("retourne null si le backend échoue ou fournit une réponse invalide", async () => {
    const { getPublicReferralConfigServer } = await loadPublicReferralConfig();
    mockResponse({ detail: "indisponible" }, { status: 503 });
    assert.equal(await getPublicReferralConfigServer(), null);

    mockResponse({ commission_rate: "5.00", subscription_commission_limit: -1 });
    assert.equal(await getPublicReferralConfigServer(), null);
  });
});

describe("page Guide", () => {
  test("reste dynamique et conserve le guide Carri Business existant", () => {
    const source = readFileSync(join(process.cwd(), "app/guide/page.tsx"), "utf8");

    assert.match(source, /export const dynamic = "force-dynamic"/);
    assert.match(source, /getPublicReferralConfigServer/);
    assert.match(source, /getPublicPricingPlansServerUncached/);
    assert.match(source, /Conditions de rémunération du parrainage/);
    assert.match(source, /Guide du programme de parrainage Kisinet/);
    assert.match(source, /Code de parrainage \(facultatif\)/);
    assert.match(source, /Exemples concrets de rémunération/);
    assert.match(source, /Suivre et retirer ses commissions/);
    assert.match(source, /Comment créer un compte Carri Business/);
    assert.match(source, /https:\/\/compte\.carribusiness\.com/);
    assert.match(source, /Commencer à utiliser Kisinet/);
  });
});
