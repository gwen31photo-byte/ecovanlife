import type { Metadata } from "next";
import { shopUrl } from "@/content/ebooks";
import { siteUrl } from "@/content/site";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { PageIntro, SectionHeading } from "@/components/ui";
import { Newsletter } from "@/components/newsletter";
import { newsletterEnabled } from "@/content/features";
import { freeEbooks } from "@/content/free-ebooks";
import { practicalGuides } from "@/content/guides-pratiques";
import { simulators, type SimulatorSlug } from "./simulators";
import styles from "./simulators.module.css";

const illustrationAlts = {
  electricite: "Batterie et tableau électrique dans un van aménagé.",
  solaire: "Panneaux solaires sur le toit d’un van face aux montagnes.",
  eau: "Réservoirs d’eau et tuyaux sous l’évier du van.",
  carburant: "Pistolet de la pompe engagé dans le réservoir du van.",
  poids: "Van aménagé sur une plateforme de pesée.",
  nuit: "Van éclairé au bord d’un lac sous la lune.",
  chauffage: "Chauffage installé au pied du lit dans un van.",
} satisfies Record<SimulatorSlug, string>;

export const metadata: Metadata = {
  title: "7 simulateurs vanlife gratuits & 3 guides PDF",
  description:
    "Calculez électricité, solaire, eau, carburant, poids, chauffage et heure d'arrivée en van. 7 simulateurs gratuits et 3 guides PDF sans inscription.",
  alternates: { canonical: "/guides" },
  openGraph: {
    type: "website",
    locale: "fr_FR",
    siteName: "EcoVanLife",
    url: "/guides",
    title: "7 simulateurs vanlife gratuits & 3 guides PDF | EcoVanLife",
    description:
      "Calculez électricité, solaire, eau, carburant, poids, chauffage et heure d'arrivée en van. 7 simulateurs gratuits et 3 guides PDF sans inscription.",
    images: [
      {
        url: "/images/social/accueil-ecovanlife.png",
        width: 1200,
        height: 630,
        alt: "7 simulateurs vanlife gratuits et 3 guides PDF EcoVanLife.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "7 simulateurs vanlife gratuits & 3 guides PDF | EcoVanLife",
    description:
      "7 simulateurs vanlife gratuits et 3 guides PDF illustrés sans inscription.",
    images: ["/images/social/accueil-ecovanlife.png"],
  },
};

export default function Page() {
  const simulatorSlugs = Object.keys(simulators) as SimulatorSlug[];
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "7 simulateurs vanlife gratuits & 3 guides PDF — EcoVanLife",
    description:
      "Sept simulateurs gratuits pour préparer son départ en van (électricité, solaire, eau, carburant, poids, nuit, chauffage) et trois guides PDF gratuits sans inscription.",
    url: `${siteUrl}/guides`,
    inLanguage: "fr-FR",
    mainEntity: {
      "@type": "ItemList",
      itemListElement: simulatorSlugs.map((slug, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: `Simulateur ${simulators[slug].name}`,
        url: `${siteUrl}${simulators[slug].href}`,
      })),
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <PageIntro
        eyebrow="GUIDES & EBOOKS"
        title="Calculer avant de partir."
        description="Sept simulateurs pour l’électricité, le solaire, l’eau, le carburant, le poids, l’heure de retour au camp et le chauffage. Trois guides illustrés sont téléchargeables gratuitement."
        showDemoNote={false}
      />
      <section className={`section ${styles.directory}`} id="simulateurs" aria-labelledby="simulators-title">
        <h2 id="simulators-title">7 simulateurs gratuits</h2>
        <ul className={styles.cards}>
          {simulatorSlugs.map((slug) => {
            const { name, anchor, href, description } = simulators[slug];

            return (
              <li key={href} id={anchor}>
                <Link className={styles.card} href={href}>
                  <div className={styles.illustration}>
                    <Image
                      src={`/images/illustrations-simulateurs/${slug}.webp`}
                      alt={illustrationAlts[slug]}
                      fill
                      sizes="(max-width: 540px) 90vw, (max-width: 850px) 42vw, (max-width: 1600px) 28vw, 442px"
                    />
                  </div>
                  <h3>{name}</h3>
                  <ArrowUpRight className={styles.arrow} size={19} aria-hidden="true" />
                  <p>{description}</p>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
      <section className="section listing" id="budget-vanlife" aria-labelledby="practical-guides-title">
        <SectionHeading eyebrow="NOUVEAU · GRATUIT" title="Application Budget Vanlife & guides pratiques" />
        <p>
          <Link href="/guides/budget-vanlife" className="free-guide-download" style={{ fontWeight: 600 }}>
            Ouvrir l’application Budget Vanlife (cinq questions, vos chiffres)
          </Link>
        </p>
        <div className="free-guides">
          {practicalGuides.map((guide) => (
            <article key={guide.href}>
              <p className="eyebrow">{guide.eyebrow}</p>
              <h2 id={guide.slug === "budget-vanlife" ? "practical-guides-title" : undefined}>
                <Link href={guide.href}>{guide.title}</Link>
              </h2>
              <p>{guide.description}</p>
              <p className="demo-note">Lecture : {guide.readingTime}</p>
              <Link className="free-guide-download" href={guide.href}>
                {guide.slug === "budget-vanlife" ? "Lancer le calculateur" : "Lire le guide"}
              </Link>
            </article>
          ))}
        </div>
        <p className="demo-note">
          Vous cherchez du matériel ?{" "}
          <Link href="/equipement" style={{ textDecoration: "underline" }}>
            Voir notre sélection d&apos;équipement
          </Link>
          .
        </p>
      </section>
      <section className="section listing">
        <SectionHeading eyebrow="À EMPORTER" title="Ebooks gratuits" />
        <div className="free-guides">
          {freeEbooks.map((ebook) => (
            <article key={ebook.href}>
              <div className="free-guide-cover">
                <Image
                  src={ebook.image}
                  alt={ebook.alt}
                  fill
                  sizes="(max-width: 800px) 88vw, 30vw"
                />
              </div>
              <p className="eyebrow">EBOOK · GRATUIT</p>
              <h2>{ebook.title}</h2>
              <p>{ebook.description}</p>
              <a className="free-guide-download" href={ebook.href} download={ebook.fileName}>
                Télécharger le PDF
              </a>
            </article>
          ))}
        </div>
        <p className="demo-note centered">
          Trois PDF gratuits, sans inscription. Retrouvez nos 4 guides complets
          et nos 2 packs dans{" "}
          <Link href={shopUrl} style={{ textDecoration: "underline" }}>
            la boutique EcoVanLife
          </Link>
          .
        </p>
      </section>
      {newsletterEnabled && <Newsletter />}
    </>
  );
}
