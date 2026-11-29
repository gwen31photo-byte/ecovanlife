import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import {
  ebookPacks,
  getIncludedEbooks,
  getShopProductBySlug,
  paidEbooks,
  type ShopProduct,
} from "@/content/ebooks";
import { simulators } from "@/app/guides/simulators";
import { siteUrl } from "@/content/site";
import { isStripeCheckoutEnabled, isStripeTestMode } from "@/lib/shop-config";
import { PackCoverStack } from "../pack-cover-stack";
import { PurchaseAction } from "../purchase-action";
import styles from "../boutique.module.css";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ checkout?: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = getShopProductBySlug(slug);
  if (!product) {
    return { title: "Produit introuvable" };
  }

  return {
    title: `${product.title} — ${product.price}`,
    description: product.description,
    alternates: { canonical: `/boutique/${product.slug}` },
    openGraph: {
      type: "website",
      locale: "fr_FR",
      siteName: "EcoVanLife",
      title: `${product.title} (${product.price}) | EcoVanLife`,
      description: product.description,
      images: [
        {
          url: product.image,
          alt: product.alt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${product.title} (${product.price}) | EcoVanLife`,
      description: product.description,
      images: [{ url: product.image, alt: product.alt }],
    },
  };
}

function buildProductJsonLd(product: ShopProduct) {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: product.description,
    sku: product.sku,
    image: `${siteUrl}${product.image}`,
    brand: {
      "@type": "Brand",
      name: "EcoVanLife / Economade",
    },
    offers: {
      "@type": "Offer",
      priceCurrency: "EUR",
      price: (product.priceCents / 100).toFixed(2),
      availability: "https://schema.org/InStock",
      url: `${siteUrl}/boutique/${product.slug}`,
    },
  };
}

export default async function BoutiqueProductPage({
  params,
  searchParams,
}: PageProps) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  const product = getShopProductBySlug(slug);
  if (!product) {
    notFound();
  }

  const stripeEnabled = isStripeCheckoutEnabled();
  const isTestMode = isStripeTestMode();
  const checkoutCancelled = query.checkout === "annule";
  const includedEbooks = getIncludedEbooks(product);
  const matchingPacks =
    product.kind === "ebook"
      ? ebookPacks.filter((pack) => pack.includedSlugs.includes(product.slug))
      : [];
  const otherEbooks =
    product.kind === "ebook"
      ? paidEbooks.filter((ebook) => ebook.slug !== product.slug)
      : [];
  const otherPack =
    product.kind === "pack"
      ? ebookPacks.find((pack) => pack.slug !== product.slug)
      : undefined;

  const jsonLd = buildProductJsonLd(product);

  return (
    <div className={styles.detailWrap}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replaceAll("<", "\\u003c"),
        }}
      />

      <nav className={styles.breadcrumb} aria-label="Fil d’Ariane">
        <Link href="/boutique">
          <ArrowLeft
            size={13}
            style={{ display: "inline", verticalAlign: "-2px", marginRight: 5 }}
            aria-hidden="true"
          />
          Retour à la boutique
        </Link>
        <span aria-hidden="true">/</span>
        <span>{product.title}</span>
      </nav>

      {stripeEnabled && isTestMode && (
        <div className={styles.testBanner} role="status">
          <strong>Mode TEST Stripe actif</strong> — Vous pouvez tester le
          parcours d’achat et la livraison PDF sans débit réel.
        </div>
      )}

      {checkoutCancelled && (
        <div className={styles.cancelBanner} role="status">
          Votre paiement a été annulé. Aucun montant n’a été débité — vous
          pouvez reprendre votre commande quand vous le souhaitez.
        </div>
      )}

      <section className={styles.detailHero}>
        <div>
          {product.kind === "ebook" ? (
            <div className={styles.detailCoverBox}>
              <Image
                src={product.image}
                alt={product.alt}
                fill
                priority
                sizes="(max-width: 1100px) 92vw, 48vw"
              />
            </div>
          ) : (
            <PackCoverStack pack={product} />
          )}
        </div>

        <div className={styles.detailInfo}>
          <p className="eyebrow">
            {product.kind === "ebook"
              ? `EBOOK ILLUSTRÉ · RÉF. ${product.sku}`
              : `PACK ${includedEbooks.length} EBOOKS · ${product.badge}`}
          </p>
          <h1>{product.title}</h1>
          <p className={styles.detailLead}>{product.lead}</p>

          <div className={styles.purchaseBox}>
            <div className={styles.priceRow}>
              <span className={styles.priceCurrent}>{product.price}</span>
              {product.kind === "pack" && (
                <>
                  <span className={styles.priceRegular}>
                    {product.regularPrice}
                  </span>
                  <span className={styles.priceSavings}>
                    {product.savingsLabel} (−{product.discountPercent} %)
                  </span>
                </>
              )}
            </div>

            <PurchaseAction
              slug={product.slug}
              price={product.price}
              economadeHref={product.economadeHref}
              stripeEnabled={stripeEnabled}
              isTestMode={isTestMode}
              fullWidth
            />

            <ul className={styles.purchaseSpecs}>
              <li>
                <Check
                  size={13}
                  style={{ display: "inline", verticalAlign: "-2px", marginRight: 6 }}
                  aria-hidden="true"
                />
                {product.format}
              </li>
              <li>
                <Check
                  size={13}
                  style={{ display: "inline", verticalAlign: "-2px", marginRight: 6 }}
                  aria-hidden="true"
                />
                {product.kind === "pack"
                  ? `${includedEbooks.length} fichiers PDF inclus dès la validation de commande`
                  : "Lisible sur ordinateur, tablette et téléphone (hors connexion)"}
              </li>
              <li>
                <Check
                  size={13}
                  style={{ display: "inline", verticalAlign: "-2px", marginRight: 6 }}
                  aria-hidden="true"
                />
                {stripeEnabled
                  ? "Lien personnel envoyé par e-mail + accès direct sur la page de confirmation"
                  : "Commande, facturation et livraison PDF assurées par Economade"}
              </li>
            </ul>

            <p className={styles.legalMicro}>
              {stripeEnabled ? (
                <>
                  Contenu numérique livré immédiatement après paiement. En
                  validant la commande, vous acceptez nos{" "}
                  <Link href="/cgv">CGV</Link> et renoncez expressément au droit
                  de rétractation (art. L221-28 du Code de la consommation).
                </>
              ) : (
                <>
                  Le paiement direct EcoVanLife n’est pas encore activé : ce
                  bouton ouvre la fiche officielle sur economade.net.{" "}
                  <Link href="/cgv">Voir les CGV</Link>.
                </>
              )}
            </p>
          </div>
        </div>
      </section>

      {product.kind === "ebook" ? (
        <section className={styles.detailBlock}>
          <p className="eyebrow">AU SOMMAIRE</p>
          <h2>Cinq chapitres illustrés</h2>
          <ol className={styles.chapterList}>
            {product.chapters.map((chapter, index) => (
              <li key={chapter}>
                <span className={styles.chapterNumber}>
                  0{index + 1}
                </span>
                <span>{chapter}</span>
              </li>
            ))}
          </ol>
        </section>
      ) : (
        <section className={styles.detailBlock}>
          <p className="eyebrow">CONTENU DU PACK</p>
          <h2>
            {includedEbooks.length} manuels complets réunis ({product.price} au
            lieu de {product.regularPrice})
          </h2>
          <div className={styles.includedBooksGrid}>
            {includedEbooks.map((ebook) => (
              <article key={ebook.slug} className={styles.includedBookCard}>
                <div className={styles.includedBookHead}>
                  <div className={styles.includedBookThumb}>
                    <Image
                      src={ebook.image}
                      alt={ebook.alt}
                      fill
                      sizes="140px"
                    />
                  </div>
                  <div>
                    <h3>
                      <Link href={`/boutique/${ebook.slug}`}>
                        {ebook.title}
                      </Link>
                    </h3>
                    <p className={styles.includedBookValue}>
                      Valeur à l’unité : {ebook.price}
                    </p>
                  </div>
                </div>
                <p style={{ margin: 0, fontSize: 13 }}>{ebook.lead}</p>
                <ul className={styles.includedMiniChapters}>
                  {ebook.chapters.map((chapter) => (
                    <li key={chapter}>{chapter}</li>
                  ))}
                </ul>
                <Link
                  className={styles.detailLink}
                  href={`/boutique/${ebook.slug}`}
                >
                  Voir la fiche individuelle
                  <ArrowRight size={13} aria-hidden="true" />
                </Link>
              </article>
            ))}
          </div>
        </section>
      )}

      {matchingPacks.length > 0 && (
        <section className={styles.upsellBanner}>
          <p className="eyebrow">ÉCONOMISEZ AVEC UN PACK</p>
          <h2>Ce guide est inclus dans nos packs à tarif réduit</h2>
          <p style={{ margin: 0, fontSize: 14 }}>
            Si vous préparez plusieurs aspects de votre autonomie, les packs
            regroupent plusieurs manuels PDF jusqu’à −24 %.
          </p>
          <div className={styles.upsellGrid}>
            {matchingPacks.map((pack) => (
              <article key={pack.slug} className={styles.upsellItem}>
                <span className="eyebrow" style={{ marginBottom: 0 }}>
                  {pack.badge}
                </span>
                <h3>{pack.title}</h3>
                <p style={{ margin: 0, fontSize: 13 }}>{pack.subtitle}</p>
                <div className={styles.priceRow}>
                  <span className={styles.priceCurrent} style={{ fontSize: 24 }}>
                    {pack.price}
                  </span>
                  <span className={styles.priceRegular}>
                    {pack.regularPrice}
                  </span>
                </div>
                <Link
                  className={styles.detailLink}
                  href={`/boutique/${pack.slug}`}
                >
                  Découvrir {pack.title}
                  <ArrowRight size={13} aria-hidden="true" />
                </Link>
              </article>
            ))}
          </div>
        </section>
      )}

      {otherPack && (
        <section className={styles.upsellBanner}>
          <p className="eyebrow">AUTRE FORMAT DE PACK</p>
          <h2>Comparer avec {otherPack.title}</h2>
          <p style={{ margin: "0 0 14px", fontSize: 14 }}>
            {otherPack.description}
          </p>
          <Link
            className={styles.detailLink}
            href={`/boutique/${otherPack.slug}`}
          >
            Voir {otherPack.title} ({otherPack.price} au lieu de{" "}
            {otherPack.regularPrice})
            <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </section>
      )}

      <section className={styles.simulatorsStrip}>
        <p className="eyebrow">OUTILS GRATUITS ASSOCIÉS</p>
        <h2 style={{ fontSize: 24, marginBottom: 8 }}>
          Chiffrez vos besoins avant de vous équiper
        </h2>
        <p style={{ margin: 0, fontSize: 13 }}>
          Les simulateurs gratuits d’EcoVanLife complètent directement les
          méthodes présentées dans ce guide.
        </p>
        <div className={styles.simulatorsList}>
          {product.relatedSimulators.map((simSlug) => {
            const sim = simulators[simSlug];
            return (
              <Link
                key={simSlug}
                href={sim.href}
                className={styles.simulatorPill}
              >
                <strong>Simulateur {sim.name}</strong>
                <span>{sim.description}</span>
              </Link>
            );
          })}
        </div>
      </section>

      {otherEbooks.length > 0 && (
        <section>
          <div className={styles.sectionHeader}>
            <div>
              <p className="eyebrow">CONTINUER LA LECTURE</p>
              <h2>Les autres guides de la collection</h2>
            </div>
            <Link className={styles.detailLink} href="/boutique">
              Toute la boutique
              <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>
          <div className={styles.ebooksGrid} style={{ gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))" }}>
            {otherEbooks.map((ebook) => (
              <article key={ebook.slug} className={styles.ebookCard}>
                <Link
                  href={`/boutique/${ebook.slug}`}
                  className={styles.ebookCoverLink}
                >
                  <Image
                    src={ebook.image}
                    alt={ebook.alt}
                    fill
                    sizes="(max-width: 600px) 88vw, 30vw"
                  />
                </Link>
                <p className="eyebrow">EBOOK · {ebook.price}</p>
                <h3>
                  <Link href={`/boutique/${ebook.slug}`}>{ebook.title}</Link>
                </h3>
                <p>{ebook.description}</p>
                <Link
                  className={styles.detailLink}
                  href={`/boutique/${ebook.slug}`}
                >
                  Voir la fiche
                  <ArrowRight size={13} aria-hidden="true" />
                </Link>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
