import type { Metadata } from "next";
import { siteUrl } from "@/content/site";
import { BudgetVanlifeApp } from "@/components/budget-vanlife/budget-vanlife-app";
import { BudgetVanlifeGear } from "@/components/budget-vanlife/budget-vanlife-gear";
import { BudgetVanlifeGearPlacement } from "@/components/budget-vanlife/budget-vanlife-gear-placement";
import { AmazonPartnerNote } from "@/components/amazon-partner-note";
import gearStyles from "@/components/budget-vanlife/budget-vanlife-gear.module.css";

const PAGE_PATH = "/guides/budget-vanlife";
const TITLE = "Combien coûte vraiment votre vanlife ?";
const DESCRIPTION =
  "Van, fourgon ou profilé : le coût réel face à un loyer. Véhicule, voyage, assurance. Cinq questions, vos chiffres. Gratuit, sans inscription.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: PAGE_PATH },
  manifest: `${PAGE_PATH}/manifest.webmanifest`,
  appleWebApp: {
    capable: true,
    title: "Budget van",
    statusBarStyle: "black-translucent",
  },
  openGraph: {
    type: "website",
    locale: "fr_FR",
    siteName: "EcoVanLife",
    url: PAGE_PATH,
    title: `${TITLE} | EcoVanLife`,
    description: DESCRIPTION,
    images: [
      {
        url: "/images/social/budget-vanlife.png",
        width: 1200,
        height: 630,
        alt: "Budget Vanlife : combien coûte vraiment votre vanlife ? Van rouge et blanc garé dans un paysage verdoyant.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${TITLE} | EcoVanLife`,
    description: DESCRIPTION,
    images: ["/images/social/budget-vanlife.png"],
  },
};

export default function BudgetVanlifeGuidePage() {
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      name: "Budget vanlife — EcoVanLife",
      url: `${siteUrl}${PAGE_PATH}`,
      applicationCategory: "FinanceApplication",
      operatingSystem: "Web",
      inLanguage: "fr-FR",
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
      description:
        "Budget van, fourgon ou camping-car : voyage, véhicule, comparaison avec un logement.",
      publisher: { "@type": "Organization", name: "EcoVanLife", url: siteUrl },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      inLanguage: "fr-FR",
      mainEntity: [
        {
          "@type": "Question",
          name: "Mes réponses sont-elles envoyées quelque part ?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Non. Elles restent sur votre téléphone. Un lien partagé ne contient que les paramètres que vous choisissez d’y mettre.",
          },
        },
        {
          "@type": "Question",
          name: "Le prix d’achat du véhicule est-il obligatoire ?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Non. Vous pouvez le voir à part, ou le répartir sur les nuits. Décochez ce que vous ne voulez pas compter.",
          },
        },
        {
          "@type": "Question",
          name: "Pourquoi comparer à un T2 ?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Parce que « vivre en van, c’est gratuit » est faux. Un T2 type, ou vos vrais loyers, remet le voyage en face d’un logement. Les cases vides se remplacent par vos chiffres.",
          },
        },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Accueil", item: siteUrl },
        {
          "@type": "ListItem",
          position: 2,
          name: "Guides",
          item: `${siteUrl}/guides`,
        },
        {
          "@type": "ListItem",
          position: 3,
          name: "Budget Vanlife",
          item: `${siteUrl}${PAGE_PATH}`,
        },
      ],
    },
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <BudgetVanlifeApp />
      <div id="budget-vanlife-gear-slot" className={`section ${gearStyles.wrap}`}>
        <BudgetVanlifeGear />
      </div>
      <BudgetVanlifeGearPlacement />
      <AmazonPartnerNote />
    </>
  );
}
