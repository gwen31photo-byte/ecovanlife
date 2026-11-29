import nodemailer from "nodemailer";
import { formatEuroFromCents, type ShopProduct } from "@/content/ebooks";
import type { OrderConsentProof } from "@/lib/order-store";
import {
  getSupportEmail,
  isPlaceholderSecret,
} from "@/lib/shop-config";

export type OrderDownloadItem = {
  title: string;
  fileName: string;
  downloadUrl: string;
};

export type OrderConfirmationEmailInput = {
  to: string;
  customerName?: string | null;
  product: ShopProduct;
  amountTotalCents: number;
  sessionId: string;
  isTestMode: boolean;
  origin: string;
  expiresAt: number;
  consent: OrderConsentProof;
  downloads: OrderDownloadItem[];
};

export type EmailSendResult = {
  sent: true;
  provider: "smtp" | "resend";
  messageId?: string;
};

export type EmailConfigValidation =
  | {
      ok: true;
      provider: "smtp" | "resend";
      from: string;
      replyTo: string;
    }
  | { ok: false; reason: string };

export type EmailSenderFn = (
  input: OrderConfirmationEmailInput
) => Promise<EmailSendResult>;

let cachedSmtpVerify: { checkedAt: number; ok: boolean; reason?: string } | null =
  null;
const SMTP_VERIFY_CACHE_MS = 60_000;

function isValidEmailAddressLike(value: string): boolean {
  return /[^\s@]+@[^\s@]+\.[^\s@]+/.test(value);
}

export function validateEmailConfig(): EmailConfigValidation {
  const configured = process.env.EMAIL_PROVIDER?.trim().toLowerCase() || "auto";
  const from =
    process.env.EMAIL_FROM?.trim() || `EcoVanLife <${getSupportEmail()}>`;
  const replyTo = process.env.EMAIL_REPLY_TO?.trim() || getSupportEmail();

  if (!isValidEmailAddressLike(from)) {
    return {
      ok: false,
      reason: "Variable EMAIL_FROM invalide.",
    };
  }

  if (configured === "none") {
    return {
      ok: false,
      reason:
        "EMAIL_PROVIDER=none interdit : un service d’envoi d’e-mails opérationnel (SMTP Hostinger ou Resend) est requis avant d’accepter un paiement.",
    };
  }

  const resendKey = process.env.RESEND_API_KEY?.trim() ?? "";
  const smtpHost = process.env.SMTP_HOST?.trim() ?? "";
  const smtpUser = process.env.SMTP_USER?.trim() ?? "";
  const smtpPass = process.env.SMTP_PASS?.trim() ?? "";

  const resendReady =
    Boolean(resendKey) &&
    resendKey.startsWith("re_") &&
    !isPlaceholderSecret(resendKey);

  const smtpReady =
    Boolean(smtpHost) &&
    Boolean(smtpUser) &&
    Boolean(smtpPass) &&
    !isPlaceholderSecret(smtpPass);

  if (configured === "resend") {
    if (!resendReady) {
      return {
        ok: false,
        reason:
          "EMAIL_PROVIDER=resend mais RESEND_API_KEY est absente, invalide ou non remplacée.",
      };
    }
    return { ok: true, provider: "resend", from, replyTo };
  }

  if (configured === "smtp") {
    if (!smtpReady) {
      return {
        ok: false,
        reason:
          "EMAIL_PROVIDER=smtp mais SMTP_HOST, SMTP_USER ou SMTP_PASS est manquant ou invalide.",
      };
    }
    return { ok: true, provider: "smtp", from, replyTo };
  }

  if (configured === "auto") {
    if (resendReady) {
      return { ok: true, provider: "resend", from, replyTo };
    }
    if (smtpReady) {
      return { ok: true, provider: "smtp", from, replyTo };
    }
    return {
      ok: false,
      reason:
        "Aucun service d’envoi d’e-mails configuré (configurez SMTP_* pour Hostinger ou RESEND_API_KEY pour Resend).",
    };
  }

  return {
    ok: false,
    reason: `EMAIL_PROVIDER inconnu : "${configured}". Utilisez "smtp", "resend" ou "auto".`,
  };
}

function createSmtpTransporter() {
  const host = process.env.SMTP_HOST?.trim() || "smtp.hostinger.com";
  const port = Number(process.env.SMTP_PORT ?? 465);
  const secureEnv = process.env.SMTP_SECURE?.trim().toLowerCase();
  const secure = secureEnv !== undefined ? secureEnv === "true" : port === 465;
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.trim();

  if (!user || !pass) {
    throw new Error("SMTP_USER ou SMTP_PASS manquant pour l’envoi SMTP.");
  }

  return nodemailer.createTransport({
    host,
    port,
    secure,
    connectionTimeout: 8_000,
    greetingTimeout: 8_000,
    auth: { user, pass },
  });
}

export function resetEmailVerifyCache(): void {
  cachedSmtpVerify = null;
}

export async function verifyEmailServiceOperational(options?: {
  skipNetworkVerify?: boolean;
}): Promise<{ ok: true; provider: "smtp" | "resend" } | { ok: false; reason: string }> {
  const config = validateEmailConfig();
  if (!config.ok) return config;

  if (config.provider === "resend" || options?.skipNetworkVerify) {
    return { ok: true, provider: config.provider };
  }

  if (
    cachedSmtpVerify &&
    Date.now() - cachedSmtpVerify.checkedAt < SMTP_VERIFY_CACHE_MS
  ) {
    return cachedSmtpVerify.ok
      ? { ok: true, provider: "smtp" }
      : { ok: false, reason: cachedSmtpVerify.reason ?? "SMTP indisponible." };
  }

  try {
    const transporter = createSmtpTransporter();
    await transporter.verify();
    cachedSmtpVerify = { checkedAt: Date.now(), ok: true };
    return { ok: true, provider: "smtp" };
  } catch (error) {
    const reason = `Connexion SMTP impossible : ${error instanceof Error ? error.message : "erreur inconnue"}`;
    cachedSmtpVerify = { checkedAt: Date.now(), ok: false, reason };
    return { ok: false, reason };
  }
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function formatFrenchDateTime(unixSec: number): string {
  return new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "long",
    timeStyle: "short",
    timeZone: "Europe/Paris",
  }).format(new Date(unixSec * 1000));
}

function formatIsoFrenchDateTime(iso: string): string {
  const parsed = Date.parse(iso);
  if (!Number.isFinite(parsed)) return iso;
  return new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "long",
    timeStyle: "short",
    timeZone: "Europe/Paris",
  }).format(new Date(parsed));
}

export function buildOrderConfirmationEmailContent(
  input: OrderConfirmationEmailInput
): {
  subject: string;
  text: string;
  html: string;
} {
  const supportEmail = getSupportEmail();
  const amountFormatted = formatEuroFromCents(input.amountTotalCents);
  const expiryLabel = formatFrenchDateTime(input.expiresAt);
  const consentDateLabel = formatIsoFrenchDateTime(input.consent.acceptedAt);
  const testPrefix = input.isTestMode ? "[TEST] " : "";
  const greeting = input.customerName
    ? `Bonjour ${input.customerName},`
    : "Bonjour,";

  const subject = `${testPrefix}Confirmation et téléchargement — ${input.product.title} | EcoVanLife`;

  const textLinks = input.downloads
    .map((item) => `- ${item.title} (${item.fileName}) :\n  ${item.downloadUrl}`)
    .join("\n\n");

  const text = [
    greeting,
    "",
    input.isTestMode
      ? "Ceci est une commande de test effectuée en mode Stripe TEST (aucun débit réel)."
      : "Merci pour votre commande sur EcoVanLife.",
    "",
    "RÉCAPITULATIF DE COMMANDE (CONFIRMATION SUR SUPPORT DURABLE)",
    `- Produit : ${input.product.title}`,
    `- Montant réglé : ${amountFormatted}`,
    `- Référence : ${input.sessionId}`,
    `- Date limite des liens de téléchargement : ${expiryLabel}`,
    "",
    "VOS LIENS PERSONNELS DE TÉLÉCHARGEMENT (PDF SANS DRM) :",
    "",
    textLinks,
    "",
    "CONFIRMATION DE CONSENTEMENT PRÉALABLE (ART. L221-13 ET L221-28, 13° DU CODE DE LA CONSOMMATION) :",
    `Le ${consentDateLabel}, avant paiement, vous avez expressément confirmé :`,
    `« ${input.consent.text} » (version ${input.consent.version}).`,
    "",
    "Pensez à enregistrer vos fichiers PDF sur votre ordinateur, tablette ou téléphone pour les consulter hors ligne.",
    `Un souci avec le téléchargement ? Écrivez à ${supportEmail} avec votre référence de commande.`,
    "",
    "Bonne route,",
    "EcoVanLife",
    input.origin,
  ].join("\n");

  const htmlDownloadCards = input.downloads
    .map(
      (item) => `
      <tr>
        <td style="padding: 14px 16px; background: #ffffff; border: 1px solid #dedfd5;">
          <div style="font-family: Arial, sans-serif; font-size: 15px; font-weight: 600; color: #263c32; margin-bottom: 6px;">
            ${escapeHtml(item.title)}
          </div>
          <div style="font-family: Arial, sans-serif; font-size: 12px; color: #5e655b; margin-bottom: 12px;">
            Fichier PDF : ${escapeHtml(item.fileName)}
          </div>
          <a href="${escapeHtml(item.downloadUrl)}" style="display: inline-block; background: #263c32; color: #f7f6f2; text-decoration: none; font-family: Arial, sans-serif; font-size: 13px; font-weight: 600; padding: 10px 18px;">
            Télécharger le PDF
          </a>
        </td>
      </tr>
      <tr><td style="height: 10px;"></td></tr>`
    )
    .join("");

  const testBannerHtml = input.isTestMode
    ? `<div style="background: #f5ebe6; border: 1px solid #8a5138; color: #8a5138; padding: 10px 14px; font-size: 13px; margin-bottom: 20px;">
        <strong>Mode Stripe TEST</strong> — Commande de test, aucun montant réel débité.
      </div>`
    : "";

  const html = `<!doctype html>
<html lang="fr">
  <body style="margin: 0; padding: 0; background: #f7f6f2; color: #263c32; font-family: Arial, sans-serif; line-height: 1.6;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background: #f7f6f2; padding: 32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width: 600px; background: #eeece5; padding: 32px 28px; border: 1px solid #dedfd5;">
            <tr>
              <td>
                <div style="font-size: 11px; letter-spacing: 2px; text-transform: uppercase; color: #8a5138; font-weight: 700; margin-bottom: 12px;">
                  LA BOUTIQUE ECOVANLIFE
                </div>
                <h1 style="margin: 0 0 16px; font-size: 26px; font-weight: 600; color: #263c32; line-height: 1.25;">
                  Vos guides sont prêts à télécharger
                </h1>
                ${testBannerHtml}
                <p style="margin: 0 0 14px; font-size: 15px; color: #263c32;">
                  ${escapeHtml(greeting)}
                </p>
                <p style="margin: 0 0 20px; font-size: 14px; color: #5e655b;">
                  Merci pour votre commande sur <strong style="color: #263c32;">ecovanlife.fr</strong>. Vous trouverez ci-dessous vos liens personnels de téléchargement pour <strong style="color: #263c32;">${escapeHtml(input.product.title)}</strong> (${escapeHtml(amountFormatted)}).
                </p>
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin: 18px 0 8px;">
                  ${htmlDownloadCards}
                </table>
                <p style="margin: 12px 0 16px; font-size: 13px; color: #5e655b;">
                  Ces liens personnels sont valables jusqu’au <strong style="color: #263c32;">${escapeHtml(expiryLabel)}</strong>. Enregistrez vos fichiers PDF sur vos appareils pour les consulter hors ligne.
                </p>
                <div style="background: #f7f6f2; border: 1px solid #dedfd5; padding: 14px 16px; margin: 18px 0; font-size: 12px; color: #5e655b;">
                  <strong style="color: #263c32; display: block; margin-bottom: 6px;">Confirmation sur support durable — Renoncement au droit de rétractation</strong>
                  Le ${escapeHtml(consentDateLabel)}, vous avez expressément confirmé avant validation du paiement :
                  <em>« ${escapeHtml(input.consent.text)} »</em> (version ${escapeHtml(input.consent.version)}).
                </div>
                <div style="border-top: 1px solid #dedfd5; padding-top: 16px; margin-top: 20px; font-size: 12px; color: #5e655b;">
                  <div>Référence de commande : <span style="color: #263c32;">${escapeHtml(input.sessionId)}</span></div>
                  <div style="margin-top: 6px;">
                    Besoin d’aide ? Contactez-nous à <a href="mailto:${escapeHtml(supportEmail)}" style="color: #8a5138;">${escapeHtml(supportEmail)}</a>.
                  </div>
                </div>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  return { subject, text, html };
}

async function sendViaResend(params: {
  from: string;
  replyTo: string;
  to: string;
  subject: string;
  text: string;
  html: string;
}): Promise<EmailSendResult> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("RESEND_API_KEY manquante pour l’envoi via Resend.");
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: params.from,
      to: [params.to],
      reply_to: params.replyTo,
      subject: params.subject,
      text: params.text,
      html: params.html,
    }),
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Échec envoi Resend (${response.status}) : ${body}`);
  }

  const data = (await response.json()) as { id?: string };
  return { sent: true, provider: "resend", messageId: data.id };
}

async function sendViaSmtp(params: {
  from: string;
  replyTo: string;
  to: string;
  subject: string;
  text: string;
  html: string;
}): Promise<EmailSendResult> {
  const transporter = createSmtpTransporter();
  const info = await transporter.sendMail({
    from: params.from,
    to: params.to,
    replyTo: params.replyTo,
    subject: params.subject,
    text: params.text,
    html: params.html,
  });

  return { sent: true, provider: "smtp", messageId: info.messageId };
}

export async function sendOrderConfirmationEmail(
  input: OrderConfirmationEmailInput
): Promise<EmailSendResult> {
  const config = validateEmailConfig();
  if (!config.ok) {
    throw new Error(config.reason);
  }

  const content = buildOrderConfirmationEmailContent(input);

  if (config.provider === "resend") {
    return sendViaResend({
      from: config.from,
      replyTo: config.replyTo,
      to: input.to,
      ...content,
    });
  }

  return sendViaSmtp({
    from: config.from,
    replyTo: config.replyTo,
    to: input.to,
    ...content,
  });
}
