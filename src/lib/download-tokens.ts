import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { getPaidEbookBySlug, type EbookSlug } from "@/content/ebooks";
import { isPlaceholderSecret } from "@/lib/shop-config";
import type { OrderStore, StoredOrder } from "@/lib/order-store";

export type DownloadTokenPayload = {
  /** Version du schéma de jeton */
  v: 1;
  /** Identifiant unique du jeton */
  jti: string;
  /** Stripe Checkout Session ID */
  sid: string;
  /** Ebook slug autorisé */
  ebook: EbookSlug;
  /** Horodatage Unix d’expiration fixe (issu de la commande, en secondes) */
  exp: number;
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

export type AuthorizeDownloadResult =
  | { authorized: true; payload: DownloadTokenPayload; order: StoredOrder }
  | {
      authorized: false;
      httpStatus: 403 | 410 | 503;
      reason:
        | "secret_missing"
        | "malformed"
        | "invalid_signature"
        | "expired"
        | "slug_mismatch"
        | "unknown_ebook"
        | "order_not_found"
        | "order_revoked"
        | "order_not_paid"
        | "ebook_not_in_order";
    };

export function validateDownloadTokenSecret(
  rawSecret = process.env.DOWNLOAD_TOKEN_SECRET
): { ok: true; secret: string } | { ok: false; reason: string } {
  const secret = rawSecret?.trim() ?? "";
  if (!secret) {
    return {
      ok: false,
      reason: "Variable d’environnement DOWNLOAD_TOKEN_SECRET manquante.",
    };
  }
  if (secret.length < 32) {
    return {
      ok: false,
      reason:
        "DOWNLOAD_TOKEN_SECRET doit contenir au moins 32 caractères aléatoires.",
    };
  }
  if (isPlaceholderSecret(secret)) {
    return {
      ok: false,
      reason:
        "DOWNLOAD_TOKEN_SECRET contient une valeur d’exemple et doit être remplacé.",
    };
  }
  return { ok: true, secret };
}

function signPayload(encodedPayload: string, secret: string): string {
  return createHmac("sha256", secret)
    .update(encodedPayload)
    .digest("base64url");
}

/**
 * Crée un jeton signé lié à une échéance fixe (expiresAt issu de la commande).
 */
export function createDownloadToken(params: {
  sessionId: string;
  ebookSlug: EbookSlug;
  expiresAt: number;
}): string {
  const secretCheck = validateDownloadTokenSecret();
  if (!secretCheck.ok) {
    throw new Error(secretCheck.reason);
  }
  if (!Number.isFinite(params.expiresAt) || params.expiresAt <= 0) {
    throw new Error("Horodatage expiresAt invalide pour le jeton.");
  }

  const payload: DownloadTokenPayload = {
    v: 1,
    jti: randomBytes(12).toString("base64url"),
    sid: params.sessionId,
    ebook: params.ebookSlug,
    exp: Math.floor(params.expiresAt),
  };

  const encodedPayload = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url"
  );
  const signature = signPayload(encodedPayload, secretCheck.secret);
  return `${encodedPayload}.${signature}`;
}

export function verifyDownloadToken(
  token: string,
  expectedEbookSlug: string,
  nowUnixSec = Math.floor(Date.now() / 1000)
): VerifyDownloadTokenResult {
  const secretCheck = validateDownloadTokenSecret();
  if (!secretCheck.ok) {
    return { valid: false, reason: "secret_missing" };
  }

  const parts = token.split(".");
  if (parts.length !== 2 || !parts[0] || !parts[1]) {
    return { valid: false, reason: "malformed" };
  }

  const [encodedPayload, providedSignature] = parts;
  const expectedSignature = signPayload(encodedPayload, secretCheck.secret);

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
    payload.v !== 1 ||
    typeof payload.jti !== "string" ||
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

  if (payload.exp < nowUnixSec) {
    return { valid: false, reason: "expired" };
  }

  return { valid: true, payload };
}

/**
 * Vérification complète d’un téléchargement :
 * 1) Signature HMAC + slug + expiration du jeton
 * 2) État durable de la commande (payée, non remboursée/contestée, non expirée, ebook inclus)
 */
export async function authorizeDownloadRequest(params: {
  token: string;
  ebookSlug: string;
  store: OrderStore;
  nowUnixSec?: number;
}): Promise<AuthorizeDownloadResult> {
  const now = params.nowUnixSec ?? Math.floor(Date.now() / 1000);
  const tokenResult = verifyDownloadToken(params.token, params.ebookSlug, now);

  if (!tokenResult.valid) {
    if (tokenResult.reason === "secret_missing") {
      return { authorized: false, httpStatus: 503, reason: "secret_missing" };
    }
    if (tokenResult.reason === "expired") {
      return { authorized: false, httpStatus: 410, reason: "expired" };
    }
    return { authorized: false, httpStatus: 403, reason: tokenResult.reason };
  }

  const order = await params.store.getOrder(tokenResult.payload.sid);
  if (!order) {
    return { authorized: false, httpStatus: 403, reason: "order_not_found" };
  }

  if (order.revokedAt !== null || order.status === "refunded" || order.status === "disputed") {
    return { authorized: false, httpStatus: 403, reason: "order_revoked" };
  }

  if (order.status !== "paid" || !order.expiresAt) {
    return { authorized: false, httpStatus: 403, reason: "order_not_paid" };
  }

  if (!order.includedEbooks.includes(tokenResult.payload.ebook)) {
    return { authorized: false, httpStatus: 403, reason: "ebook_not_in_order" };
  }

  if (order.expiresAt < now) {
    return { authorized: false, httpStatus: 410, reason: "expired" };
  }

  return { authorized: true, payload: tokenResult.payload, order };
}

export function buildDownloadUrl(
  origin: string,
  ebookSlug: EbookSlug,
  token: string
): string {
  const cleanOrigin = origin.replace(/\/+$/, "");
  return `${cleanOrigin}/api/download/${ebookSlug}?token=${encodeURIComponent(token)}`;
}
