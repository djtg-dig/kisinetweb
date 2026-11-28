import assert from "node:assert/strict";
import { after, before, test } from "node:test";

import puppeteer, { type Browser, type HTTPRequest, type Page } from "puppeteer";

const baseUrl = process.env.KISINET_E2E_BASE_URL || "http://localhost:3000";
const screenshotPath = "/tmp/kisinet-maishapay-provider-selector.png";
const checkoutPath = "/api/backend/api/paiements/pharmacy-subscriptions/agregateur/checkout";

type CapturedCheckout = {
  body: Record<string, unknown>;
  headers: Record<string, string>;
  url: string;
};

const planFixture = {
  id: 3,
  code: "ENTERPRISE",
  name: "Enterprise",
  description: "Forfait Enterprise de test navigateur",
  price_per_user_month: "15.00",
  currency: "USD",
  max_users: null,
  max_branches: null,
  unlimited_users: true,
  unlimited_products: true,
  unlimited_branches: true,
  features: { can_export_pdf: true },
  durations: [
    {
      duration_months: 1,
      label: "1 mois",
      discount_percentage: 0,
      total_amount: "15.00",
    },
    {
      duration_months: 12,
      label: "12 mois",
      discount_percentage: 10,
      total_amount: "162.00",
    },
  ],
};

const pharmacyFixture = {
  id: 41,
  reference: "PH12345678",
  name: "Pharmacie navigateur",
  role: "OWNER",
  subscription: {
    status: "EXPIRED",
    is_active: false,
    is_trial_active: false,
    plan_code: "BASIC",
  },
};

let browser: Browser;

before(async () => {
  browser = await puppeteer.launch({
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });
});

after(async () => {
  await browser?.close();
});

async function createCheckoutPage() {
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 1100, deviceScaleFactor: 1 });
  await page.setCookie({
    name: "kisinet_csrf",
    value: "a".repeat(64),
    url: baseUrl,
  });

  let resolveCheckout!: (checkout: CapturedCheckout) => void;
  const checkoutRequest = new Promise<CapturedCheckout>((resolve) => {
    resolveCheckout = resolve;
  });

  await page.setRequestInterception(true);
  page.on("request", (request) => {
    void handleRequest(request, resolveCheckout);
  });

  return { page, checkoutRequest };
}

async function handleRequest(
  request: HTTPRequest,
  resolveCheckout: (checkout: CapturedCheckout) => void,
) {
  const url = new URL(request.url());

  if (url.origin !== baseUrl) {
    await request.abort();
    return;
  }

  if (url.pathname === "/api/auth/session") {
    await respondJson(request, {
      authenticated: true,
      user: { reference: "UT-E2E", email: "e2e@example.test" },
    });
    return;
  }

  if (url.pathname === "/api/auth/csrf") {
    await respondJson(request, {});
    return;
  }

  if (url.pathname === "/api/backend/api/paiements/pharmacy-plans/Enterprise/") {
    await respondJson(request, planFixture);
    return;
  }

  if (url.pathname === "/api/backend/api/pharmacies/") {
    await respondJson(request, [pharmacyFixture]);
    return;
  }

  if (
    url.pathname === checkoutPath &&
    request.method() === "POST"
  ) {
    resolveCheckout({
      body: JSON.parse(request.postData() || "{}") as Record<string, unknown>,
      headers: request.headers(),
      url: request.url(),
    });
    await respondJson(
      request,
      { detail: "POST intercepté par le test navigateur : aucun paiement envoyé." },
      409,
    );
    return;
  }

  if (url.pathname.startsWith("/api/")) {
    await respondJson(request, { results: [] });
    return;
  }

  await request.continue();
}

async function respondJson(request: HTTPRequest, body: unknown, status = 200) {
  await request.respond({
    status,
    contentType: "application/json",
    body: JSON.stringify(body),
  });
}

async function openConfirmation(page: Page) {
  await page.goto(baseUrl + "/tarifs/Enterprise", { waitUntil: "domcontentloaded" });
  await page.waitForSelector("button", { timeout: 15_000 });
  await clickButtonByText(page, "Pharmacie navigateur");
  await clickButtonByText(page, "12 mois");
  await clickButtonByText(page, "Vérifier ma commande");
  await page.waitForSelector('[data-testid="pay-in-provider-selector"]', {
    timeout: 15_000,
  });
}

async function clickButtonByText(page: Page, text: string) {
  await page.waitForFunction(
    (expected) =>
      Array.from(document.querySelectorAll("button")).some((button) =>
        button.textContent?.includes(expected),
      ),
    { timeout: 15_000 },
    text,
  );

  const clicked = await page.evaluate((expected) => {
    const button = Array.from(document.querySelectorAll("button")).find((candidate) =>
      candidate.textContent?.includes(expected),
    );
    button?.click();
    return Boolean(button);
  }, text);

  assert.equal(clicked, true, `Bouton introuvable : ${text}`);
}

test("le formulaire réel transmet le fournisseur MaishaPay Mobile Money sélectionné", async () => {
  const { page, checkoutRequest } = await createCheckoutPage();

  try {
    await openConfirmation(page);
    await page.click('input[name="pay-in-provider"][value="MAISHAPAY"]');
    await page.select('[data-testid="maishapay-channel"]', "MOBILEMONEY");
    await page.select('[data-testid="maishapay-operator"]', "AIRTEL");
    await page.type('[data-testid="maishapay-phone"]', "+243812345678");

    const selectedProvider = await page.$eval(
      '[data-testid="selected-pay-in-provider"]',
      (element) => element.textContent,
    );
    assert.equal(selectedProvider, "MaishaPay Sandbox");

    // Les changements de pharmacie ou de période ne doivent pas réinitialiser
    // silencieusement le fournisseur déjà choisi.
    await clickButtonByText(page, "Retour");
    await clickButtonByText(page, "Pharmacie navigateur");
    await clickButtonByText(page, "1 mois");
    await clickButtonByText(page, "12 mois");
    await clickButtonByText(page, "Vérifier ma commande");
    await page.waitForSelector('[data-testid="selected-pay-in-provider"]');
    assert.equal(
      await page.$eval(
        '[data-testid="selected-pay-in-provider"]',
        (element) => element.textContent,
      ),
      "MaishaPay Sandbox",
    );
    assert.equal(
      await page.$eval(
        '[data-testid="maishapay-phone"]',
        (element) => (element as HTMLInputElement).value,
      ),
      "+243812345678",
    );

    await page.screenshot({ path: screenshotPath, fullPage: true });
    await clickButtonByText(page, "Tester avec MaishaPay Sandbox");

    const capturedCheckout = await checkoutRequest;
    assert.equal(capturedCheckout.url, baseUrl + checkoutPath);
    assert.equal(capturedCheckout.headers["x-kisinet-csrf"], "a".repeat(64));
    assert.deepEqual(capturedCheckout.body, {
      pharmacy_reference: "PH12345678",
      plan_code: "ENTERPRISE",
      duration_months: 12,
      currency: "USD",
      provider_code: "MAISHAPAY",
      payment_channel: "MOBILEMONEY",
      phone_number: "+243812345678",
      operator: "AIRTEL",
      plan_id: 3,
    });
  } finally {
    await page.close();
  }
});

test("le parcours OPTGateway conserve le fournisseur par défaut", async () => {
  const { page, checkoutRequest } = await createCheckoutPage();

  try {
    await openConfirmation(page);
    await page.click('input[name="pay-in-provider"][value="OPTGATEWAY"]');

    const selectedProvider = await page.$eval(
      '[data-testid="selected-pay-in-provider"]',
      (element) => element.textContent,
    );
    assert.equal(selectedProvider, "OPTGateway");

    await clickButtonByText(page, "Payer avec OPTGateway");

    const capturedCheckout = await checkoutRequest;
    assert.equal(capturedCheckout.url, baseUrl + checkoutPath);
    assert.equal(capturedCheckout.headers["x-kisinet-csrf"], "a".repeat(64));
    assert.deepEqual(capturedCheckout.body, {
      pharmacy_reference: "PH12345678",
      plan_code: "ENTERPRISE",
      duration_months: 12,
      currency: "USD",
      provider_code: "OPTGATEWAY",
      plan_id: 3,
    });
  } finally {
    await page.close();
  }
});
