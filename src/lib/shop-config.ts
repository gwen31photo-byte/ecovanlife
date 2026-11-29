const DEFAULT_TOKEN_TTL_DAYS = 30;
const DEFAULT_SUPPORT_EMAIL = "contact@ecovanlife.fr";

export const RECEIPT_COOKIE_NAME = "ecovanlife_order_receipt";

export type StripeKeyMode =
  | "test"
  | "live"
  | "live_not_allowed"
  | "invalid"
  | "unconfigured";

const PLACEHOLDER_PATTERNS = [
  "replace_me",
  "replace_with",
  "changeme",
  "your_",
  "example",
  "xxx",
];

export function isPlaceholderSecret(value: string): boolean {
  const normalized = value.trim().toLowerCase();
  if (!normalized) return true;
  return PLACEHOLDER_PATTERNS.some((pattern) => normalized.includes(pattern));
}

export function isStripeCheckoutEnabled(): boolean {
  return process.env.STRIPE_CHECKOUT_ENABLED?.trim().toLowerCase() === "true";
}

/**
 * Sécurité contre l’activation accidentelle d’une clé LIVE en dev :
 * il faut explicitement STRIPE_ALLOW_LIVE=true en plus d’une clé sk_live_...
 */
export function isStripeLiveAllowed(): boolean {
  return process.env.STRIPE_ALLOW_LIVE?.trim().toLowerCase() === "true";
}

export function getStripeKeyMode(): StripeKeyMode {
  const key = process.env.STRIPE_SECRET_KEY?.trim() ?? "";
  if (!key || isPlaceholderSecret(key)) {
    return "unconfigured";
  }
  if (key.startsWith("sk_live_") || key.startsWith("rk_live_")) {
    return isStripeLiveAllowed() ? "live" : "live_not_allowed";
  }
  if (key.startsWith("sk_test_") || key.startsWith("rk_test_")) {
    return "test";
  }
  return "invalid";
}

export function isStripeTestMode(): boolean {
  return getStripeKeyMode() === "test";
}

export function getDownloadTokenTtlDays(): number {
  const raw = Number(
    process.env.DOWNLOAD_TOKEN_TTL_DAYS ?? DEFAULT_TOKEN_TTL_DAYS
  );
  if (!Number.isFinite(raw) || raw < 1 || raw > 365) {
    return DEFAULT_TOKEN_TTL_DAYS;
  }
  return Math.floor(raw);
}

export function getSupportEmail(): string {
  return process.env.SHOP_SUPPORT_EMAIL?.trim() || DEFAULT_SUPPORT_EMAIL;
}

export type LegalVendorInfo = {
  vendorName: string;
  siret: string | null;
  address: string | null;
  vatMention: string | null;
  mediator: string | null;
};

/**
 * Permet de renseigner les informations légales (SIRET, adresse, médiateur)
 * par variables d’environnement dès leur réception, sans jamais rien inventer.
 */
export function getLegalVendorInfo(): LegalVendorInfo {
  const clean = (value?: string) => {
    const trimmed = value?.trim();
    return trimmed && !isPlaceholderSecret(trimmed) ? trimmed : null;
  };
  return {
    vendorName: clean(process.env.SHOP_VENDOR_NAME) ?? "EcoVanLife",
    siret: clean(process.env.SHOP_SIRET),
    address: clean(process.env.SHOP_VENDOR_ADDRESS),
    vatMention: clean(process.env.SHOP_VAT_MENTION),
    mediator: clean(process.env.SHOP_MEDIATOR),
  };
}

export type BaseUrlValidationResult =
  | { ok: true; origin: string; isHttps: boolean }
  | { ok: false; reason: string };

/**
 * Valide l’URL de base configurée explicitement côté serveur (SHOP_BASE_URL).
 * Ne lit jamais les en-têtes HTTP entrants (x-forwarded-host, host) afin
 * d’empêcher toute injection d’hôte dans les liens Stripe ou e-mails.
 */
export function getValidatedShopBaseUrl(): BaseUrlValidationResult {
  const raw = process.env.SHOP_BASE_URL?.trim();
  if (!raw) {
    return {
      ok: false,
      reason: "Variable d’environnement SHOP_BASE_URL manquante.",
    };
  }

  let parsed: URL;
  try {
    parsed = new URL(raw);
  } catch {
    return {
      ok: false,
      reason: "SHOP_BASE_URL n’est pas une URL valide.",
    };
  }

  if (parsed.username || parsed.password) {
    return {
      ok: false,
      reason: "SHOP_BASE_URL ne doit pas contenir d’identifiants.",
    };
  }

  const isHttps = parsed.protocol === "https:";
  const isLocalHttp =
    parsed.protocol === "http:" &&
    (parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1");

  if (!isHttps) {
    if (isLocalHttp && process.env.NODE_ENV !== "production") {
      return { ok: true, origin: parsed.origin, isHttps: false };
    }
    if (isLocalHttp && process.env.SHOP_ALLOW_LOCALHOST_HTTP === "true") {
      return { ok: true, origin: parsed.origin, isHttps: false };
    }
    return {
      ok: false,
      reason:
        "SHOP_BASE_URL doit utiliser HTTPS (http://localhost est réservé au développement local).",
    };
  }

  return { ok: true, origin: parsed.origin, isHttps: true };
}

/**
 * Masque une adresse e-mail avant affichage dans l’interface (ex. b***@e***.fr).
 */
export function maskEmail(email: string | null | undefined): string {
  if (!email) return "votre adresse e-mail";
  const trimmed = email.trim();
  const atIndex = trimmed.indexOf("@");
  if (atIndex <= 0 || atIndex === trimmed.length - 1) {
    return "votre adresse e-mail";
  }

  const local = trimmed.slice(0, atIndex);
  const domain = trimmed.slice(atIndex + 1);
  const maskedLocal = `${local[0]}***`;

  const lastDot = domain.lastIndexOf(".");
  if (lastDot <= 0 || lastDot === domain.length - 1) {
    return `${maskedLocal}@${domain[0]}***`;
  }

  const domainName = domain.slice(0, lastDot);
  const tld = domain.slice(lastDot);
  return `${maskedLocal}@${domainName[0]}***${tld}`;
}
