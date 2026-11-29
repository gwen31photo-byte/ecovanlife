import { NextResponse } from "next/server";
import { getIncludedEbooks, getShopProductBySlug } from "@/content/ebooks";
import {
  getAppOrigin,
  getStripeKeyMode,
  isStripeCheckoutEnabled,
} from "@/lib/shop-config";
import { getStripeClient } from "@/lib/stripe";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type CheckoutRequestBody = {
  slug?: unknown;
};

export async function POST(request: Request) {
  if (!isStripeCheckoutEnabled()) {
    return NextResponse.json(
      {
        error:
          "Le paiement direct sur EcoVanLife n’est pas encore activé. Utilisez le lien Economade.",
      },
      { status: 403 }
    );
  }

  if (getStripeKeyMode() === "unconfigured") {
    console.error("[checkout] STRIPE_CHECKOUT_ENABLED=true mais STRIPE_SECRET_KEY absente.");
    return NextResponse.json(
      {
        error:
          "Le module de paiement Stripe n’est pas encore configuré sur ce serveur.",
      },
      { status: 503 }
    );
  }

  let body: CheckoutRequestBody;
  try {
    body = (await request.json()) as CheckoutRequestBody;
  } catch {
    return NextResponse.json(
      { error: "Requête invalide." },
      { status: 400 }
    );
  }

  const slug = typeof body.slug === "string" ? body.slug.trim() : "";
  const product = getShopProductBySlug(slug);
  if (!product) {
    return NextResponse.json(
      { error: "Produit introuvable dans le catalogue EcoVanLife." },
      { status: 400 }
    );
  }

  const origin = getAppOrigin(request);
  const includedEbooks = getIncludedEbooks(product);
  const productImages =
    origin.startsWith("https://") && !origin.includes("localhost")
      ? [`${origin}${product.image}`]
      : undefined;

  try {
    const stripe = getStripeClient();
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
      },
      custom_text: {
        submit: {
          message:
            "Téléchargement PDF immédiat après paiement. En commandant, vous acceptez les CGV d’EcoVanLife et renoncez au droit de rétractation pour contenu numérique fourni immédiatement (art. L221-28 du Code de la consommation).",
        },
      },
      success_url: `${origin}/boutique/merci?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/boutique/${product.slug}?checkout=annule`,
    });

    if (!session.url) {
      throw new Error("Stripe n’a pas renvoyé d’URL de session Checkout.");
    }

    return NextResponse.json({
      url: session.url,
      testMode: !session.livemode,
    });
  } catch (error) {
    console.error("[checkout] Erreur création session Stripe :", error);
    return NextResponse.json(
      {
        error:
          "Impossible d’initialiser le paiement Stripe pour le moment. Merci de réessayer dans un instant.",
      },
      { status: 500 }
    );
  }
}
