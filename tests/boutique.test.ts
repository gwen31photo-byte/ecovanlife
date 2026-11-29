import assert from "node:assert/strict";
import { mkdtempSync, rmSync, symlinkSync, unlinkSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, it } from "node:test";
import type Stripe from "stripe";
import {
  WITHDRAWAL_CONSENT_TEXT,
  WITHDRAWAL_CONSENT_VERSION,
} from "@/content/consent";
import {
  ebookPacks,
  getIncludedEbooks,
  paidEbooks,
  shopProducts,
} from "@/content/ebooks";
import {
  authorizeDownloadRequest,
  createDownloadToken,
} from "@/lib/download-tokens";
import {
  checkPaidEbookAvailability,
  openPaidEbookStream,
} from "@/lib/ebook-storage";
import {
  buildOrderConfirmationEmailContent,
  type OrderConfirmationEmailInput,
} from "@/lib/mailer";
import { OrderStore } from "@/lib/order-store";
import { maskEmail } from "@/lib/shop-config";
import { checkShopCheckoutReadiness } from "@/lib/shop-readiness";
import {
  createCheckoutWorkflow,
  processStripeWebhookEvent,
  resolveMerciOrderView,
  type StripeCheckoutClient,
} from "@/lib/shop-workflows";
import { getStripeClient, StripeModeMismatchError } from "@/lib/stripe";

const VALID_TOKEN_SECRET =
  "9f8e7d6c5b4a39281716151413121110fedcba9876543210abcdef0123456789";

const ENV_KEYS = [
  "STRIPE_CHECKOUT_ENABLED",
  "STRIPE_ALLOW_LIVE",
  "STRIPE_SECRET_KEY",
  "STRIPE_WEBHOOK_SECRET",
  "DOWNLOAD_TOKEN_SECRET",
  "DOWNLOAD_TOKEN_TTL_DAYS",
  "EBOOKS_STORAGE_DIR",
  "SHOP_DATA_DIR",
  "SHOP_BASE_URL",
  "SHOP_SUPPORT_EMAIL",
  "EMAIL_PROVIDER",
  "EMAIL_FROM",
  "EMAIL_REPLY_TO",
  "RESEND_API_KEY",
  "SMTP_HOST",
  "SMTP_PORT",
  "SMTP_SECURE",
  "SMTP_USER",
  "SMTP_PASS",
] as const;

let savedEnv: Record<string, string | undefined> = {};
let tmpRoot = "";
let pdfDir = "";
let dataDir = "";

function writeAllValidPdfs(targetDir: string) {
  for (const ebook of paidEbooks) {
    writeFileSync(
      path.join(targetDir, ebook.pdfFileName),
      `%PDF-1.7\n% Contenu test pour ${ebook.slug}\n%%EOF\n`
    );
  }
}

function configureReadyTestEnv() {
  process.env.STRIPE_CHECKOUT_ENABLED = "true";
  process.env.STRIPE_SECRET_KEY = ["sk", "test", "unit_suite_dummy_0001"].join("_");
  process.env.STRIPE_WEBHOOK_SECRET = ["whsec", "unit_suite_dummy_0001"].join("_");
  process.env.DOWNLOAD_TOKEN_SECRET = VALID_TOKEN_SECRET;
  process.env.DOWNLOAD_TOKEN_TTL_DAYS = "30";
  process.env.EBOOKS_STORAGE_DIR = pdfDir;
  process.env.SHOP_DATA_DIR = dataDir;
  process.env.SHOP_BASE_URL = "https://ecovanlife.fr";
  process.env.SHOP_SUPPORT_EMAIL = "contact@ecovanlife.fr";
  process.env.EMAIL_PROVIDER = "resend";
  process.env.EMAIL_FROM = "EcoVanLife <contact@ecovanlife.fr>";
  process.env.RESEND_API_KEY = ["re", "unit_suite_dummy_0001"].join("_");
}

function createFakeStripeClient(
  capturedParams?: Stripe.Checkout.SessionCreateParams[]
): StripeCheckoutClient {
  let seq = 1;
  return {
    checkout: {
      sessions: {
        create: async (params) => {
          capturedParams?.push(params);
          const id = `cs_test_mockSession${String(seq++).padStart(4, "0")}`;
          return {
            id,
            url: `https://checkout.stripe.com/c/pay/${id}`,
            livemode: false,
          };
        },
      },
    },
  };
}

function buildCompletedSessionEvent(params: {
  eventId: string;
  sessionId: string;
  paymentIntentId: string;
  productSlug: string;
  amountTotalCents: number;
  customerEmail: string;
  created: number;
  livemode?: boolean;
}): Stripe.Event {
  return {
    id: params.eventId,
    object: "event",
    api_version: "2026-01-28.clover",
    created: params.created,
    livemode: params.livemode ?? false,
    pending_webhooks: 1,
    request: null,
    type: "checkout.session.completed",
    data: {
      object: {
        id: params.sessionId,
        object: "checkout.session",
        livemode: params.livemode ?? false,
        payment_status: "paid",
        payment_intent: params.paymentIntentId,
        amount_total: params.amountTotalCents,
        currency: "eur",
        created: params.created,
        customer_email: params.customerEmail,
        customer_details: {
          email: params.customerEmail,
          name: "Claire Nomade",
        },
        metadata: {
          productSlug: params.productSlug,
          waiverAccepted: "true",
          waiverVersion: WITHDRAWAL_CONSENT_VERSION,
          waiverAcceptedAt: new Date(params.created * 1000).toISOString(),
        },
      },
    },
  } as unknown as Stripe.Event;
}

async function readStreamToString(stream: ReadableStream<Uint8Array>): Promise<string> {
  const reader = stream.getReader();
  const chunks: Uint8Array[] = [];
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (value) chunks.push(value);
  }
  return Buffer.concat(chunks).toString("utf8");
}

beforeEach(() => {
  savedEnv = {};
  for (const key of ENV_KEYS) {
    savedEnv[key] = process.env[key];
    delete process.env[key];
  }
  tmpRoot = mkdtempSync(path.join(os.tmpdir(), "ecovanlife-shop-test-"));
  pdfDir = path.join(tmpRoot, "ebooks-private");
  dataDir = path.join(tmpRoot, "shop-data");
  rmSync(pdfDir, { recursive: true, force: true });
  rmSync(dataDir, { recursive: true, force: true });
  // Créer les répertoires hors du dépôt applicatif
  writeFileSync(path.join(tmpRoot, ".keep"), "");
  // mkdir via mkdtemp/fs
  pdfDir = mkdtempSync(path.join(tmpRoot, "pdfs-"));
  dataDir = mkdtempSync(path.join(tmpRoot, "data-"));
  writeAllValidPdfs(pdfDir);
});

afterEach(() => {
  for (const key of ENV_KEYS) {
    if (savedEnv[key] === undefined) {
      delete process.env[key];
    } else {
      process.env[key] = savedEnv[key];
    }
  }
  if (tmpRoot) {
    rmSync(tmpRoot, { recursive: true, force: true });
  }
});

describe("Catalogue autonome sans lien externe", () => {
  it("conserve les 6 fiches (4 ebooks + 2 packs) avec liens internes uniquement (aucun lien economade.net)", () => {
    assert.equal(paidEbooks.length, 4);
    assert.equal(ebookPacks.length, 2);
    assert.equal(shopProducts.length, 6);

    for (const product of shopProducts) {
      assert.equal(product.href, `/boutique/${product.slug}`);
      assert.equal(JSON.stringify(product).includes("economade.net"), false);
    }

    const pack3 = ebookPacks.find((p) => p.slug === "pack-autonomie-complete");
    const pack4 = ebookPacks.find((p) => p.slug === "integrale-ecovanlife");
    assert.ok(pack3 && pack4);
    assert.equal(pack3.priceCents, 4500);
    assert.equal(pack3.regularPriceCents, 5700);
    assert.equal(getIncludedEbooks(pack3).length, 3);
    assert.equal(pack4.priceCents, 6500);
    assert.equal(pack4.regularPriceCents, 8600);
    assert.equal(getIncludedEbooks(pack4).length, 4);
  });
});

describe("Mode Stripe TEST/LIVE et contrôles préalables (preflight)", () => {
  it("bloque une clé LIVE sans STRIPE_ALLOW_LIVE=true, puis autorise CB + PayPal en LIVE quand STRIPE_ALLOW_LIVE=true", async () => {
    configureReadyTestEnv();
    process.env.STRIPE_SECRET_KEY = ["sk", "live", "unit_optin_0001"].join("_");

    // 1. Sans STRIPE_ALLOW_LIVE=true -> bloqué
    assert.throws(() => getStripeClient(), StripeModeMismatchError);

    const blockedReadiness = await checkShopCheckoutReadiness({
      skipEmailNetworkVerify: true,
    });
    assert.equal(blockedReadiness.ready, false);
    if (!blockedReadiness.ready) {
      assert.equal(blockedReadiness.liveNotAllowed, true);
    }

    const blockedCheckout = await createCheckoutWorkflow(
      {
        slug: "voyager-sobrement",
        withdrawalWaiverAccepted: true,
        consentVersion: WITHDRAWAL_CONSENT_VERSION,
      },
      { stripeClient: () => createFakeStripeClient(), skipEmailNetworkVerify: true }
    );
    assert.equal(blockedCheckout.ok, false);
    if (!blockedCheckout.ok) {
      assert.equal(blockedCheckout.httpStatus, 403);
    }

    // 2. Avec STRIPE_ALLOW_LIVE=true -> mode LIVE autorisé (CB + PayPal automatiques)
    process.env.STRIPE_ALLOW_LIVE = "true";
    const liveReadiness = await checkShopCheckoutReadiness({
      skipEmailNetworkVerify: true,
    });
    assert.equal(liveReadiness.ready, true);
    if (liveReadiness.ready) {
      assert.equal(liveReadiness.stripeMode, "live");
    }

    const capturedLive: Stripe.Checkout.SessionCreateParams[] = [];
    const fakeLiveStripe: StripeCheckoutClient = {
      checkout: {
        sessions: {
          create: async (params) => {
            capturedLive.push(params);
            return {
              id: "cs_live_mockSession0001",
              url: "https://checkout.stripe.com/c/pay/cs_live_mockSession0001",
              livemode: true,
            };
          },
        },
      },
    };

    const liveCheckout = await createCheckoutWorkflow(
      {
        slug: "voyager-sobrement",
        withdrawalWaiverAccepted: true,
        consentVersion: WITHDRAWAL_CONSENT_VERSION,
      },
      { stripeClient: () => fakeLiveStripe, skipEmailNetworkVerify: true }
    );
    assert.equal(liveCheckout.ok, true);
    if (!liveCheckout.ok) return;

    assert.equal(liveCheckout.testMode, false);
    // Vérifie qu’on ne restreint pas les moyens de paiement (laisse CB + PayPal actifs)
    assert.equal("payment_method_types" in capturedLive[0], false);

    const store = new OrderStore(dataDir);
    const livePaidAt = 1_800_500_000;
    const liveWebhookRes = await processStripeWebhookEvent(
      buildCompletedSessionEvent({
        eventId: "evt_live_paid_1",
        sessionId: liveCheckout.sessionId,
        paymentIntentId: "pi_live_0001",
        productSlug: "voyager-sobrement",
        amountTotalCents: 1900,
        customerEmail: "client@example.fr",
        created: livePaidAt,
        livemode: true,
      }),
      {
        store,
        origin: "https://ecovanlife.fr",
        nowUnixSec: livePaidAt,
        sendEmail: async () => ({ sent: true, provider: "resend", messageId: "live_1" }),
      }
    );
    assert.equal(liveWebhookRes.httpStatus, 200);

    const liveMerci = await resolveMerciOrderView({
      sessionId: liveCheckout.sessionId,
      receiptCookieValue: liveCheckout.receiptSecret,
      store,
      origin: "https://ecovanlife.fr",
      nowUnixSec: livePaidAt + 30,
    });
    assert.equal(liveMerci.status, "paid");
    if (liveMerci.status === "paid") {
      assert.equal(liveMerci.isTestMode, false);
    }

    // En mode LIVE, un événement TEST (livemode: false) est rejeté
    const strayTestRes = await processStripeWebhookEvent(
      buildCompletedSessionEvent({
        eventId: "evt_test_stray_1",
        sessionId: "cs_test_stray_1",
        paymentIntentId: "pi_test_stray_1",
        productSlug: "voyager-sobrement",
        amountTotalCents: 1900,
        customerEmail: "test@example.fr",
        created: livePaidAt + 60,
        livemode: false,
      }),
      {
        store,
        origin: "https://ecovanlife.fr",
        nowUnixSec: livePaidAt + 60,
      }
    );
    assert.equal(strayTestRes.httpStatus, 403);
  });

  it("refuse le paiement si un PDF manque, si un secret manque ou si l’e-mail est désactivé", async () => {
    configureReadyTestEnv();

    // 1. PDF manquant
    unlinkSync(path.join(pdfDir, "voyager-sobrement.pdf"));
    let res = await createCheckoutWorkflow(
      {
        slug: "voyager-sobrement",
        withdrawalWaiverAccepted: true,
        consentVersion: WITHDRAWAL_CONSENT_VERSION,
      },
      { stripeClient: () => createFakeStripeClient(), skipEmailNetworkVerify: true }
    );
    assert.equal(res.ok, false);
    if (!res.ok) assert.equal(res.httpStatus, 503);
    writeAllValidPdfs(pdfDir);

    // 2. Service e-mail désactivé
    process.env.EMAIL_PROVIDER = "none";
    res = await createCheckoutWorkflow(
      {
        slug: "voyager-sobrement",
        withdrawalWaiverAccepted: true,
        consentVersion: WITHDRAWAL_CONSENT_VERSION,
      },
      { stripeClient: () => createFakeStripeClient(), skipEmailNetworkVerify: true }
    );
    assert.equal(res.ok, false);
    if (!res.ok) assert.equal(res.httpStatus, 503);
    process.env.EMAIL_PROVIDER = "resend";

    // 3. Secret de jeton trop court / placeholder
    process.env.DOWNLOAD_TOKEN_SECRET = "replace_with_something_longer_than_32_chars";
    res = await createCheckoutWorkflow(
      {
        slug: "voyager-sobrement",
        withdrawalWaiverAccepted: true,
        consentVersion: WITHDRAWAL_CONSENT_VERSION,
      },
      { stripeClient: () => createFakeStripeClient(), skipEmailNetworkVerify: true }
    );
    assert.equal(res.ok, false);
    if (!res.ok) assert.equal(res.httpStatus, 503);
    process.env.DOWNLOAD_TOKEN_SECRET = VALID_TOKEN_SECRET;

    // 4. SHOP_DATA_DIR pointant dans le dépôt applicatif
    process.env.SHOP_DATA_DIR = path.join(process.cwd(), "public");
    res = await createCheckoutWorkflow(
      {
        slug: "voyager-sobrement",
        withdrawalWaiverAccepted: true,
        consentVersion: WITHDRAWAL_CONSENT_VERSION,
      },
      { stripeClient: () => createFakeStripeClient(), skipEmailNetworkVerify: true }
    );
    assert.equal(res.ok, false);
    if (!res.ok) assert.equal(res.httpStatus, 503);
  });

  it("refuse les liens symboliques pointant dans public/ ou un fichier non-PDF", async () => {
    configureReadyTestEnv();

    // Remplace un PDF par un lien symbolique vers public/ebooks/choisir-durablement.pdf
    const symlinkPath = path.join(pdfDir, "voyager-sobrement.pdf");
    unlinkSync(symlinkPath);
    symlinkSync(
      path.join(process.cwd(), "public/ebooks/choisir-durablement.pdf"),
      symlinkPath
    );

    const symlinkCheck = await checkPaidEbookAvailability("voyager-sobrement");
    assert.equal(symlinkCheck.ok, false);

    // Fichier texte renommé en .pdf sans en-tête %PDF-
    unlinkSync(symlinkPath);
    writeFileSync(symlinkPath, "Ceci n'est pas un PDF");
    const fakePdfCheck = await checkPaidEbookAvailability("voyager-sobrement");
    assert.equal(fakePdfCheck.ok, false);
  });
});

describe("Consentement rétractation, paiement, packs et page /boutique/merci", () => {
  it("exige le consentement exprès avant paiement et enregistre la preuve pour un pack 3 ebooks", async () => {
    configureReadyTestEnv();
    const captured: Stripe.Checkout.SessionCreateParams[] = [];

    // Sans case cochée -> 400
    const refused = await createCheckoutWorkflow(
      {
        slug: "pack-autonomie-complete",
        withdrawalWaiverAccepted: false,
        consentVersion: WITHDRAWAL_CONSENT_VERSION,
      },
      { stripeClient: () => createFakeStripeClient(captured), skipEmailNetworkVerify: true }
    );
    assert.equal(refused.ok, false);
    if (!refused.ok) assert.equal(refused.httpStatus, 400);
    assert.equal(captured.length, 0);

    // Avec case cochée -> session Stripe TEST + commande pending + cookie reçu
    const created = await createCheckoutWorkflow(
      {
        slug: "pack-autonomie-complete",
        withdrawalWaiverAccepted: true,
        consentVersion: WITHDRAWAL_CONSENT_VERSION,
      },
      { stripeClient: () => createFakeStripeClient(captured), skipEmailNetworkVerify: true }
    );
    assert.equal(created.ok, true);
    if (!created.ok) return;

    assert.equal(captured.length, 1);
    assert.equal(captured[0].line_items?.[0]?.price_data?.unit_amount, 4500);
    assert.equal(captured[0].metadata?.waiverAccepted, "true");
    assert.equal(captured[0].metadata?.waiverVersion, WITHDRAWAL_CONSENT_VERSION);

    const store = new OrderStore(dataDir);
    const saved = await store.getOrder(created.sessionId);
    assert.ok(saved);
    assert.equal(saved.status, "pending");
    assert.equal(saved.includedEbooks.length, 3);
    assert.equal(saved.consent.accepted, true);
    assert.equal(saved.consent.text, WITHDRAWAL_CONSENT_TEXT);

    // Simulation paiement confirmé par webhook Stripe
    const paidTimestamp = 1_800_000_000;
    const sentEmails: OrderConfirmationEmailInput[] = [];
    const webhookRes = await processStripeWebhookEvent(
      buildCompletedSessionEvent({
        eventId: "evt_test_pack3_paid_1",
        sessionId: created.sessionId,
        paymentIntentId: "pi_test_pack3_0001",
        productSlug: "pack-autonomie-complete",
        amountTotalCents: 4500,
        customerEmail: "bernard.merle@example.fr",
        created: paidTimestamp,
      }),
      {
        store,
        origin: "https://ecovanlife.fr",
        nowUnixSec: paidTimestamp,
        sendEmail: async (emailInput) => {
          sentEmails.push(emailInput);
          return { sent: true, provider: "resend", messageId: "msg_001" };
        },
      }
    );

    assert.equal(webhookRes.httpStatus, 200);
    assert.equal(sentEmails.length, 1);
    assert.equal(sentEmails[0].downloads.length, 3);

    // Vérification du contenu support durable de l’e-mail
    const mailContent = buildOrderConfirmationEmailContent(sentEmails[0]);
    assert.ok(mailContent.text.includes(WITHDRAWAL_CONSENT_TEXT));
    assert.ok(mailContent.html.includes("support durable"));

    // Page /boutique/merci SANS cookie -> refusée (aucune fuite d’e-mail ni de lien)
    const deniedMerci = await resolveMerciOrderView({
      sessionId: created.sessionId,
      receiptCookieValue: undefined,
      store,
      origin: "https://ecovanlife.fr",
      nowUnixSec: paidTimestamp + 60,
    });
    assert.equal(deniedMerci.status, "unauthorized");

    // Page /boutique/merci AVEC cookie valide -> e-mail masqué, 3 liens, expiration FIGÉE
    const okMerci1 = await resolveMerciOrderView({
      sessionId: created.sessionId,
      receiptCookieValue: created.receiptSecret,
      store,
      origin: "https://ecovanlife.fr",
      nowUnixSec: paidTimestamp + 60,
    });
    assert.equal(okMerci1.status, "paid");
    if (okMerci1.status !== "paid") return;

    assert.equal(okMerci1.maskedEmail, maskEmail("bernard.merle@example.fr"));
    assert.equal(okMerci1.maskedEmail.includes("bernard.merle"), false);
    assert.equal(okMerci1.downloads.length, 3);
    const expectedFixedExpiry = paidTimestamp + 30 * 86_400;
    assert.equal(okMerci1.expiresAt, expectedFixedExpiry);

    // Rechargement 10 jours plus tard : l’échéance ne se renouvelle PAS
    const okMerci2 = await resolveMerciOrderView({
      sessionId: created.sessionId,
      receiptCookieValue: created.receiptSecret,
      store,
      origin: "https://ecovanlife.fr",
      nowUnixSec: paidTimestamp + 10 * 86_400,
    });
    assert.equal(okMerci2.status, "paid");
    if (okMerci2.status === "paid") {
      assert.equal(okMerci2.expiresAt, expectedFixedExpiry);
    }

    // Téléchargement autorisé d’un des 3 PDF du pack, et rejet du 4e PDF non inclus
    const dlUrl = new URL(okMerci1.downloads[0].downloadUrl);
    const token = dlUrl.searchParams.get("token")!;
    const allowedSlug = okMerci1.downloads[0].ebook.slug;

    const authOk = await authorizeDownloadRequest({
      token,
      ebookSlug: allowedSlug,
      store,
      nowUnixSec: paidTimestamp + 100,
    });
    assert.equal(authOk.authorized, true);

    const pdfStreamRes = await openPaidEbookStream(allowedSlug);
    assert.equal(pdfStreamRes.ok, true);
    if (pdfStreamRes.ok) {
      const text = await readStreamToString(pdfStreamRes.stream);
      assert.ok(text.startsWith("%PDF-1.7"));
    }

    // Un ebook hors pack est refusé même si on forge un jeton avec le secret
    const forgedToken = createDownloadToken({
      sessionId: created.sessionId,
      ebookSlug: "camp-de-base-nomade",
      expiresAt: expectedFixedExpiry,
    });
    const authOutOfPack = await authorizeDownloadRequest({
      token: forgedToken,
      ebookSlug: "camp-de-base-nomade",
      store,
      nowUnixSec: paidTimestamp + 100,
    });
    assert.equal(authOutOfPack.authorized, false);
    if (!authOutOfPack.authorized) {
      assert.equal(authOutOfPack.httpStatus, 403);
      assert.equal(authOutOfPack.reason, "ebook_not_in_order");
    }

    // Expiration passée -> HTTP 410
    const authExpired = await authorizeDownloadRequest({
      token,
      ebookSlug: allowedSlug,
      store,
      nowUnixSec: expectedFixedExpiry + 1,
    });
    assert.equal(authExpired.authorized, false);
    if (!authExpired.authorized) {
      assert.equal(authExpired.httpStatus, 410);
    }
  });
});

describe("Remboursements, doublons Stripe, redémarrages et échecs d’e-mail", () => {
  it("résiste aux redémarrages, aux doublons Stripe et gère les échecs/retries d’envoi d’e-mail", async () => {
    configureReadyTestEnv();
    const created = await createCheckoutWorkflow(
      {
        slug: "integrale-ecovanlife",
        withdrawalWaiverAccepted: true,
        consentVersion: WITHDRAWAL_CONSENT_VERSION,
      },
      { stripeClient: () => createFakeStripeClient(), skipEmailNetworkVerify: true }
    );
    assert.equal(created.ok, true);
    if (!created.ok) return;

    const paidTimestamp = 1_800_100_000;
    const event = buildCompletedSessionEvent({
      eventId: "evt_test_integrale_1",
      sessionId: created.sessionId,
      paymentIntentId: "pi_test_integrale_0001",
      productSlug: "integrale-ecovanlife",
      amountTotalCents: 6500,
      customerEmail: "alice@example.fr",
      created: paidTimestamp,
    });

    // 1. Premier essai : panne SMTP/Resend simulée -> 500 + emailStatus=failed + verrou libéré
    const storeBeforeRestart = new OrderStore(dataDir);
    const failedAttempt = await processStripeWebhookEvent(event, {
      store: storeBeforeRestart,
      origin: "https://ecovanlife.fr",
      nowUnixSec: paidTimestamp,
      sendEmail: async () => {
        throw new Error("SMTP timeout simulé");
      },
    });
    assert.equal(failedAttempt.httpStatus, 500);
    const failedOrder = await storeBeforeRestart.getOrder(created.sessionId);
    assert.equal(failedOrder?.emailStatus, "failed");
    assert.equal(failedOrder?.emailAttempts, 1);

    // 2. Redémarrage simulé (nouvelle instance OrderStore) + retry Stripe -> succès et 4 PDF livrés
    const storeAfterRestart = new OrderStore(dataDir);
    let sendCount = 0;
    let deliveredDownloadsCount = 0;
    const retryAttempt = await processStripeWebhookEvent(event, {
      store: storeAfterRestart,
      origin: "https://ecovanlife.fr",
      nowUnixSec: paidTimestamp + 30,
      sendEmail: async (mail) => {
        sendCount += 1;
        deliveredDownloadsCount = mail.downloads.length;
        return { sent: true, provider: "smtp", messageId: "smtp_ok_1" };
      },
    });
    assert.equal(retryAttempt.httpStatus, 200);
    assert.equal(sendCount, 1);
    assert.equal(deliveredDownloadsCount, 4);

    // 3. Rejeu du même événement ET d’un second eventId sur la même session -> 0 e-mail supplémentaire
    const duplicateSameEvent = await processStripeWebhookEvent(event, {
      store: new OrderStore(dataDir),
      origin: "https://ecovanlife.fr",
      nowUnixSec: paidTimestamp + 60,
      sendEmail: async () => {
        sendCount += 1;
        return { sent: true, provider: "smtp" };
      },
    });
    assert.equal(duplicateSameEvent.httpStatus, 200);

    const duplicateNewEventId = await processStripeWebhookEvent(
      buildCompletedSessionEvent({
        eventId: "evt_test_integrale_duplicate_2",
        sessionId: created.sessionId,
        paymentIntentId: "pi_test_integrale_0001",
        productSlug: "integrale-ecovanlife",
        amountTotalCents: 6500,
        customerEmail: "alice@example.fr",
        created: paidTimestamp,
      }),
      {
        store: new OrderStore(dataDir),
        origin: "https://ecovanlife.fr",
        nowUnixSec: paidTimestamp + 90,
        sendEmail: async () => {
          sendCount += 1;
          return { sent: true, provider: "smtp" };
        },
      }
    );
    assert.equal(duplicateNewEventId.httpStatus, 200);
    assert.equal(sendCount, 1);

    // 4. Vérification que les 4 PDF de L’Intégrale fonctionnent avant remboursement
    const merciBeforeRefund = await resolveMerciOrderView({
      sessionId: created.sessionId,
      receiptCookieValue: created.receiptSecret,
      store: new OrderStore(dataDir),
      origin: "https://ecovanlife.fr",
      nowUnixSec: paidTimestamp + 120,
    });
    assert.equal(merciBeforeRefund.status, "paid");
    if (merciBeforeRefund.status !== "paid") return;
    assert.equal(merciBeforeRefund.downloads.length, 4);

    const sampleUrl = new URL(merciBeforeRefund.downloads[0].downloadUrl);
    const sampleToken = sampleUrl.searchParams.get("token")!;
    const sampleSlug = merciBeforeRefund.downloads[0].ebook.slug;

    const beforeRefundAuth = await authorizeDownloadRequest({
      token: sampleToken,
      ebookSlug: sampleSlug,
      store: new OrderStore(dataDir),
      nowUnixSec: paidTimestamp + 150,
    });
    assert.equal(beforeRefundAuth.authorized, true);

    // 5. Webhook charge.refunded -> révocation immédiate des téléchargements et de /boutique/merci
    const refundEvent = {
      id: "evt_test_refund_integrale_1",
      object: "event",
      api_version: "2026-01-28.clover",
      created: paidTimestamp + 300,
      livemode: false,
      pending_webhooks: 1,
      request: null,
      type: "charge.refunded",
      data: {
        object: {
          id: "ch_test_integrale_0001",
          object: "charge",
          livemode: false,
          payment_intent: "pi_test_integrale_0001",
          amount: 6500,
          amount_refunded: 6500,
          refunded: true,
        },
      },
    } as unknown as Stripe.Event;

    const refundRes = await processStripeWebhookEvent(refundEvent, {
      store: new OrderStore(dataDir),
      origin: "https://ecovanlife.fr",
      nowUnixSec: paidTimestamp + 300,
    });
    assert.equal(refundRes.httpStatus, 200);

    const afterRefundAuth = await authorizeDownloadRequest({
      token: sampleToken,
      ebookSlug: sampleSlug,
      store: new OrderStore(dataDir),
      nowUnixSec: paidTimestamp + 310,
    });
    assert.equal(afterRefundAuth.authorized, false);
    if (!afterRefundAuth.authorized) {
      assert.equal(afterRefundAuth.httpStatus, 403);
      assert.equal(afterRefundAuth.reason, "order_revoked");
    }

    const merciAfterRefund = await resolveMerciOrderView({
      sessionId: created.sessionId,
      receiptCookieValue: created.receiptSecret,
      store: new OrderStore(dataDir),
      origin: "https://ecovanlife.fr",
      nowUnixSec: paidTimestamp + 310,
    });
    assert.equal(merciAfterRefund.status, "revoked");
    if (merciAfterRefund.status === "revoked") {
      assert.equal(merciAfterRefund.reason, "refunded");
    }

    // 6. Un événement webhook Stripe LIVE est explicitement rejeté (403)
    const liveEvent = buildCompletedSessionEvent({
      eventId: "evt_live_forbidden_1",
      sessionId: "cs_live_forbidden_1",
      paymentIntentId: "pi_live_forbidden_1",
      productSlug: "voyager-sobrement",
      amountTotalCents: 1900,
      customerEmail: "live@example.fr",
      created: paidTimestamp + 400,
      livemode: true,
    });
    const liveRes = await processStripeWebhookEvent(liveEvent, {
      store: new OrderStore(dataDir),
      origin: "https://ecovanlife.fr",
      nowUnixSec: paidTimestamp + 400,
    });
    assert.equal(liveRes.httpStatus, 403);
  });

  it("empêche un double envoi d’e-mail sur deux webhooks simultanés et révoque sur litige bancaire", async () => {
    configureReadyTestEnv();
    const created = await createCheckoutWorkflow(
      {
        slug: "gerer-chaque-goutte",
        withdrawalWaiverAccepted: true,
        consentVersion: WITHDRAWAL_CONSENT_VERSION,
      },
      { stripeClient: () => createFakeStripeClient(), skipEmailNetworkVerify: true }
    );
    assert.equal(created.ok, true);
    if (!created.ok) return;

    const paidTimestamp = 1_800_200_000;
    let sendCount = 0;

    const evtA = buildCompletedSessionEvent({
      eventId: "evt_test_race_A",
      sessionId: created.sessionId,
      paymentIntentId: "pi_test_race_0001",
      productSlug: "gerer-chaque-goutte",
      amountTotalCents: 1900,
      customerEmail: "paul@example.fr",
      created: paidTimestamp,
    });
    const evtB = buildCompletedSessionEvent({
      eventId: "evt_test_race_B",
      sessionId: created.sessionId,
      paymentIntentId: "pi_test_race_0001",
      productSlug: "gerer-chaque-goutte",
      amountTotalCents: 1900,
      customerEmail: "paul@example.fr",
      created: paidTimestamp,
    });

    const [resA, resB] = await Promise.all([
      processStripeWebhookEvent(evtA, {
        store: new OrderStore(dataDir),
        origin: "https://ecovanlife.fr",
        nowUnixSec: paidTimestamp,
        sendEmail: async () => {
          await new Promise((r) => setTimeout(r, 30));
          sendCount += 1;
          return { sent: true, provider: "resend", messageId: "race_1" };
        },
      }),
      processStripeWebhookEvent(evtB, {
        store: new OrderStore(dataDir),
        origin: "https://ecovanlife.fr",
        nowUnixSec: paidTimestamp,
        sendEmail: async () => {
          await new Promise((r) => setTimeout(r, 30));
          sendCount += 1;
          return { sent: true, provider: "resend", messageId: "race_2" };
        },
      }),
    ]);

    assert.equal(resA.httpStatus, 200);
    assert.equal(resB.httpStatus, 200);
    assert.equal(sendCount, 1, "Le verrou POSIX doit empêcher tout double envoi concurrent");

    // Contestation bancaire (charge.dispute.created) -> révocation immédiate
    const disputeEvent = {
      id: "evt_test_dispute_1",
      object: "event",
      api_version: "2026-01-28.clover",
      created: paidTimestamp + 50,
      livemode: false,
      pending_webhooks: 1,
      request: null,
      type: "charge.dispute.created",
      data: {
        object: {
          id: "dp_test_0001",
          object: "dispute",
          livemode: false,
          payment_intent: "pi_test_race_0001",
        },
      },
    } as unknown as Stripe.Event;

    const disputeRes = await processStripeWebhookEvent(disputeEvent, {
      store: new OrderStore(dataDir),
      origin: "https://ecovanlife.fr",
      nowUnixSec: paidTimestamp + 50,
    });
    assert.equal(disputeRes.httpStatus, 200);

    const token = createDownloadToken({
      sessionId: created.sessionId,
      ebookSlug: "gerer-chaque-goutte",
      expiresAt: paidTimestamp + 30 * 86_400,
    });
    const afterDispute = await authorizeDownloadRequest({
      token,
      ebookSlug: "gerer-chaque-goutte",
      store: new OrderStore(dataDir),
      nowUnixSec: paidTimestamp + 60,
    });
    assert.equal(afterDispute.authorized, false);
    if (!afterDispute.authorized) {
      assert.equal(afterDispute.httpStatus, 403);
      assert.equal(afterDispute.reason, "order_revoked");
    }

    // Rejet de SHOP_BASE_URL en HTTP non-localhost
    process.env.SHOP_BASE_URL = "http://ecovanlife.fr";
    const badUrlReadiness = await checkShopCheckoutReadiness({
      skipEmailNetworkVerify: true,
    });
    assert.equal(badUrlReadiness.ready, false);
  });
});
