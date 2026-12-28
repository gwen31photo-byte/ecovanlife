import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { Electricity, Solar, Water, FuelCost, Weight, Night, Heating } from "../../guide-tools";
import { simulators, type SimulatorSlug } from "../../simulators";
import { SimulatorGearBox } from "@/components/simulator-gear";
import { siteUrl } from "@/content/site";
import styles from "../../simulators.module.css";

const tools = {
  electricite: Electricity,
  solaire: Solar,
  eau: Water,
  carburant: FuelCost,
  poids: Weight,
  nuit: Night,
  chauffage: Heating,
} satisfies Record<SimulatorSlug, React.ComponentType>;

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(simulators).map((slug) => ({ slug }));
}

async function getSlug(params: Props["params"]) {
  const { slug } = await params;
  if (!Object.hasOwn(simulators, slug)) notFound();
  return slug as SimulatorSlug;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const simulator = simulators[await getSlug(params)];
  const ogImages = [
    {
      url: simulator.ogImage,
      width: 1200,
      height: 630,
      alt: simulator.ogAlt,
    },
  ];
  return {
    title: simulator.seoTitle,
    description: simulator.seoDescription,
    alternates: { canonical: simulator.href },
    openGraph: {
      type: "website",
      locale: "fr_FR",
      siteName: "EcoVanLife",
      url: simulator.href,
      title: `${simulator.seoTitle} | EcoVanLife`,
      description: simulator.seoDescription,
      images: ogImages,
    },
    twitter: {
      card: "summary_large_image",
      title: `${simulator.seoTitle} | EcoVanLife`,
      description: simulator.seoDescription,
      images: [simulator.ogImage],
    },
  };
}

export default async function SimulatorPage({ params }: Props) {
  const slug = await getSlug(params);
  const simulator = simulators[slug];
  const Tool = tools[slug];
  const pageUrl = `${siteUrl}${simulator.href}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        name: `${simulator.seoTitle} — EcoVanLife`,
        description: simulator.seoDescription,
        url: pageUrl,
        applicationCategory: "UtilitiesApplication",
        operatingSystem: "Any",
        inLanguage: "fr-FR",
        isAccessibleForFree: true,
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "EUR",
        },
        publisher: {
          "@type": "Organization",
          name: "EcoVanLife",
          url: siteUrl,
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Accueil", item: siteUrl },
          { "@type": "ListItem", position: 2, name: "Guides & Simulateurs", item: `${siteUrl}/guides` },
          { "@type": "ListItem", position: 3, name: `Simulateur ${simulator.name}`, item: pageUrl },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: simulator.faq.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.answer,
          },
        })),
      },
    ],
  };

  return (
    <section className={`section ${styles.detail}`} aria-labelledby="simulator-title">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Link className={styles.back} href="/guides#simulateurs">
        <ArrowLeft size={18} aria-hidden="true" />
        Retour aux simulateurs
      </Link>
      <h1 id="simulator-title" className={styles.illustratedTitle}>
        {simulator.name}
        <Image
          className={styles.titleThumbnail}
          src={`/images/illustrations-simulateurs/${slug}.webp`}
          alt=""
          width={960}
          height={540}
          sizes="(max-width: 540px) 92px, 130px"
        />
      </h1>
      <Tool />
      <SimulatorGearBox slug={slug} />
      <p className="tools-source">
        Méthode EcoVanLife : tables d’ensoleillement France, marge batterie ×
        1,3, prix carburant au 5 novembre 2026.
      </p>

      <section className={styles.faqSection} aria-labelledby="simulator-faq-title">
        <h2 id="simulator-faq-title">Questions fréquentes</h2>
        <div className={styles.faqList}>
          {simulator.faq.map((item) => (
            <details key={item.question} className={styles.faqItem}>
              <summary>{item.question}</summary>
              <p>{item.answer}</p>
            </details>
          ))}
        </div>
      </section>

      <nav className={styles.relatedSection} aria-labelledby="related-simulators-title">
        <h2 id="related-simulators-title">Aller plus loin avant de partir</h2>
        <ul className={styles.relatedGrid}>
          {simulator.related.map((relatedSlug) => {
            const rel = simulators[relatedSlug];
            return (
              <li key={rel.href}>
                <Link className={styles.card} href={rel.href}>
                  <h3>Simulateur {rel.name}</h3>
                  <ArrowUpRight className={styles.arrow} size={18} aria-hidden="true" />
                  <p>{rel.description}</p>
                </Link>
              </li>
            );
          })}
        </ul>
        <p className={styles.relatedGuidesLink}>
          Retrouvez aussi nos{" "}
          <Link href="/guides">3 guides PDF gratuits sans inscription</Link>.
        </p>
      </nav>
    </section>
  );
}
