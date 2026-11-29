import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import {
  access,
  mkdir,
  open,
  readFile,
  realpath,
  rename,
  unlink,
  writeFile,
} from "node:fs/promises";
import { constants as fsConstants } from "node:fs";
import path from "node:path";
import type { EbookSlug, ShopProductSlug } from "@/content/ebooks";

export type OrderStatus = "pending" | "paid" | "refunded" | "disputed";
export type EmailDeliveryStatus = "pending" | "sending" | "sent" | "failed";

export type OrderConsentProof = {
  accepted: true;
  version: string;
  text: string;
  acceptedAt: string;
};

export type StoredOrder = {
  version: 1;
  sessionId: string;
  paymentIntentId: string | null;
  productSlug: ShopProductSlug;
  productTitle: string;
  includedEbooks: EbookSlug[];
  amountTotalCents: number;
  currency: string;
  customerEmailHash: string | null;
  maskedCustomerEmail: string | null;
  receiptTokenHash: string;
  status: OrderStatus;
  createdAt: number;
  paidAt: number | null;
  /** Horodatage Unix (secondes) fixé définitivement à partir de paidAt. */
  expiresAt: number | null;
  revokedAt: number | null;
  revocationReason: string | null;
  consent: OrderConsentProof;
  emailStatus: EmailDeliveryStatus;
  emailSentAt: number | null;
  emailMessageId: string | null;
  emailProvider: "smtp" | "resend" | null;
  emailAttempts: number;
  emailLastError: string | null;
  updatedAt: number;
};

export type DataDirResolution =
  | { ok: true; dir: string }
  | {
      ok: false;
      code: "data_dir_not_configured" | "unsafe_data_dir" | "data_dir_unwritable";
      message: string;
    };

const SAFE_ID_PATTERN = /^[a-zA-Z0-9_-]{4,128}$/;

function assertSafeId(id: string, label: string): string {
  if (!SAFE_ID_PATTERN.test(id)) {
    throw new Error(`Identifiant ${label} invalide.`);
  }
  return id;
}

function isInsideOrEqual(parentDir: string, candidateDir: string): boolean {
  const rel = path.relative(parentDir, candidateDir);
  return rel === "" || (!rel.startsWith("..") && !path.isAbsolute(rel));
}

export function generateReceiptSecret(): string {
  return randomBytes(32).toString("base64url");
}

export function hashReceiptSecret(secret: string): string {
  return createHash("sha256").update(secret, "utf8").digest("hex");
}

export function verifyReceiptSecret(
  providedSecret: string | undefined | null,
  expectedHash: string | undefined | null
): boolean {
  if (!providedSecret || !expectedHash) return false;
  const computed = hashReceiptSecret(providedSecret);
  const a = Buffer.from(computed, "utf8");
  const b = Buffer.from(expectedHash, "utf8");
  return a.length === b.length && timingSafeEqual(a, b);
}

export function hashCustomerEmail(email: string): string {
  return createHash("sha256")
    .update(email.trim().toLowerCase(), "utf8")
    .digest("hex");
}

/**
 * Valide que SHOP_DATA_DIR existe (ou peut être créé), est accessible en
 * lecture/écriture, et ne se situe ni dans public/ ni dans le dépôt applicatif.
 */
export async function resolveSafeDataDir(
  overrideDir?: string
): Promise<DataDirResolution> {
  const rawDir = (overrideDir ?? process.env.SHOP_DATA_DIR)?.trim();
  if (!rawDir) {
    return {
      ok: false,
      code: "data_dir_not_configured",
      message:
        "SHOP_DATA_DIR n’est pas configuré. Les commandes doivent être stockées dans un dossier privé persistant hors Git et hors public/.",
    };
  }

  const resolvedRaw = path.resolve(rawDir);
  const repoRoot = await realpath(/*turbopackIgnore: true*/ process.cwd());
  const publicDir = path.resolve(repoRoot, "public");

  if (
    isInsideOrEqual(publicDir, resolvedRaw) ||
    isInsideOrEqual(repoRoot, resolvedRaw)
  ) {
    return {
      ok: false,
      code: "unsafe_data_dir",
      message:
        "Configuration refusée : SHOP_DATA_DIR doit se situer en dehors du dépôt applicatif et de public/.",
    };
  }

  try {
    await mkdir(/*turbopackIgnore: true*/ resolvedRaw, {
      recursive: true,
      mode: 0o700,
    });
    const canonicalDir = await realpath(/*turbopackIgnore: true*/ resolvedRaw);

    if (
      isInsideOrEqual(publicDir, canonicalDir) ||
      isInsideOrEqual(repoRoot, canonicalDir)
    ) {
      return {
        ok: false,
        code: "unsafe_data_dir",
        message:
          "Configuration refusée : SHOP_DATA_DIR (après résolution des liens symboliques) pointe dans le dépôt ou public/.",
      };
    }

    await access(
      /*turbopackIgnore: true*/ canonicalDir,
      fsConstants.R_OK | fsConstants.W_OK
    );

    return { ok: true, dir: canonicalDir };
  } catch {
    return {
      ok: false,
      code: "data_dir_unwritable",
      message: "SHOP_DATA_DIR est inaccessible en lecture/écriture.",
    };
  }
}

async function writeJsonAtomic(filePath: string, data: unknown): Promise<void> {
  const dir = path.dirname(filePath);
  await mkdir(/*turbopackIgnore: true*/ dir, { recursive: true, mode: 0o700 });
  const tmpPath = `${filePath}.${process.pid}.${randomBytes(6).toString("hex")}.tmp`;
  const payload = JSON.stringify(data, null, 2);
  await writeFile(/*turbopackIgnore: true*/ tmpPath, payload, {
    encoding: "utf8",
    mode: 0o600,
  });
  await rename(/*turbopackIgnore: true*/ tmpPath, /*turbopackIgnore: true*/ filePath);
}

async function readJsonIfExists<T>(filePath: string): Promise<T | null> {
  try {
    const raw = await readFile(/*turbopackIgnore: true*/ filePath, "utf8");
    return JSON.parse(raw) as T;
  } catch (error) {
    if ((error as NodeJS.ErrnoException)?.code === "ENOENT") {
      return null;
    }
    throw error;
  }
}

export class OrderStore {
  private readonly baseDir: string;
  private readonly ordersDir: string;
  private readonly paymentIntentsDir: string;
  private readonly eventsDir: string;
  private readonly emailLocksDir: string;

  constructor(baseDir: string) {
    this.baseDir = baseDir;
    this.ordersDir = path.join(baseDir, "orders");
    this.paymentIntentsDir = path.join(baseDir, "payment-intents");
    this.eventsDir = path.join(baseDir, "events");
    this.emailLocksDir = path.join(baseDir, "email-locks");
  }

  private orderPath(sessionId: string): string {
    return path.join(this.ordersDir, `${assertSafeId(sessionId, "sessionId")}.json`);
  }

  private paymentIntentPath(paymentIntentId: string): string {
    return path.join(
      this.paymentIntentsDir,
      `${assertSafeId(paymentIntentId, "paymentIntentId")}.json`
    );
  }

  private eventPath(eventId: string): string {
    return path.join(this.eventsDir, `${assertSafeId(eventId, "eventId")}.json`);
  }

  private emailLockPath(sessionId: string): string {
    return path.join(
      this.emailLocksDir,
      `${assertSafeId(sessionId, "sessionId")}.lock`
    );
  }

  async ensureDirs(): Promise<void> {
    await Promise.all([
      mkdir(/*turbopackIgnore: true*/ this.ordersDir, { recursive: true, mode: 0o700 }),
      mkdir(/*turbopackIgnore: true*/ this.paymentIntentsDir, { recursive: true, mode: 0o700 }),
      mkdir(/*turbopackIgnore: true*/ this.eventsDir, { recursive: true, mode: 0o700 }),
      mkdir(/*turbopackIgnore: true*/ this.emailLocksDir, { recursive: true, mode: 0o700 }),
    ]);
  }

  async getOrder(sessionId: string): Promise<StoredOrder | null> {
    if (!SAFE_ID_PATTERN.test(sessionId)) return null;
    return readJsonIfExists<StoredOrder>(this.orderPath(sessionId));
  }

  async saveOrder(order: StoredOrder): Promise<void> {
    await this.ensureDirs();
    order.updatedAt = Math.floor(Date.now() / 1000);
    await writeJsonAtomic(this.orderPath(order.sessionId), order);

    if (order.paymentIntentId) {
      await writeJsonAtomic(this.paymentIntentPath(order.paymentIntentId), {
        sessionId: order.sessionId,
        updatedAt: order.updatedAt,
      });
    }
  }

  async getOrderByPaymentIntent(
    paymentIntentId: string
  ): Promise<StoredOrder | null> {
    if (!SAFE_ID_PATTERN.test(paymentIntentId)) return null;
    const index = await readJsonIfExists<{ sessionId: string }>(
      this.paymentIntentPath(paymentIntentId)
    );
    if (!index?.sessionId) return null;
    return this.getOrder(index.sessionId);
  }

  /**
   * Enregistre la commande comme payée en figeant paidAt et expiresAt une seule fois.
   * Si la commande est déjà payée/remboursée/contestée, préserve les horodatages d’origine.
   */
  async markOrderPaid(params: {
    sessionId: string;
    paymentIntentId: string | null;
    productSlug: ShopProductSlug;
    productTitle: string;
    includedEbooks: EbookSlug[];
    amountTotalCents: number;
    currency: string;
    customerEmail: string | null;
    maskedCustomerEmail: string | null;
    receiptTokenHash: string;
    paidAt: number;
    ttlDays: number;
    consent: OrderConsentProof;
  }): Promise<StoredOrder> {
    const existing = await this.getOrder(params.sessionId);

    if (existing) {
      const paidAt = existing.paidAt ?? params.paidAt;
      const expiresAt = existing.expiresAt ?? paidAt + params.ttlDays * 86_400;
      const status: OrderStatus =
        existing.status === "refunded" || existing.status === "disputed"
          ? existing.status
          : "paid";

      const updated: StoredOrder = {
        ...existing,
        paymentIntentId: existing.paymentIntentId ?? params.paymentIntentId,
        amountTotalCents: params.amountTotalCents,
        currency: params.currency,
        customerEmailHash:
          existing.customerEmailHash ??
          (params.customerEmail ? hashCustomerEmail(params.customerEmail) : null),
        maskedCustomerEmail:
          existing.maskedCustomerEmail ?? params.maskedCustomerEmail,
        status,
        paidAt,
        expiresAt,
      };
      await this.saveOrder(updated);
      return updated;
    }

    const expiresAt = params.paidAt + params.ttlDays * 86_400;
    const created: StoredOrder = {
      version: 1,
      sessionId: params.sessionId,
      paymentIntentId: params.paymentIntentId,
      productSlug: params.productSlug,
      productTitle: params.productTitle,
      includedEbooks: params.includedEbooks,
      amountTotalCents: params.amountTotalCents,
      currency: params.currency,
      customerEmailHash: params.customerEmail
        ? hashCustomerEmail(params.customerEmail)
        : null,
      maskedCustomerEmail: params.maskedCustomerEmail,
      receiptTokenHash: params.receiptTokenHash,
      status: "paid",
      createdAt: params.paidAt,
      paidAt: params.paidAt,
      expiresAt,
      revokedAt: null,
      revocationReason: null,
      consent: params.consent,
      emailStatus: "pending",
      emailSentAt: null,
      emailMessageId: null,
      emailProvider: null,
      emailAttempts: 0,
      emailLastError: null,
      updatedAt: params.paidAt,
    };

    await this.saveOrder(created);
    return created;
  }

  async revokeOrder(params: {
    sessionId: string;
    status: "refunded" | "disputed";
    reason: string;
    revokedAt?: number;
  }): Promise<StoredOrder | null> {
    const existing = await this.getOrder(params.sessionId);
    if (!existing) return null;

    const now = params.revokedAt ?? Math.floor(Date.now() / 1000);
    const updated: StoredOrder = {
      ...existing,
      status: params.status,
      revokedAt: existing.revokedAt ?? now,
      revocationReason: existing.revocationReason ?? params.reason,
    };
    await this.saveOrder(updated);
    return updated;
  }

  /**
   * Acquiert un verrou exclusif POSIX (O_CREAT | O_EXCL) pour l’envoi de l’e-mail
   * afin d’empêcher tout double envoi sur des webhooks Stripe simultanés.
   */
  async acquireEmailDeliveryLock(sessionId: string): Promise<boolean> {
    await this.ensureDirs();
    const order = await this.getOrder(sessionId);
    if (!order || order.emailStatus === "sent") {
      return false;
    }

    const lockFile = this.emailLockPath(sessionId);
    try {
      const handle = await open(/*turbopackIgnore: true*/ lockFile, "wx", 0o600);
      await handle.writeFile(
        JSON.stringify({
          sessionId,
          pid: process.pid,
          lockedAt: Math.floor(Date.now() / 1000),
        }),
        "utf8"
      );
      await handle.close();
      return true;
    } catch (error) {
      if ((error as NodeJS.ErrnoException)?.code === "EEXIST") {
        return false;
      }
      throw error;
    }
  }

  async releaseEmailDeliveryLock(sessionId: string): Promise<void> {
    try {
      await unlink(/*turbopackIgnore: true*/ this.emailLockPath(sessionId));
    } catch (error) {
      if ((error as NodeJS.ErrnoException)?.code !== "ENOENT") {
        throw error;
      }
    }
  }

  async recordEmailSent(params: {
    sessionId: string;
    provider: "smtp" | "resend";
    messageId?: string;
  }): Promise<void> {
    const order = await this.getOrder(params.sessionId);
    if (!order) return;
    const now = Math.floor(Date.now() / 1000);
    order.emailStatus = "sent";
    order.emailSentAt = now;
    order.emailProvider = params.provider;
    order.emailMessageId = params.messageId ?? null;
    order.emailAttempts += 1;
    order.emailLastError = null;
    await this.saveOrder(order);
    await this.releaseEmailDeliveryLock(params.sessionId);
  }

  async recordEmailFailed(params: {
    sessionId: string;
    errorMessage: string;
  }): Promise<void> {
    const order = await this.getOrder(params.sessionId);
    if (!order) return;
    order.emailStatus = "failed";
    order.emailAttempts += 1;
    order.emailLastError = params.errorMessage.slice(0, 500);
    await this.saveOrder(order);
    await this.releaseEmailDeliveryLock(params.sessionId);
  }

  async isStripeEventProcessed(eventId: string): Promise<boolean> {
    if (!SAFE_ID_PATTERN.test(eventId)) return false;
    const record = await readJsonIfExists<{ processedAt: number }>(
      this.eventPath(eventId)
    );
    return Boolean(record);
  }

  async markStripeEventProcessed(
    eventId: string,
    eventType: string
  ): Promise<void> {
    await this.ensureDirs();
    await writeJsonAtomic(this.eventPath(eventId), {
      eventId,
      eventType,
      processedAt: Math.floor(Date.now() / 1000),
    });
  }
}

export async function getOrderStore(overrideDir?: string): Promise<OrderStore> {
  const resolution = await resolveSafeDataDir(overrideDir);
  if (!resolution.ok) {
    throw new Error(resolution.message);
  }
  return new OrderStore(resolution.dir);
}
