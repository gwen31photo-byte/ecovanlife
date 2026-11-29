import nodemailer from "nodemailer";
import { formatEuroFromCents, type ShopProduct } from "@/content/ebooks";
import { getDownloadTokenTtlDays, getSupportEmail } from "@/lib/shop-config";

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
  downloads: OrderDownloadItem[];
};

export type EmailSendResult =
  | { sent: true; provider: "smtp" | "resend"; messageId?: string }
  | { sent: false; provider: "none"; reason: string };

type EmailProvider = "smtp" | "resend" | "none";

function detectEmailProvider(): EmailProvider {
  const configured = process.env.EMAIL_PROVIDER?.trim().toLowerCase();

  if (configured === "none") return "none";
  if (configured === "resend") return "resend";
  if (configured === "smtp") return "smtp";

  if (process.env.RESEND_API_KEY?.trim()) {
    return "resend";
  }
  if (
    process.env.SMTP_HOST?.trim() &&
    process.env.SMTP_USER?.trim() &&
    process.env.SMTP_PASS?.trim()
  ) {
    return "smtp";
  }

  return "none";
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function buildEmailContent(input: OrderConfirmationEmailInput): {
  subject: string;
  text: string;
  html: string;
} {
  const ttlDays = getDownloadTokenTtlDays();
  const supportEmail = getSupportEmail();
  const amountFormatted = formatEuroFromCents(input.amountTotalCents);
  const testPrefix = input.isTestMode ? "[TEST] " : "";
  const greeting = input.customerName
    ? `Bonjour ${input.customerName},`
    : "Bonjour,";

  const subject = `${testPrefix}Vos guides EcoVanLife sont prêts — ${input.product.title}`;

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
    `Commande : ${input.product.title}`,
    `Montant réglé : ${amountFormatted}`,
    `Référence : ${input.sessionId}`,
    "",
    "Vos liens personnels de téléchargement (PDF illustrés, sans DRM) :",
    "",
    textLinks,
    "",
    `Ces liens restent valables ${ttlDays} jours. Pensez à enregistrer vos fichiers PDF sur votre ordinateur, tablette ou téléphone pour les consulter hors ligne sur la route.`,
    "",
    `Un souci avec le téléchargement ? Répondez simplement à cet e-mail ou écrivez à ${supportEmail}.`,
    `Conditions générales de vente : ${input.origin}/cgv`,
    "",
    "Bonne route,",
    "L’équipe EcoVanLife",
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
                  Ces liens personnels restent valables <strong>${ttlDays} jours</strong>. Pensez à enregistrer vos fichiers PDF localement afin de pouvoir les consulter hors ligne en voyage.
                </p>
                <div style="border-top: 1px solid #dedfd5; padding-top: 16px; margin-top: 20px; font-size: 12px; color: #5e655b;">
                  <div>Référence de commande : <span style="color: #263c32;">${escapeHtml(input.sessionId)}</span></div>
                  <div style="margin-top: 6px;">
                    Besoin d’aide ? Contactez-nous à <a href="mailto:${escapeHtml(supportEmail)}" style="color: #8a5138;">${escapeHtml(supportEmail)}</a>.
                  </div>
                  <div style="margin-top: 6px;">
                    <a href="${escapeHtml(input.origin)}/cgv" style="color: #5e655b;">Conditions générales de vente</a> · <a href="${escapeHtml(input.origin)}/guides" style="color: #5e655b;">Simulateurs gratuits EcoVanLife</a>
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
  replyTo?: string;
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
      ...(params.replyTo ? { reply_to: params.replyTo } : {}),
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
  replyTo?: string;
  to: string;
  subject: string;
  text: string;
  html: string;
}): Promise<EmailSendResult> {
  const host = process.env.SMTP_HOST?.trim() || "smtp.hostinger.com";
  const port = Number(process.env.SMTP_PORT ?? 465);
  const secureEnv = process.env.SMTP_SECURE?.trim().toLowerCase();
  const secure =
    secureEnv !== undefined ? secureEnv === "true" : port === 465;
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.trim();

  if (!user || !pass) {
    throw new Error("SMTP_USER ou SMTP_PASS manquant pour l’envoi SMTP.");
  }

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure,
    auth: { user, pass },
  });

  const info = await transporter.sendMail({
    from: params.from,
    to: params.to,
    ...(params.replyTo ? { replyTo: params.replyTo } : {}),
    subject: params.subject,
    text: params.text,
    html: params.html,
  });

  return { sent: true, provider: "smtp", messageId: info.messageId };
}

export async function sendOrderConfirmationEmail(
  input: OrderConfirmationEmailInput
): Promise<EmailSendResult> {
  const provider = detectEmailProvider();
  if (provider === "none") {
    return {
      sent: false,
      provider: "none",
      reason:
        "Aucun fournisseur e-mail configuré (configurez SMTP_* pour Hostinger ou RESEND_API_KEY pour Resend).",
    };
  }

  const from =
    process.env.EMAIL_FROM?.trim() ||
    `EcoVanLife <${getSupportEmail()}>`;
  const replyTo = process.env.EMAIL_REPLY_TO?.trim() || getSupportEmail();
  const content = buildEmailContent(input);

  if (provider === "resend") {
    return sendViaResend({
      from,
      replyTo,
      to: input.to,
      ...content,
    });
  }

  return sendViaSmtp({
    from,
    replyTo,
    to: input.to,
    ...content,
  });
}
