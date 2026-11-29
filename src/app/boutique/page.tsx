import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageIntro } from "@/components/ui";
import { ebookPacks, getIncludedEbooks, paidEbooks } from "@/content/ebooks";
import { checkShopCheckoutReadiness } from "@/lib/shop-readiness";
import { PackCoverStack } from "./pack-cover-stack";
import { PurchaseAction } from "./purchase-action";
import styles from "./boutique.module.css";

export const dynamic = "force-dynamic";

const shareImage = {
  url: "/images/social/boutique-ecovanlife.jpg",
  width: 1200,
  height: 630,
  alt: "Logo EcoVanLife sur fond crème et couvertures des guides Voyager sobrement, Gérer chaque goutte, Produire son énergie et Camp de base nomade.",
};

export const metadata: Metadata = {
  title: "La boutique — Guides & Packs ebooks",
  description:
    "Quatre manuels illustrés et deux packs à tarif réduit pour voyager sobrement, gérer l’eau, produire votre énergie et ancrer un camp de base nomade.",
  alternates: { canonical: "/boutique" },
  openGraph: {
    type: "website",
    locale: "fr_FR",
    siteName: "EcoVanLife",
    images: [shareImage],
  },
  twitter: {
    card: "summary_large_image",
    images: [{ url: shareImage.url, alt: shareImage.alt }],
  },
};

export default async function BoutiquePage() {
  const readiness = await checkShopCheckoutReadiness();
  const stripeEnabled = readiness.ready;

  if (!readiness.ready && !readiness.disabled) {
    console.warn(
      `[boutique] Stripe Checkout activé mais prérequis incomplets — repli sur Economade : ${readiness.reasons.join(" | ")}`
    );
  }

  const introDescription = stripeEnabled
    ? "Quatre manuels illustrés et deux packs complets sur la sobriété, l’eau, l’énergie 12 V et le camp de base. Mode TEST Stripe actif pour validation interne."
    : "Quatre manuels illustrés et deux packs à tarif réduit : sobriété, eau, énergie et camp de base. La commande et le PDF se règlent sur Economade, qui édite ces guides.";

  return (
    <>
      <PageIntro
        eyebrow="LA BOUTIQUE ECOVANLIFE"
        title="Les guides à emporter."
        description={introDescription}
        showDemoNote={false}
      />

      <section className="section listing">
        {stripeEnabled && (
          <div className={styles.testBanner} role="status">
            <strong>Boutique en mode TEST Stripe</strong> — Parcours en cours de
            validation interne (aucun débit bancaire réel ; mode Stripe LIVE
            désactivé).
          </div>
        )}

        <div className={styles.packsSection} id="packs">
          <div className={styles.sectionHeader}>
            <div>
              <p className="eyebrow">TARIFS GROUPÉS</p>
              <h2>Les packs EcoVanLife</h2>
            </div>
            <p>
              Réunissez plusieurs guides en un seul achat pour économiser
              jusqu’à 24 % et recevoir immédiatement tous les PDF.
            </p>
          </div>

          <div className={styles.packsGrid}>
            {ebookPacks.map((pack) => {
              const included = getIncludedEbooks(pack);
              const isFeatured = pack.slug === "integrale-ecovanlife";

              return (
                <article
                  key={pack.slug}
                  className={
                    isFeatured
                      ? `${styles.packCard} ${styles.packCardFeatured}`
                      : styles.packCard
                  }
                >
                  <div className={styles.packTopRow}>
                    <span className={styles.packBadge}>{pack.badge}</span>
                    <span className="eyebrow" style={{ marginBottom: 0 }}>
                      {included.length} EBOOKS PDF
                    </span>
                  </div>

                  <Link href={`/boutique/${pack.slug}`}>
                    <PackCoverStack pack={pack} />
                  </Link>

                  <div>
                    <h3>
                      <Link href={`/boutique/${pack.slug}`}>{pack.title}</Link>
                    </h3>
                    <p className={styles.packLead}>{pack.description}</p>
                  </div>

                  <ul className={styles.packIncluded}>
                    {included.map((ebook) => (
                      <li key={ebook.slug}>
                        <Link href={`/boutique/${ebook.slug}`}>
                          {ebook.title}
                        </Link>
                        <span>valeur {ebook.price}</span>
                      </li>
                    ))}
                  </ul>

                  <div className={styles.priceRow}>
                    <span className={styles.priceCurrent}>{pack.price}</span>
                    <span className={styles.priceRegular}>
                      {pack.regularPrice}
                    </span>
                    <span className={styles.priceSavings}>
                      {pack.savingsLabel}
                    </span>
                  </div>

                  <div className={styles.cardActions}>
                    <PurchaseAction
                      slug={pack.slug}
                      price={pack.price}
                      economadeHref={pack.economadeHref}
                      stripeEnabled={stripeEnabled}
                      fullWidth={stripeEnabled}
                    />
                    <Link
                      className={styles.detailLink}
                      href={`/boutique/${pack.slug}`}
                    >
                      Voir le contenu du pack
                      <ArrowRight size={14} aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        <div id="ebooks">
          <div className={styles.sectionHeader}>
            <div>
              <p className="eyebrow">COLLECTION COMPLÈTE</p>
              <h2>Les 4 guides à l’unité</h2>
            </div>
            <p>
              Chaque guide détaille une brique d’autonomie concrète, chiffrée et
              illustrée en cinq chapitres.
            </p>
          </div>

          <div className={styles.ebooksGrid}>
            {paidEbooks.map((ebook) => (
              <article key={ebook.slug} className={styles.ebookCard}>
                <Link
                  href={`/boutique/${ebook.slug}`}
                  className={styles.ebookCoverLink}
                >
                  <Image
                    src={ebook.image}
                    alt={ebook.alt}
                    fill
                    sizes="(max-width: 600px) 88vw, (max-width: 1100px) 44vw, 22vw"
                  />
                </Link>
                <p className="eyebrow">EBOOK · {ebook.price}</p>
                <h3>
                  <Link href={`/boutique/${ebook.slug}`}>{ebook.title}</Link>
                </h3>
                <p>{ebook.description}</p>
                <p className={styles.ebookPriceLine}>{ebook.price}</p>
                <div className={styles.ebookFooterActions}>
                  <PurchaseAction
                    slug={ebook.slug}
                    price={ebook.price}
                    economadeHref={ebook.economadeHref}
                    stripeEnabled={stripeEnabled}
                    fullWidth
                  />
                  <Link
                    className={styles.detailLink}
                    href={`/boutique/${ebook.slug}`}
                  >
                    Voir la fiche et le sommaire
                    <ArrowRight size={14} aria-hidden="true" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>

        <div className={styles.reassuranceGrid}>
          <div className={styles.reassuranceItem}>
            <h3>PDF illustré, sans DRM</h3>
            <p>
              Lisibles sur ordinateur, tablette et smartphone, y compris hors
              connexion au bivouac.
            </p>
          </div>
          <div className={styles.reassuranceItem}>
            <h3>Livraison immédiate</h3>
            <p>
              Téléchargement disponible dès la confirmation de paiement et
              envoyé par e-mail.
            </p>
          </div>
          <div className={styles.reassuranceItem}>
            <h3>Approche chiffrée</h3>
            <p>
              Besoins mesurés en Wh/j, litres/j, kilos et budgets réels — reliés
              à nos 7 simulateurs gratuits.
            </p>
          </div>
          <div className={styles.reassuranceItem}>
            <h3>Paiement sécurisé</h3>
            <p>
              {stripeEnabled
                ? "Règlement chiffré via Stripe Checkout (mode TEST). Aucune donnée bancaire n’est conservée sur EcoVanLife."
                : "Commande, facturation et livraison PDF gérées directement sur la boutique Economade."}
            </p>
          </div>
        </div>

        <p className={styles.shopFootnote}>
          {stripeEnabled ? (
            <>
              Environnement de test interne Stripe. Consultez aussi nos{" "}
              <Link href="/guides">
                3 ebooks gratuits et 7 simulateurs en ligne
              </Link>
              .
            </>
          ) : (
            <>
              EcoVanLife ne prend pas le paiement dans cette version. Le prix,
              la facture et le téléchargement du PDF sont ceux de la fiche
              Economade. Découvrez aussi nos{" "}
              <Link href="/guides">
                3 guides gratuits et 7 simulateurs en ligne
              </Link>
              .
            </>
          )}
        </p>
      </section>
    </>
  );
}
