import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { getOrderStore } from "@/lib/order-store";
import {
  getValidatedShopBaseUrl,
  isPlaceholderSecret,
} from "@/lib/shop-config";
import { processStripeWebhookEvent } from "@/lib/shop-workflows";
import { getStripeClient, StripeLiveForbiddenError } from "@/lib/stripe";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET?.trim() ?? "";
  if (
    !webhookSecret ||
    !webhookSecret.startsWith("whsec_") ||
    isPlaceholderSecret(webhookSecret)
  ) {
    console.error("[webhook/stripe] STRIPE_WEBHOOK_SECRET non configuré.");
    return NextResponse.json(
      { error: "Webhook Stripe non configuré." },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }

  const baseUrl = getValidatedShopBaseUrl();
  if (!baseUrl.ok) {
    console.error(`[webhook/stripe] ${baseUrl.reason}`);
    return NextResponse.json(
      { error: "Configuration URL serveur invalide." },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }

  const signature = request.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json(
      { error: "En-tête stripe-signature absent." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const rawBody = await request.text();
  let event: Stripe.Event;

  try {
    const stripe = getStripeClient();
    event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
  } catch (error) {
    if (error instanceof StripeLiveForbiddenError) {
      return NextResponse.json(
        { error: error.message },
        { status: 403, headers: { "Cache-Control": "no-store" } }
      );
    }
    console.error("[webhook/stripe] Signature invalide :", error);
    return NextResponse.json(
      { error: "Signature Stripe invalide." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  try {
    const store = await getOrderStore();
    const result = await processStripeWebhookEvent(event, {
      store,
      origin: baseUrl.origin,
    });

    return NextResponse.json(result.body, {
      status: result.httpStatus,
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("[webhook/stripe] Erreur traitement événement :", error);
    return NextResponse.json(
      { error: "Erreur lors du traitement de la commande." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
