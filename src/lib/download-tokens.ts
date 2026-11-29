import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { getPaidEbookBySlug, type EbookSlug } from "@/content/ebooks";
import { getDownloadTokenTtlDays } from "@/lib/shop-config";

export type DownloadTokenPayload = {
  /** Stripe Checkout Session ID */
  sid: string;
  /** Ebook slug autorisé */
  ebook: EbookSlug;
  /** Horodatage Unix d’expiration (en secondes) */
  exp: number;
  /** Empreinte tronquée de l’e-mail acheteur (audit sans PII dans l’URL) */
  eh?: string;
};

export type VerifyDownloadTokenResult =
  | { valid: true; payload: DownloadTokenPayload }
  | {
      valid: false;
      reason:
        | "secret_missing"
        | "malformed"
        | "invalid_signature"
        | "expired"
        | "slug_mismatch"
        | "unknown_ebook";
    };

function getTokenSecret(): string | null {
  const secret = process.env.DOWNLOAD_TOKEN_SECRET?.trim();
  if (!secret || secret.length < 16) {
    return null;
  }
  return secret;
}

function signPayload(encodedPayload: string, secret: string): string {
  return createHmac("sha256", secret)
    .update(encodedPayload)
    .digest("base64url");
}

function hashEmail(email: string): string {
  return createHash("sha256")
    .update(email.trim().toLowerCase())
    .digest("hex")
    .slice(0, 16);
}

export function createDownloadToken(params: {
  sessionId: string;
  ebookSlug: EbookSlug;
  customerEmail?: string | null;
  ttlDays?: number;
}): string {
  const secret = getTokenSecret();
  if (!secret) {
    throw new Error(
      "Variable d’environnement DOWNLOAD_TOKEN_SECRET manquante ou trop courte (minimum 16 caractères, 32+ recommandés)."
    );
  }

  const ttlDays = params.ttlDays ?? getDownloadTokenTtlDays();
  const payload: DownloadTokenPayload = {
    sid: params.sessionId,
    ebook: params.ebookSlug,
    exp: Math.floor(Date.now() / 1000) + ttlDays * 86_400,
    ...(params.customerEmail ? { eh: hashEmail(params.customerEmail) } : {}),
  };

  const encodedPayload = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url"
  );
  const signature = signPayload(encodedPayload, secret);
  return `${encodedPayload}.${signature}`;
}

export function verifyDownloadToken(
  token: string,
  expectedEbookSlug: string
): VerifyDownloadTokenResult {
  const secret = getTokenSecret();
  if (!secret) {
    return { valid: false, reason: "secret_missing" };
  }

  const parts = token.split(".");
  if (parts.length !== 2 || !parts[0] || !parts[1]) {
    return { valid: false, reason: "malformed" };
  }

  const [encodedPayload, providedSignature] = parts;
  const expectedSignature = signPayload(encodedPayload, secret);

  const providedBuf = Buffer.from(providedSignature, "utf8");
  const expectedBuf = Buffer.from(expectedSignature, "utf8");
  if (
    providedBuf.length !== expectedBuf.length ||
    !timingSafeEqual(providedBuf, expectedBuf)
  ) {
    return { valid: false, reason: "invalid_signature" };
  }

  let payload: DownloadTokenPayload;
  try {
    payload = JSON.parse(
      Buffer.from(encodedPayload, "base64url").toString("utf8")
    ) as DownloadTokenPayload;
  } catch {
    return { valid: false, reason: "malformed" };
  }

  if (
    !payload ||
    typeof payload.sid !== "string" ||
    typeof payload.ebook !== "string" ||
    typeof payload.exp !== "number"
  ) {
    return { valid: false, reason: "malformed" };
  }

  if (!getPaidEbookBySlug(payload.ebook)) {
    return { valid: false, reason: "unknown_ebook" };
  }

  if (payload.ebook !== expectedEbookSlug) {
    return { valid: false, reason: "slug_mismatch" };
  }

  if (payload.exp < Math.floor(Date.now() / 1000)) {
    return { valid: false, reason: "expired" };
  }

  return { valid: true, payload };
}

export function buildDownloadUrl(
  origin: string,
  ebookSlug: EbookSlug,
  token: string
): string {
  const cleanOrigin = origin.replace(/\/+$/, "");
  return `${cleanOrigin}/api/download/${ebookSlug}?token=${encodeURIComponent(token)}`;
}
