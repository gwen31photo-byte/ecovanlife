import type { Metadata } from "next";
import { cookies } from "next/headers";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Download, Lock, Mail } from "lucide-react";
import { formatEuroFromCents } from "@/content/ebooks";
import { getOrderStore } from "@/lib/order-store";
import {
  getSupportEmail,
  getValidatedShopBaseUrl,
  RECEIPT_COOKIE_NAME,
} from "@/lib/shop-config";
import { resolveMerciOrderView, type MerciOrderView } from "@/lib/shop-workflows";
import { getStripeClient } from "@/lib/stripe";
import styles from "../boutique.module.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Confirmation de commande",
  description:
    "Accès sécurisé au téléchargement de vos guides PDF EcoVanLife.",
  robots: { index: false, follow: false },
};

type MerciPageProps = {
  searchParams: Promise<{ session_id?: string }>;
};

function formatFrenchExpiry(unixSec: number): string {
  return new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "long",
    timeStyle: "short",
    timeZone: "Europe/Paris",
  }).format(new Date(unixSec * 1000));
}

export default async function BoutiqueMerciPage({
  searchParams,
}: MerciPageProps) {
  const [{ session_id: sessionId }, cookieStore] = await Promise.all([
    searchParams,
    cookies(),
  ]);
  const receiptCookieValue = cookieStore.get(RECEIPT_COOKIE_NAME)?.value;
  const supportEmail = getSupportEmail();

  let view: MerciOrderView;
  if (!sessionId) {
    view = { status: "missing" };
  } else {
    const baseUrl = getValidatedShopBaseUrl();
    if (!baseUrl.ok) {
      view = {
        status: "error",
        message: "La boutique directe n’est pas configurée sur cet environnement.",
      };
    } else {
      try {
        const store = await getOrderStore();
        view = await resolveMerciOrderView({
          sessionId,
          receiptCookieValue,
          store,
          origin: baseUrl.origin,
          retrieveStripeSession: async (id) =>
            getStripeClient().checkout.sessions.retrieve(id),
        });
      } catch (error) {
        console.error("[boutique/merci] Erreur résolution commande :", error);
        view = {
          status: "error",
          message:
            "Impossible de vérifier votre commande pour le moment. Utilisez les liens reçus par e-mail.",
        };
      }
    }
  }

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
        {view.status === "paid" && (
          <>
            {view.isTestMode && (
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
                <dd>{view.product.title}</dd>
              </div>
              <div>
                <dt>Montant réglé</dt>
                <dd>{formatEuroFromCents(view.amountCents)}</dd>
              </div>
              <div>
                <dt>E-mail de livraison</dt>
                <dd>{view.maskedEmail}</dd>
              </div>
            </dl>

            <h2 style={{ fontSize: 22, marginBottom: 10 }}>
              Télécharger vos fichiers PDF
            </h2>

            <div className={styles.downloadList}>
              {view.downloads.map(({ ebook, downloadUrl }) => (
                <article key={ebook.slug} className={styles.downloadItem}>
                  <div>
                    <h3>{ebook.title}</h3>
                    <p>Fichier : {ebook.pdfFileName} · PDF illustré sans DRM</p>
                  </div>
                  <a
                    className={styles.buyButton}
                    href={downloadUrl}
                    download={ebook.pdfFileName}
                    rel="noreferrer"
                  >
                    <Download size={15} aria-hidden="true" />
                    <span>Télécharger le PDF</span>
                  </a>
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
                Un e-mail récapitulatif contenant ces liens personnels (valables
                jusqu’au <strong>{formatFrenchExpiry(view.expiresAt)}</strong>)
                est envoyé à <strong>{view.maskedEmail}</strong>.
              </p>
              <p style={{ margin: 0 }}>
                Référence de commande : <code>{view.sessionId}</code>
              </p>
              <p style={{ margin: 0 }}>
                Un souci de téléchargement ? Écrivez à{" "}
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

        {view.status === "revoked" && (
          <>
            <p className="eyebrow">ACCÈS DÉSACTIVÉ</p>
            <h1 style={{ fontSize: "clamp(28px, 4vw, 40px)", marginBottom: 14 }}>
              Téléchargements révoqués
            </h1>
            <p>
              {view.reason === "refunded"
                ? "Cette commande a fait l’objet d’un remboursement. Les liens de téléchargement associés ont été désactivés."
                : "Cette commande fait l’objet d’une contestation bancaire. Les liens de téléchargement associés ont été suspendus."}
            </p>
            <p>
              Pour toute question, contactez{" "}
              <a
                href={`mailto:${supportEmail}`}
                style={{ textDecoration: "underline", color: "var(--ink)" }}
              >
                {supportEmail}
              </a>
              .
            </p>
            <Link className={styles.buyButton} href="/boutique">
              Retourner à la boutique
            </Link>
          </>
        )}

        {view.status === "expired" && (
          <>
            <p className="eyebrow">LIENS EXPIRÉS</p>
            <h1 style={{ fontSize: "clamp(28px, 4vw, 40px)", marginBottom: 14 }}>
              La période de téléchargement est terminée
            </h1>
            <p>
              Les liens de téléchargement de cette commande ont expiré le{" "}
              <strong>{formatFrenchExpiry(view.expiresAt)}</strong>. Si vous
              avez perdu vos fichiers PDF, écrivez à{" "}
              <a
                href={`mailto:${supportEmail}`}
                style={{ textDecoration: "underline", color: "var(--ink)" }}
              >
                {supportEmail}
              </a>{" "}
              avec votre référence de commande.
            </p>
            <Link className={styles.buyButton} href="/boutique">
              Retourner à la boutique
            </Link>
          </>
        )}

        {view.status === "pending" && (
          <>
            <p className="eyebrow">CONFIRMATION EN COURS</p>
            <h1 style={{ fontSize: "clamp(28px, 4vw, 40px)", marginBottom: 14 }}>
              Paiement en cours de validation
            </h1>
            <p>
              La validation de la transaction est encore en cours. Actualisez
              cette page dans quelques instants : vos liens de téléchargement
              apparaîtront automatiquement et vous seront également envoyés par
              e-mail.
            </p>
            <Link
              className={styles.buyButton}
              href={`/boutique/merci?session_id=${encodeURIComponent(view.sessionId)}`}
            >
              Actualiser le statut
            </Link>
          </>
        )}

        {view.status === "unauthorized" && (
          <>
            <p className="eyebrow">
              <Lock
                size={13}
                style={{
                  display: "inline",
                  verticalAlign: "-2px",
                  marginRight: 6,
                }}
                aria-hidden="true"
              />
              ACCÈS PROTÉGÉ
            </p>
            <h1 style={{ fontSize: "clamp(28px, 4vw, 40px)", marginBottom: 14 }}>
              Accès réservé au navigateur de commande
            </h1>
            <p>
              Pour protéger vos données personnelles et vos fichiers, cette page
              n’est accessible que depuis le navigateur ayant initié le paiement
              juste après la commande.
            </p>
            <p>
              Retrouvez vos liens personnels de téléchargement dans l’e-mail de
              confirmation envoyé après votre achat, ou contactez{" "}
              <a
                href={`mailto:${supportEmail}`}
                style={{ textDecoration: "underline", color: "var(--ink)" }}
              >
                {supportEmail}
              </a>
              .
            </p>
            <Link className={styles.buyButton} href="/boutique">
              Retourner à la boutique
            </Link>
          </>
        )}

        {view.status === "missing" && (
          <>
            <p className="eyebrow">ACCÈS À VOS GUIDES</p>
            <h1 style={{ fontSize: "clamp(28px, 4vw, 40px)", marginBottom: 14 }}>
              Aucune commande active à afficher
            </h1>
            <p>
              Cette page s’affiche automatiquement juste après un achat. Si vous
              avez déjà commandé, utilisez les liens reçus dans votre e-mail de
              confirmation, ou contactez{" "}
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

        {view.status === "error" && (
          <>
            <p className="eyebrow">VÉRIFICATION IMPOSSIBLE</p>
            <h1 style={{ fontSize: "clamp(28px, 4vw, 40px)", marginBottom: 14 }}>
              Nous n’avons pas pu afficher cette commande
            </h1>
            <p>{view.message}</p>
            <p>
              Vérifiez votre boîte e-mail ou contactez{" "}
              <a
                href={`mailto:${supportEmail}`}
                style={{ textDecoration: "underline", color: "var(--ink)" }}
              >
                {supportEmail}
              </a>
              .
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
