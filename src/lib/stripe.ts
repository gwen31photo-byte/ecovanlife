import Stripe from "stripe";
import { getStripeKeyMode, STRIPE_LIVE_DISABLED } from "@/lib/shop-config";

let cachedStripe: Stripe | null = null;
let cachedSecretKey: string | null = null;

export class StripeLiveForbiddenError extends Error {
  constructor(
    message = "Mode Stripe LIVE explicitement interdit pendant la phase de développement et de test (immatriculation SIREN/SIRET requise avant activation)."
  ) {
    super(message);
    this.name = "StripeLiveForbiddenError";
  }
}

export function getStripeClient(): Stripe {
  const mode = getStripeKeyMode();
  if (mode === "live_forbidden" && STRIPE_LIVE_DISABLED) {
    throw new StripeLiveForbiddenError();
  }
  if (mode !== "test") {
    throw new Error(
      "Variable STRIPE_SECRET_KEY manquante ou invalide : seule une clé Stripe TEST (sk_test_...) est autorisée dans cette version."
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

export function assertStripeTestObject(obj: {
  livemode?: boolean | null;
  id?: string | null;
}): void {
  if (!STRIPE_LIVE_DISABLED) return;

  if (obj.livemode === true || obj.id?.startsWith("cs_live_")) {
    throw new StripeLiveForbiddenError(
      "Objet ou événement Stripe LIVE rejeté : seul le mode TEST est autorisé dans cette version."
    );
  }
}
