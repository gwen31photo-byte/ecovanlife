import Stripe from "stripe";

let cachedStripe: Stripe | null = null;
let cachedSecretKey: string | null = null;

export function getStripeClient(): Stripe {
  const secretKey = process.env.STRIPE_SECRET_KEY?.trim();
  if (!secretKey) {
    throw new Error(
      "Variable d’environnement STRIPE_SECRET_KEY manquante pour initialiser Stripe."
    );
  }

  if (!cachedStripe || cachedSecretKey !== secretKey) {
    cachedStripe = new Stripe(secretKey, {
      typescript: true,
    });
    cachedSecretKey = secretKey;
  }

  return cachedStripe;
}
