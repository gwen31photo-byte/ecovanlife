import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { getIncludedEbooks, getShopProductBySlug } from "@/content/ebooks";
import { buildDownloadUrl, createDownloadToken } from "@/lib/download-tokens";
import { sendOrderConfirmationEmail } from "@/lib/mailer";
import { getAppOrigin } from "@/lib/shop-config";
import { getStripeClient } from "@/lib/stripe";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_REMEMBERED_SESSIONS = 500;
const processedSessions = new Set<string>();

function markSessionProcessed(sessionId: string) {
  if (processedSessions.size >= MAX_REMEMBERED_SESSIONS) {
    const oldest = processedSessions.values().next().value;
    if (oldest) processedSessions.delete(oldest);
  }
  processedSessions.add(sessionId);
}

async function handlePaidCheckoutSession(
  session: Stripe.Checkout.Session,
  origin: string
) {
  if (session.payment_status !== "paid") {
    return;
  }

  if (processedSessions.has(session.id)) {
    console.info(`[webhook/stripe] Session déjà traitée : ${session.id}`);
    return;
  }

  const productSlug = session.metadata?.productSlug;
  if (!productSlug) {
    console.warn(
      `[webhook/stripe] Session ${session.id} sans metadata.productSlug — ignorée.`
    );
    return;
  }

  const product = getShopProductBySlug(productSlug);
  if (!product) {
    console.error(
      `[webhook/stripe] Produit inconnu "${productSlug}" pour la session ${session.id}.`
    );
    return;
  }

  const customerEmail =
    session.customer_details?.email || session.customer_email;
  if (!customerEmail) {
    console.warn(
      `[webhook/stripe] Aucun e-mail client sur la session ${session.id}.`
    );
    return;
  }

  const includedEbooks = getIncludedEbooks(product);
  const downloads = includedEbooks.map((ebook) => {
    const token = createDownloadToken({
      sessionId: session.id,
      ebookSlug: ebook.slug,
      customerEmail,
    });
    return {
      title: ebook.title,
      fileName: ebook.pdfFileName,
      downloadUrl: buildDownloadUrl(origin, ebook.slug, token),
    };
  });

  const emailResult = await sendOrderConfirmationEmail({
    to: customerEmail,
    customerName: session.customer_details?.name,
    product,
    amountTotalCents: session.amount_total ?? product.priceCents,
    sessionId: session.id,
    isTestMode: !session.livemode,
    origin,
    downloads,
  });

  markSessionProcessed(session.id);

  if (emailResult.sent) {
    console.info(
      `[webhook/stripe] E-mail de livraison envoyé via ${emailResult.provider} pour ${session.id} (${product.slug}).`
    );
  } else {
    console.warn(
      `[webhook/stripe] Commande ${session.id} validée mais e-mail non envoyé : ${emailResult.reason}`
    );
  }
}

export async function POST(request: Request) {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET?.trim();
  if (!webhookSecret) {
    console.error("[webhook/stripe] STRIPE_WEBHOOK_SECRET non configuré.");
    return NextResponse.json(
      { error: "Webhook Stripe non configuré." },
      { status: 503 }
    );
  }

  const signature = request.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json(
      { error: "En-tête stripe-signature absent." },
      { status: 400 }
    );
  }

  const rawBody = await request.text();
  let event: Stripe.Event;

  try {
    const stripe = getStripeClient();
    event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
  } catch (error) {
    console.error("[webhook/stripe] Signature invalide :", error);
    return NextResponse.json(
      { error: "Signature Stripe invalide." },
      { status: 400 }
    );
  }

  try {
    if (
      event.type === "checkout.session.completed" ||
      event.type === "checkout.session.async_payment_succeeded"
    ) {
      const session = event.data.object as Stripe.Checkout.Session;
      const origin = getAppOrigin(request);
      await handlePaidCheckoutSession(session, origin);
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("[webhook/stripe] Erreur traitement événement :", error);
    return NextResponse.json(
      { error: "Erreur lors du traitement de la commande." },
      { status: 500 }
    );
  }
}
