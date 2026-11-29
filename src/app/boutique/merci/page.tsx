import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Download, Mail } from "lucide-react";
import {
  formatEuroFromCents,
  getIncludedEbooks,
  getShopProductBySlug,
  type PaidEbook,
  type ShopProduct,
} from "@/content/ebooks";
import { buildDownloadUrl, createDownloadToken } from "@/lib/download-tokens";
import { checkPaidEbookAvailability } from "@/lib/ebook-storage";
import {
  getAppOrigin,
  getDownloadTokenTtlDays,
  getStripeKeyMode,
  getSupportEmail,
} from "@/lib/shop-config";
import { getStripeClient } from "@/lib/stripe";
import styles from "../boutique.module.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Merci pour votre commande",
  description:
    "Confirmation de votre commande et accès sécurisé au téléchargement de vos guides PDF EcoVanLife.",
  robots: { index: false, follow: false },
};

type MerciPageProps = {
  searchParams: Promise<{ session_id?: string }>;
};

type ResolvedOrder =
  | {
      status: "paid";
      sessionId: string;
      isTestMode: boolean;
      customerEmail: string | null;
      amountCents: number;
      product: ShopProduct;
      downloads: Array<{
        ebook: PaidEbook;
        downloadUrl: string | null;
        fileAvailable: boolean;
      }>;
      tokenSecretMissing: boolean;
    }
  | { status: "pending"; sessionId: string }
  | { status: "missing" }
  | { status: "error"; message: string };

const SESSION_ID_PATTERN = /^cs_(test|live)_[a-zA-Z0-9]+$/;

async function resolveCheckoutOrder(
  sessionId?: string
): Promise<ResolvedOrder> {
  if (!sessionId || !SESSION_ID_PATTERN.test(sessionId)) {
    return { status: "missing" };
  }

  if (getStripeKeyMode() === "unconfigured") {
    return {
      status: "error",
      message:
        "Le service Stripe n’est pas configuré sur cet environnement.",
    };
  }

  try {
    const stripe = getStripeClient();
    const session = await stripe.checkout.sessions.retrieve(sessionId);

    if (session.payment_status !== "paid") {
      return { status: "pending", sessionId: session.id };
    }

    const productSlug = session.metadata?.productSlug;
    const product = productSlug ? getShopProductBySlug(productSlug) : undefined;
    if (!product) {
      return {
        status: "error",
        message:
          "Commande confirmée, mais le produit associé n’a pas pu être identifié automatiquement.",
      };
    }

    const customerEmail =
      session.customer_details?.email || session.customer_email || null;
    const includedEbooks = getIncludedEbooks(product);
    const origin = getAppOrigin();

    let tokenSecretMissing = false;
    const downloads = await Promise.all(
      includedEbooks.map(async (ebook) => {
        const fileAvailable = await checkPaidEbookAvailability(ebook.slug);
        try {
          const token = createDownloadToken({
            sessionId: session.id,
            ebookSlug: ebook.slug,
            customerEmail,
          });
          return {
            ebook,
            downloadUrl: buildDownloadUrl(origin, ebook.slug, token),
            fileAvailable,
          };
        } catch {
          tokenSecretMissing = true;
          return {
            ebook,
            downloadUrl: null,
            fileAvailable,
          };
        }
      })
    );

    return {
      status: "paid",
      sessionId: session.id,
      isTestMode: !session.livemode,
      customerEmail,
      amountCents: session.amount_total ?? product.priceCents,
      product,
      downloads,
      tokenSecretMissing,
    };
  } catch (error) {
    console.error("[boutique/merci] Erreur récupération session Stripe :", error);
    return {
      status: "error",
      message:
        "Nous n’avons pas pu vérifier votre commande auprès de Stripe pour le moment.",
    };
  }
}

export default async function BoutiqueMerciPage({
  searchParams,
}: MerciPageProps) {
  const { session_id: sessionId } = await searchParams;
  const order = await resolveCheckoutOrder(sessionId);
  const supportEmail = getSupportEmail();
  const ttlDays = getDownloadTokenTtlDays();

  return (
    <div className={styles.merciWrap}>
      <nav className={styles.breadcrumb} aria-label="Navigation">
        <Link href="/boutique">
          <ArrowLeft
            size={13}
            style={{ display: "inline", verticalAlign: "-2px", marginRight: 5 }}
            aria-hidden="true"
          />
          Retour à la boutique
        </Link>
      </nav>

      <div className={styles.merciCard}>
        {order.status === "paid" && (
          <>
            {order.isTestMode && (
              <div className={styles.testBanner} role="status">
                <strong>Commande de test (Stripe mode TEST)</strong> — Aucun
                montant réel n’a été débité.
              </div>
            )}

            <p className="eyebrow">
              <CheckCircle2
                size={14}
                style={{
                  display: "inline",
                  verticalAlign: "-2px",
                  marginRight: 6,
                }}
                aria-hidden="true"
              />
              PAIEMENT CONFIRMÉ
            </p>
            <h1 style={{ fontSize: "clamp(30px, 4vw, 44px)", marginBottom: 12 }}>
              Merci pour votre commande.
            </h1>
            <p style={{ marginBottom: 0 }}>
              Vos guides PDF sont prêts ci-dessous. Enregistrez-les sur votre
              appareil pour pouvoir les consulter hors ligne en voyage.
            </p>

            <dl className={styles.merciSummary}>
              <div>
                <dt>Produit</dt>
                <dd>{order.product.title}</dd>
              </div>
              <div>
                <dt>Montant réglé</dt>
                <dd>{formatEuroFromCents(order.amountCents)}</dd>
              </div>
              <div>
                <dt>E-mail de livraison</dt>
                <dd>{order.customerEmail ?? "Fourni sur Stripe"}</dd>
              </div>
            </dl>

            <h2 style={{ fontSize: 22, marginBottom: 10 }}>
              Télécharger vos fichiers PDF
            </h2>

            {order.tokenSecretMissing && (
              <div className={styles.cancelBanner} role="alert">
                Configuration serveur incomplète : la variable{" "}
                <code>DOWNLOAD_TOKEN_SECRET</code> doit être définie pour
                générer les liens sécurisés.
              </div>
            )}

            <div className={styles.downloadList}>
              {order.downloads.map(({ ebook, downloadUrl, fileAvailable }) => (
                <article key={ebook.slug} className={styles.downloadItem}>
                  <div>
                    <h3>{ebook.title}</h3>
                    <p>Fichier : {ebook.pdfFileName} · PDF illustré sans DRM</p>
                    {!fileAvailable && (
                      <p className={styles.storageWarning}>
                        Fichier PDF pas encore déposé dans{" "}
                        <code>EBOOKS_STORAGE_DIR</code> sur ce serveur.
                      </p>
                    )}
                  </div>
                  {downloadUrl ? (
                    <a
                      className={styles.buyButton}
                      href={downloadUrl}
                      download={ebook.pdfFileName}
                    >
                      <Download size={15} aria-hidden="true" />
                      <span>Télécharger le PDF</span>
                    </a>
                  ) : (
                    <span className={styles.priceSavings}>
                      Lien indisponible
                    </span>
                  )}
                </article>
              ))}
            </div>

            <div className={styles.merciFooter}>
              <p style={{ margin: 0 }}>
                <Mail
                  size={14}
                  style={{
                    display: "inline",
                    verticalAlign: "-2px",
                    marginRight: 6,
                  }}
                  aria-hidden="true"
                />
                Un e-mail contenant ces mêmes liens de téléchargement (valables{" "}
                <strong>{ttlDays} jours</strong>) est également envoyé à{" "}
                <strong>{order.customerEmail ?? "votre adresse"}</strong>.
              </p>
              <p style={{ margin: 0 }}>
                Référence de commande : <code>{order.sessionId}</code>
              </p>
              <p style={{ margin: 0 }}>
                Un souci de téléchargement ou un lien expiré ? Écrivez à{" "}
                <a
                  href={`mailto:${supportEmail}`}
                  style={{ textDecoration: "underline", color: "var(--ink)" }}
                >
                  {supportEmail}
                </a>{" "}
                en indiquant cette référence.
              </p>
            </div>
          </>
        )}

        {order.status === "pending" && (
          <>
            <p className="eyebrow">CONFIRMATION EN COURS</p>
            <h1 style={{ fontSize: "clamp(28px, 4vw, 40px)", marginBottom: 14 }}>
              Paiement en cours de validation
            </h1>
            <p>
              Votre banque finalise encore la validation de la transaction (
              <code>{order.sessionId}</code>). Actualisez cette page dans
              quelques instants : vos liens de téléchargement apparaîtront
              automatiquement et vous seront également envoyés par e-mail.
            </p>
            <Link
              className={styles.buyButton}
              href={`/boutique/merci?session_id=${encodeURIComponent(order.sessionId)}`}
            >
              Actualiser le statut
            </Link>
          </>
        )}

        {order.status === "missing" && (
          <>
            <p className="eyebrow">ACCÈS À VOS GUIDES</p>
            <h1 style={{ fontSize: "clamp(28px, 4vw, 40px)", marginBottom: 14 }}>
              Aucune session de commande trouvée
            </h1>
            <p>
              Cette page s’affiche automatiquement après un achat sur la
              boutique EcoVanLife. Si vous avez déjà commandé, retrouvez vos
              liens de téléchargement dans l’e-mail de confirmation reçu après
              votre paiement, ou écrivez à{" "}
              <a
                href={`mailto:${supportEmail}`}
                style={{ textDecoration: "underline", color: "var(--ink)" }}
              >
                {supportEmail}
              </a>
              .
            </p>
            <Link className={styles.buyButton} href="/boutique">
              Voir la boutique
            </Link>
          </>
        )}

        {order.status === "error" && (
          <>
            <p className="eyebrow">VÉRIFICATION IMPOSSIBLE</p>
            <h1 style={{ fontSize: "clamp(28px, 4vw, 40px)", marginBottom: 14 }}>
              Nous n’avons pas pu afficher vos liens
            </h1>
            <p>{order.message}</p>
            <p>
              Vérifiez votre boîte e-mail (y compris les courriers indésirables)
              ou contactez-nous à{" "}
              <a
                href={`mailto:${supportEmail}`}
                style={{ textDecoration: "underline", color: "var(--ink)" }}
              >
                {supportEmail}
              </a>{" "}
              avec votre justificatif Stripe.
            </p>
            <Link className={styles.buyButton} href="/boutique">
              Retourner à la boutique
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
