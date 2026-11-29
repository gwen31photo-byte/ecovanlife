import {
  getIncludedEbooks,
  paidEbooks,
  type EbookSlug,
  type ShopProduct,
} from "@/content/ebooks";
import { validateDownloadTokenSecret } from "@/lib/download-tokens";
import { checkPaidEbookAvailability } from "@/lib/ebook-storage";
import { verifyEmailServiceOperational } from "@/lib/mailer";
import { resolveSafeDataDir } from "@/lib/order-store";
import {
  getStripeKeyMode,
  getValidatedShopBaseUrl,
  isPlaceholderSecret,
  isStripeCheckoutEnabled,
} from "@/lib/shop-config";

export type ShopReadinessResult =
  | {
      ready: true;
      stripeMode: "test" | "live";
      origin: string;
      isHttps: boolean;
      dataDir: string;
      emailProvider: "smtp" | "resend";
    }
  | {
      ready: false;
      disabled: boolean;
      liveNotAllowed: boolean;
      reasons: string[];
    };

export async function checkShopCheckoutReadiness(options?: {
  product?: ShopProduct;
  skipEmailNetworkVerify?: boolean;
}): Promise<ShopReadinessResult> {
  if (!isStripeCheckoutEnabled()) {
    return {
      ready: false,
      disabled: true,
      liveNotAllowed: false,
      reasons: ["STRIPE_CHECKOUT_ENABLED n’est pas activé."],
    };
  }

  const reasons: string[] = [];
  let liveNotAllowed = false;

  const keyMode = getStripeKeyMode();
  if (keyMode === "live_not_allowed") {
    liveNotAllowed = true;
    reasons.push(
      "Clé Stripe LIVE détectée sans STRIPE_ALLOW_LIVE=true. Ajoutez STRIPE_ALLOW_LIVE=true pour autoriser les paiements réels."
    );
  } else if (keyMode !== "test" && keyMode !== "live") {
    reasons.push(
      "STRIPE_SECRET_KEY manquante ou invalide (sk_test_... ou sk_live_...)."
    );
  }

  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET?.trim() ?? "";
  if (
    !webhookSecret ||
    !webhookSecret.startsWith("whsec_") ||
    isPlaceholderSecret(webhookSecret)
  ) {
    reasons.push("STRIPE_WEBHOOK_SECRET manquant ou invalide (whsec_...).");
  }

  const tokenSecret = validateDownloadTokenSecret();
  if (!tokenSecret.ok) {
    reasons.push(tokenSecret.reason);
  }

  const baseUrl = getValidatedShopBaseUrl();
  if (!baseUrl.ok) {
    reasons.push(baseUrl.reason);
  }

  const dataDirCheck = await resolveSafeDataDir();
  if (!dataDirCheck.ok) {
    reasons.push(dataDirCheck.message);
  }

  const requiredSlugs: EbookSlug[] = options?.product
    ? getIncludedEbooks(options.product).map((ebook) => ebook.slug)
    : paidEbooks.map((ebook) => ebook.slug);

  const pdfChecks = await Promise.all(
    requiredSlugs.map(async (slug) => ({
      slug,
      check: await checkPaidEbookAvailability(slug),
    }))
  );

  for (const { slug, check } of pdfChecks) {
    if (!check.ok) {
      reasons.push(`PDF indisponible (${slug}) : ${check.reason}`);
    }
  }

  const emailCheck = await verifyEmailServiceOperational({
    skipNetworkVerify: options?.skipEmailNetworkVerify,
  });
  if (!emailCheck.ok) {
    reasons.push(emailCheck.reason);
  }

  if (
    reasons.length > 0 ||
    !baseUrl.ok ||
    !dataDirCheck.ok ||
    !emailCheck.ok ||
    (keyMode !== "test" && keyMode !== "live")
  ) {
    return {
      ready: false,
      disabled: false,
      liveNotAllowed,
      reasons,
    };
  }

  return {
    ready: true,
    stripeMode: keyMode,
    origin: baseUrl.origin,
    isHttps: baseUrl.isHttps,
    dataDir: dataDirCheck.dir,
    emailProvider: emailCheck.provider,
  };
}
