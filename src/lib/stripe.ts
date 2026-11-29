import Stripe from "stripe";
import { getStripeKeyMode } from "@/lib/shop-config";

let cachedStripe: Stripe | null = null;
let cachedSecretKey: string | null = null;

export class StripeModeMismatchError extends Error {
  constructor(
    message = "Clé ou événement Stripe incompatible avec le mode configuré (définissez STRIPE_ALLOW_LIVE=true pour autoriser le mode LIVE)."
  ) {
    super(message);
    this.name = "StripeModeMismatchError";
  }
}

export function getStripeClient(): Stripe {
  const mode = getStripeKeyMode();
  if (mode === "live_not_allowed") {
    throw new StripeModeMismatchError(
      "Clé Stripe LIVE détectée sans STRIPE_ALLOW_LIVE=true. Ajoutez STRIPE_ALLOW_LIVE=true pour activer les paiements réels."
    );
  }
  if (mode !== "test" && mode !== "live") {
    throw new Error(
      "Variable STRIPE_SECRET_KEY manquante ou invalide (clé sk_test_... ou sk_live_... attendue)."
    );
  }

  const secretKey = process.env.STRIPE_SECRET_KEY!.trim();
  if (!cachedStripe || cachedSecretKey !== secretKey) {
    cachedStripe = new Stripe(secretKey, {
      typescript: true,
    });
    cachedSecretKey = secretKey;
  }

  return cachedStripe;
}

/**
 * Vérifie que l’objet Stripe (session, événement webhook, charge) correspond
 * bien au mode actif (TEST vs LIVE) pour éviter tout mélange d’environnements.
 */
export function assertStripeObjectMatchesMode(obj: {
  livemode?: boolean | null;
  id?: string | null;
}): void {
  const mode = getStripeKeyMode();

  if (mode === "live_not_allowed") {
    throw new StripeModeMismatchError(
      "Mode Stripe LIVE non autorisé sans STRIPE_ALLOW_LIVE=true."
    );
  }

  if (mode === "test") {
    if (obj.livemode === true || obj.id?.startsWith("cs_live_")) {
      throw new StripeModeMismatchError(
        "Objet ou événement Stripe LIVE rejeté : la boutique est configurée en mode TEST."
      );
    }
    return;
  }

  if (mode === "live") {
    if (obj.livemode === false || obj.id?.startsWith("cs_test_")) {
      throw new StripeModeMismatchError(
        "Objet ou événement Stripe TEST rejeté : la boutique est configurée en mode LIVE."
      );
    }
    return;
  }

  throw new StripeModeMismatchError("Stripe n’est pas configuré.");
}
