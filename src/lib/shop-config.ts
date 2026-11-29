import { siteUrl } from "@/content/site";

const DEFAULT_TOKEN_TTL_DAYS = 30;
const DEFAULT_SUPPORT_EMAIL = "contact@ecovanlife.fr";

export type StripeKeyMode = "test" | "live" | "unconfigured";

export function isStripeCheckoutEnabled(): boolean {
  return process.env.STRIPE_CHECKOUT_ENABLED?.trim().toLowerCase() === "true";
}

export function getStripeKeyMode(): StripeKeyMode {
  const key = process.env.STRIPE_SECRET_KEY?.trim() ?? "";
  if (key.startsWith("sk_test_") || key.startsWith("rk_test_")) {
    return "test";
  }
  if (key.startsWith("sk_live_") || key.startsWith("rk_live_")) {
    return "live";
  }
  return "unconfigured";
}

export function isStripeTestMode(): boolean {
  return getStripeKeyMode() === "test";
}

export function getDownloadTokenTtlDays(): number {
  const raw = Number(process.env.DOWNLOAD_TOKEN_TTL_DAYS ?? DEFAULT_TOKEN_TTL_DAYS);
  if (!Number.isFinite(raw) || raw < 1 || raw > 365) {
    return DEFAULT_TOKEN_TTL_DAYS;
  }
  return Math.floor(raw);
}

export function getSupportEmail(): string {
  return process.env.SHOP_SUPPORT_EMAIL?.trim() || DEFAULT_SUPPORT_EMAIL;
}

/**
 * Résout l’origine publique utilisée pour les retours Stripe Checkout
 * et les liens de téléchargement dans les e-mails.
 */
export function getAppOrigin(request?: Request): string {
  const configured =
    process.env.SHOP_BASE_URL?.trim() ||
    process.env.NEXT_PUBLIC_SITE_URL?.trim();

  if (configured) {
    return configured.replace(/\/+$/, "");
  }

  if (request) {
    const forwardedHost = request.headers.get("x-forwarded-host");
    const forwardedProto = request.headers.get("x-forwarded-proto") || "https";
    if (forwardedHost) {
      return `${forwardedProto}://${forwardedHost}`.replace(/\/+$/, "");
    }
    try {
      const url = new URL(request.url);
      return url.origin;
    } catch {
      // Fall back to canonical siteUrl below.
    }
  }

  return siteUrl.replace(/\/+$/, "");
}
