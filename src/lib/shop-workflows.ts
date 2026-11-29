import type Stripe from "stripe";
import {
  WITHDRAWAL_CONSENT_TEXT,
  WITHDRAWAL_CONSENT_VERSION,
} from "@/content/consent";
import {
  getIncludedEbooks,
  getShopProductBySlug,
  type PaidEbook,
  type ShopProduct,
} from "@/content/ebooks";
import { buildDownloadUrl, createDownloadToken } from "@/lib/download-tokens";
import {
  sendOrderConfirmationEmail,
  type EmailSenderFn,
} from "@/lib/mailer";
import {
  generateReceiptSecret,
  hashReceiptSecret,
  OrderStore,
  verifyReceiptSecret,
  type OrderConsentProof,
  type StoredOrder,
} from "@/lib/order-store";
import {
  getDownloadTokenTtlDays,
  getStripeKeyMode,
  maskEmail,
} from "@/lib/shop-config";
import { checkShopCheckoutReadiness } from "@/lib/shop-readiness";
import {
  assertStripeObjectMatchesMode,
  StripeModeMismatchError,
} from "@/lib/stripe";

export type StripeCheckoutClient = {
  checkout: {
    sessions: {
      create: (
        params: Stripe.Checkout.SessionCreateParams
      ) => Promise<Pick<Stripe.Checkout.Session, "id" | "url" | "livemode">>;
      retrieve?: (id: string) => Promise<Stripe.Checkout.Session>;
    };
  };
};

export type CreateCheckoutInput = {
  slug: string;
  withdrawalWaiverAccepted: boolean;
  consentVersion: string;
};

export type CreateCheckoutResult =
  | {
      ok: true;
      url: string;
      sessionId: string;
      receiptSecret: string;
      isHttps: boolean;
      testMode: boolean;
    }
  | {
      ok: false;
      httpStatus: 400 | 403 | 500 | 503;
      error: string;
      reasons?: string[];
    };

export async function createCheckoutWorkflow(
  input: CreateCheckoutInput,
  deps: {
    stripeClient: () => StripeCheckoutClient;
    skipEmailNetworkVerify?: boolean;
  }
): Promise<CreateCheckoutResult> {
  const product = getShopProductBySlug(input.slug.trim());
  if (!product) {
    return {
      ok: false,
      httpStatus: 400,
      error: "Produit introuvable dans le catalogue EcoVanLife.",
    };
  }

  const readiness = await checkShopCheckoutReadiness({
    product,
    skipEmailNetworkVerify: deps.skipEmailNetworkVerify,
  });

  if (!readiness.ready) {
    if (readiness.disabled) {
      return {
        ok: false,
        httpStatus: 403,
        error:
          "Le paiement en ligne sur EcoVanLife est en cours d’activation.",
      };
    }
    if (readiness.liveNotAllowed) {
      return {
        ok: false,
        httpStatus: 403,
        error:
          "Clé Stripe LIVE détectée sans STRIPE_ALLOW_LIVE=true dans la configuration serveur.",
        reasons: readiness.reasons,
      };
    }
    return {
      ok: false,
      httpStatus: 503,
      error:
        "Le paiement direct est temporairement indisponible : la livraison sécurisée n’est pas entièrement opérationnelle.",
      reasons: readiness.reasons,
    };
  }

  if (
    input.withdrawalWaiverAccepted !== true ||
    input.consentVersion !== WITHDRAWAL_CONSENT_VERSION
  ) {
    return {
      ok: false,
      httpStatus: 400,
      error:
        "Vous devez cocher la case de consentement préalable à l’exécution immédiate et au renoncement au droit de rétractation avant de procéder au paiement.",
    };
  }

  const includedEbooks = getIncludedEbooks(product);
  const receiptSecret = generateReceiptSecret();
  const receiptTokenHash = hashReceiptSecret(receiptSecret);
  const acceptedAtIso = new Date().toISOString();
  const consent: OrderConsentProof = {
    accepted: true,
    version: WITHDRAWAL_CONSENT_VERSION,
    text: WITHDRAWAL_CONSENT_TEXT,
    acceptedAt: acceptedAtIso,
  };

  const productImages =
    readiness.isHttps && !readiness.origin.includes("localhost")
      ? [`${readiness.origin}${product.image}`]
      : undefined;

  try {
    const stripe = deps.stripeClient();
    // Laisser Stripe gérer automatiquement les moyens de paiement (CB + PayPal
    // activés depuis le tableau de bord Stripe en devise EUR).
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      locale: "fr",
      customer_creation: "always",
      allow_promotion_codes: true,
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "eur",
            unit_amount: product.priceCents,
            product_data: {
              name: product.title,
              description: product.description,
              ...(productImages ? { images: productImages } : {}),
              metadata: {
                productSlug: product.slug,
                sku: product.sku,
              },
            },
          },
        },
      ],
      metadata: {
        productSlug: product.slug,
        productKind: product.kind,
        sku: product.sku,
        ebookSlugs: includedEbooks.map((ebook) => ebook.slug).join(","),
        receiptTokenHash,
        waiverAccepted: "true",
        waiverVersion: consent.version,
        waiverAcceptedAt: consent.acceptedAt,
      },
      custom_text: {
        submit: {
          message:
            "Paiement sécurisé par carte bancaire ou PayPal. Livraison PDF immédiate après paiement et confirmation sur support durable par e-mail (art. L221-28, 13°).",
        },
      },
      success_url: `${readiness.origin}/boutique/merci?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${readiness.origin}/boutique/${product.slug}?checkout=annule`,
    });

    assertStripeObjectMatchesMode(session);

    if (!session.url) {
      throw new Error("Stripe n’a pas renvoyé d’URL de session Checkout.");
    }

    const store = new OrderStore(readiness.dataDir);
    const now = Math.floor(Date.now() / 1000);
    await store.saveOrder({
      version: 1,
      sessionId: session.id,
      paymentIntentId: null,
      productSlug: product.slug,
      productTitle: product.title,
      includedEbooks: includedEbooks.map((ebook) => ebook.slug),
      amountTotalCents: product.priceCents,
      currency: "eur",
      customerEmailHash: null,
      maskedCustomerEmail: null,
      receiptTokenHash,
      status: "pending",
      createdAt: now,
      paidAt: null,
      expiresAt: null,
      revokedAt: null,
      revocationReason: null,
      consent,
      emailStatus: "pending",
      emailSentAt: null,
      emailMessageId: null,
      emailProvider: null,
      emailAttempts: 0,
      emailLastError: null,
      updatedAt: now,
    });

    return {
      ok: true,
      url: session.url,
      sessionId: session.id,
      receiptSecret,
      isHttps: readiness.isHttps,
      testMode: !session.livemode,
    };
  } catch (error) {
    if (error instanceof StripeModeMismatchError) {
      return {
        ok: false,
        httpStatus: 403,
        error: error.message,
      };
    }
    console.error("[checkout] Erreur création session Stripe :", error);
    return {
      ok: false,
      httpStatus: 500,
      error:
        "Impossible d’initialiser le paiement Stripe pour le moment. Merci de réessayer dans un instant.",
    };
  }
}

export type WebhookProcessResult = {
  httpStatus: 200 | 403 | 500;
  body: Record<string, unknown>;
};

function extractPaymentIntentId(
  paymentIntent: string | Stripe.PaymentIntent | null | undefined
): string | null {
  if (!paymentIntent) return null;
  if (typeof paymentIntent === "string") return paymentIntent;
  return paymentIntent.id ?? null;
}

function buildConsentFromMetadata(
  session: Stripe.Checkout.Session,
  existing: StoredOrder | null
): OrderConsentProof {
  if (existing?.consent) {
    return existing.consent;
  }
  return {
    accepted: true,
    version: session.metadata?.waiverVersion || WITHDRAWAL_CONSENT_VERSION,
    text: WITHDRAWAL_CONSENT_TEXT,
    acceptedAt:
      session.metadata?.waiverAcceptedAt ||
      new Date(
        (session.created ?? Math.floor(Date.now() / 1000)) * 1000
      ).toISOString(),
  };
}

export async function processStripeWebhookEvent(
  event: Stripe.Event,
  deps: {
    store: OrderStore;
    origin: string;
    sendEmail?: EmailSenderFn;
    nowUnixSec?: number;
  }
): Promise<WebhookProcessResult> {
  try {
    assertStripeObjectMatchesMode(event);
  } catch (error) {
    return {
      httpStatus: 403,
      body: {
        error:
          error instanceof Error
            ? error.message
            : "Événement Stripe incompatible avec le mode configuré.",
      },
    };
  }

  if (await deps.store.isStripeEventProcessed(event.id)) {
    return {
      httpStatus: 200,
      body: { received: true, duplicate: true },
    };
  }

  const sendEmail = deps.sendEmail ?? sendOrderConfirmationEmail;
  const now = deps.nowUnixSec ?? Math.floor(Date.now() / 1000);

  if (
    event.type === "checkout.session.completed" ||
    event.type === "checkout.session.async_payment_succeeded"
  ) {
    const session = event.data.object as Stripe.Checkout.Session;
    assertStripeObjectMatchesMode(session);

    if (session.payment_status !== "paid") {
      await deps.store.markStripeEventProcessed(event.id, event.type);
      return { httpStatus: 200, body: { received: true, ignored: "unpaid" } };
    }

    const productSlug = session.metadata?.productSlug;
    const product = productSlug ? getShopProductBySlug(productSlug) : undefined;
    if (!product) {
      console.error(
        `[webhook/stripe] Produit inconnu "${productSlug ?? ""}" pour session ${session.id}.`
      );
      await deps.store.markStripeEventProcessed(event.id, event.type);
      return {
        httpStatus: 200,
        body: { received: true, ignored: "unknown_product" },
      };
    }

    const existingOrder = await deps.store.getOrder(session.id);
    const customerEmail =
      session.customer_details?.email || session.customer_email || null;
    const includedEbooks = getIncludedEbooks(product);
    const receiptTokenHash =
      existingOrder?.receiptTokenHash ||
      session.metadata?.receiptTokenHash ||
      hashReceiptSecret(generateReceiptSecret());

    const order = await deps.store.markOrderPaid({
      sessionId: session.id,
      paymentIntentId: extractPaymentIntentId(session.payment_intent),
      productSlug: product.slug,
      productTitle: product.title,
      includedEbooks: includedEbooks.map((ebook) => ebook.slug),
      amountTotalCents: session.amount_total ?? product.priceCents,
      currency: session.currency ?? "eur",
      customerEmail,
      maskedCustomerEmail: customerEmail ? maskEmail(customerEmail) : null,
      receiptTokenHash,
      paidAt: session.created ?? now,
      ttlDays: getDownloadTokenTtlDays(),
      consent: buildConsentFromMetadata(session, existingOrder),
    });

    if (order.status === "refunded" || order.status === "disputed") {
      await deps.store.markStripeEventProcessed(event.id, event.type);
      return { httpStatus: 200, body: { received: true, skipped: "revoked" } };
    }

    if (!customerEmail) {
      console.error(
        `[webhook/stripe] Aucun e-mail client sur la session ${session.id}.`
      );
      await deps.store.recordEmailFailed({
        sessionId: session.id,
        errorMessage: "Adresse e-mail client absente de la session Stripe.",
      });
      return {
        httpStatus: 500,
        body: { error: "Adresse e-mail client manquante." },
      };
    }

    const lockAcquired = await deps.store.acquireEmailDeliveryLock(session.id);
    if (!lockAcquired) {
      await deps.store.markStripeEventProcessed(event.id, event.type);
      return {
        httpStatus: 200,
        body: { received: true, emailSkipped: "already_sent_or_in_flight" },
      };
    }

    try {
      const expiresAt =
        order.expiresAt ??
        (order.paidAt ?? now) + getDownloadTokenTtlDays() * 86_400;
      const downloads = includedEbooks.map((ebook) => {
        const token = createDownloadToken({
          sessionId: session.id,
          ebookSlug: ebook.slug,
          expiresAt,
        });
        return {
          title: ebook.title,
          fileName: ebook.pdfFileName,
          downloadUrl: buildDownloadUrl(deps.origin, ebook.slug, token),
        };
      });

      const emailResult = await sendEmail({
        to: customerEmail,
        customerName: session.customer_details?.name,
        product,
        amountTotalCents: order.amountTotalCents,
        sessionId: session.id,
        isTestMode: !session.livemode,
        origin: deps.origin,
        expiresAt,
        consent: order.consent,
        downloads,
      });

      await deps.store.recordEmailSent({
        sessionId: session.id,
        provider: emailResult.provider,
        messageId: emailResult.messageId,
      });
      await deps.store.markStripeEventProcessed(event.id, event.type);

      return {
        httpStatus: 200,
        body: { received: true, emailSent: true, provider: emailResult.provider },
      };
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Erreur d’envoi e-mail inconnue";
      console.error(
        `[webhook/stripe] Échec livraison e-mail pour ${session.id} :`,
        errorMessage
      );
      await deps.store.recordEmailFailed({
        sessionId: session.id,
        errorMessage,
      });
      return {
        httpStatus: 500,
        body: {
          error:
            "Échec d’envoi de l’e-mail de livraison (retry Stripe requis).",
        },
      };
    }
  }

  if (event.type === "charge.refunded") {
    const charge = event.data.object as Stripe.Charge;
    assertStripeObjectMatchesMode(charge);

    const isFullRefund =
      charge.refunded === true ||
      (typeof charge.amount === "number" &&
        typeof charge.amount_refunded === "number" &&
        charge.amount > 0 &&
        charge.amount_refunded >= charge.amount);

    const paymentIntentId = extractPaymentIntentId(charge.payment_intent);
    if (isFullRefund && paymentIntentId) {
      const order = await deps.store.getOrderByPaymentIntent(paymentIntentId);
      if (order) {
        await deps.store.revokeOrder({
          sessionId: order.sessionId,
          status: "refunded",
          reason: `Remboursement Stripe (${charge.id})`,
          revokedAt: now,
        });
      }
    }

    await deps.store.markStripeEventProcessed(event.id, event.type);
    return {
      httpStatus: 200,
      body: { received: true, handled: "charge.refunded" },
    };
  }

  if (event.type === "charge.dispute.created") {
    const dispute = event.data.object as Stripe.Dispute;
    assertStripeObjectMatchesMode(dispute);

    const paymentIntentId = extractPaymentIntentId(dispute.payment_intent);
    if (paymentIntentId) {
      const order = await deps.store.getOrderByPaymentIntent(paymentIntentId);
      if (order) {
        await deps.store.revokeOrder({
          sessionId: order.sessionId,
          status: "disputed",
          reason: `Contestation bancaire Stripe (${dispute.id})`,
          revokedAt: now,
        });
      }
    }

    await deps.store.markStripeEventProcessed(event.id, event.type);
    return {
      httpStatus: 200,
      body: { received: true, handled: "charge.dispute.created" },
    };
  }

  await deps.store.markStripeEventProcessed(event.id, event.type);
  return { httpStatus: 200, body: { received: true } };
}

export type MerciOrderView =
  | {
      status: "paid";
      sessionId: string;
      isTestMode: boolean;
      maskedEmail: string;
      amountCents: number;
      expiresAt: number;
      product: ShopProduct;
      downloads: Array<{
        ebook: PaidEbook;
        downloadUrl: string;
      }>;
    }
  | { status: "revoked"; sessionId: string; reason: "refunded" | "disputed" }
  | { status: "expired"; sessionId: string; expiresAt: number }
  | { status: "pending"; sessionId: string }
  | { status: "unauthorized" }
  | { status: "missing" }
  | { status: "error"; message: string };

const SESSION_ID_PATTERN = /^cs_(test|live)_[a-zA-Z0-9]+$/;

export async function resolveMerciOrderView(params: {
  sessionId?: string;
  receiptCookieValue?: string;
  store: OrderStore;
  origin: string;
  retrieveStripeSession?: (sessionId: string) => Promise<Stripe.Checkout.Session>;
  nowUnixSec?: number;
}): Promise<MerciOrderView> {
  const { sessionId, receiptCookieValue, store, origin } = params;
  const now = params.nowUnixSec ?? Math.floor(Date.now() / 1000);

  if (!sessionId || !SESSION_ID_PATTERN.test(sessionId)) {
    return { status: "missing" };
  }

  const keyMode = getStripeKeyMode();
  if (keyMode === "test" && sessionId.startsWith("cs_live_")) {
    return {
      status: "error",
      message: "Session Stripe LIVE refusée en mode TEST.",
    };
  }
  if (keyMode === "live" && sessionId.startsWith("cs_test_")) {
    return {
      status: "error",
      message: "Session Stripe TEST refusée en mode LIVE.",
    };
  }
  if (keyMode === "live_not_allowed") {
    return {
      status: "error",
      message:
        "Clé Stripe LIVE détectée sans STRIPE_ALLOW_LIVE=true dans la configuration.",
    };
  }

  let order = await store.getOrder(sessionId);

  if (!order) {
    return { status: "unauthorized" };
  }

  // Exige impérativement le cookie HttpOnly posé lors de l’initiation du paiement.
  if (!verifyReceiptSecret(receiptCookieValue, order.receiptTokenHash)) {
    return { status: "unauthorized" };
  }

  // Si la commande est encore "pending" (webhook pas encore arrivé), on synchronise
  // son statut auprès de Stripe tout en conservant le contrôle du cookie.
  if (order.status === "pending" && params.retrieveStripeSession) {
    try {
      const session = await params.retrieveStripeSession(sessionId);
      assertStripeObjectMatchesMode(session);

      if (session.payment_status === "paid") {
        const product = getShopProductBySlug(order.productSlug);
        if (product) {
          const customerEmail =
            session.customer_details?.email || session.customer_email || null;
          order = await store.markOrderPaid({
            sessionId: order.sessionId,
            paymentIntentId: extractPaymentIntentId(session.payment_intent),
            productSlug: product.slug,
            productTitle: product.title,
            includedEbooks: order.includedEbooks,
            amountTotalCents: session.amount_total ?? order.amountTotalCents,
            currency: session.currency ?? order.currency,
            customerEmail,
            maskedCustomerEmail: customerEmail ? maskEmail(customerEmail) : null,
            receiptTokenHash: order.receiptTokenHash,
            paidAt: session.created ?? now,
            ttlDays: getDownloadTokenTtlDays(),
            consent: order.consent,
          });
        }
      }
    } catch (error) {
      if (error instanceof StripeModeMismatchError) {
        return { status: "error", message: error.message };
      }
      console.error("[boutique/merci] Synchronisation Stripe échouée :", error);
    }
  }

  if (order.status === "refunded" || order.status === "disputed") {
    return {
      status: "revoked",
      sessionId: order.sessionId,
      reason: order.status,
    };
  }

  if (order.status !== "paid" || !order.expiresAt) {
    return { status: "pending", sessionId: order.sessionId };
  }

  if (order.expiresAt < now) {
    return {
      status: "expired",
      sessionId: order.sessionId,
      expiresAt: order.expiresAt,
    };
  }

  const product = getShopProductBySlug(order.productSlug);
  if (!product) {
    return {
      status: "error",
      message: "Produit associé à cette commande introuvable.",
    };
  }

  const includedEbooks = getIncludedEbooks(product);
  const downloads = includedEbooks.map((ebook) => {
    const token = createDownloadToken({
      sessionId: order.sessionId,
      ebookSlug: ebook.slug,
      expiresAt: order.expiresAt!,
    });
    return {
      ebook,
      downloadUrl: buildDownloadUrl(origin, ebook.slug, token),
    };
  });

  return {
    status: "paid",
    sessionId: order.sessionId,
    isTestMode: order.sessionId.startsWith("cs_test_"),
    maskedEmail: order.maskedCustomerEmail ?? "votre adresse e-mail",
    amountCents: order.amountTotalCents,
    expiresAt: order.expiresAt,
    product,
    downloads,
  };
}
