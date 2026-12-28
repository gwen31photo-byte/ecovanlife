import type { Metadata } from "next";
import Link from "next/link";
import { siteUrl } from "@/content/site";
import { PageIntro } from "@/components/ui";
import { Newsletter } from "@/components/newsletter";
import { BudgetVanlifeCalculator } from "@/components/budget-vanlife-calculator";
import { newsletterEnabled } from "@/content/features";

const PAGE_PATH = "/guides/budget-vanlife";

export const metadata: Metadata = {
  title: "Calculateur Budget Vanlife : combien coûte un voyage en van ?",
  description:
    "Estimez votre budget vanlife en 5 questions (jour, semaine, voyage), comparez avec nos chiffres réels en VW T4 à deux (< 40 €/jour).",
  alternates: { canonical: PAGE_PATH },
  openGraph: {
    type: "article",
    locale: "fr_FR",
    siteName: "EcoVanLife",
    url: PAGE_PATH,
    title: "Calculateur Budget Vanlife : voyager à deux pour moins de 40 €/jour | EcoVanLife",
    description:
      "Calculateur interactif en 5 questions et retour d'expérience réel en VW T4 à deux.",
    images: [
      {
        url: "/images/social/accueil-ecovanlife.png",
        width: 1200,
        height: 630,
        alt: "Calculateur Budget Vanlife — EcoVanLife.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Calculateur Budget Vanlife (< 40 €/jour à deux) | EcoVanLife",
    description: "Estimez votre voyage en van en 5 questions.",
    images: ["/images/social/accueil-ecovanlife.png"],
  },
};

const affiliateLinks = [
  {
    name: "Campingaz Camp Bistro 3 (2 200 W)",
    role: "Réchaud gaz compact 1 brûleur sur cartouche CP250",
    href: "https://www.amazon.fr/dp/B09KNQL782?tag=gwen02a-21",
  },
  {
    name: "Alpicool K25 (25 L, 12 V)",
    role: "Glacière à compression 12 V sobre en Wh",
    href: "https://www.amazon.fr/dp/B08HMLNN91?tag=gwen02a-21",
  },
  {
    name: "Bidon d'eau potable 20 L sans BPA à robinet métal",
    role: "Stockage d'eau simple sans pompe électrique (fabriqué en UE)",
    href: "https://www.amazon.fr/dp/B0CPWJ32YB?tag=gwen02a-21",
  },
  {
    name: "Katadyn BeFree AC 1,0 L",
    role: "Filtre à eau portable compact avec charbon actif",
    href: "https://www.amazon.fr/dp/B0DT99W4MK?tag=gwen02a-21",
  },
];

export default function BudgetVanlifeGuidePage() {
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      name: "Calculateur Budget Vanlife — EcoVanLife",
      applicationCategory: "TravelApplication",
      operatingSystem: "All",
      isAccessibleForFree: true,
      inLanguage: "fr-FR",
      url: `${siteUrl}${PAGE_PATH}`,
      description:
        "Calculateur gratuit en 5 questions pour estimer le budget journalier, hebdomadaire et total d'un voyage en van, fourgon ou camping-car.",
      offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
    },
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: "Budget Vanlife : calculateur interactif et chiffres réels (< 40 €/jour à deux)",
      description:
        "Calculateur interactif en 5 questions, retour d'expérience chiffré d'un VW T4 aménagé à deux et repères datés.",
      inLanguage: "fr-FR",
      mainEntityOfPage: `${siteUrl}${PAGE_PATH}`,
      author: { "@type": "Organization", name: "EcoVanLife", url: siteUrl },
      publisher: { "@type": "Organization", name: "EcoVanLife", url: siteUrl },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Accueil", item: siteUrl },
        { "@type": "ListItem", position: 2, name: "Guides", item: `${siteUrl}/guides` },
        { "@type": "ListItem", position: 3, name: "Budget Vanlife", item: `${siteUrl}${PAGE_PATH}` },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: [
        {
          "@type": "Question",
          name: "Combien coûte réellement un voyage en van à deux par jour ?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Avec un van compact déjà payé (type VW T4), en roulant sans autoroute, en cuisinant au van et en alternant stationnement gratuit autorisé et un camping simple un jour sur trois, le budget de route observé reste sous les 40 €/jour à deux (hors entretien annuel de 600 à 1 000 €/an).",
          },
        },
        {
          "@type": "Question",
          name: "Mes réponses dans le calculateur sont-elles envoyées quelque part ?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Non. Le calcul se fait entièrement dans votre navigateur et aucune donnée n'est envoyée sur un serveur.",
          },
        },
        {
          "@type": "Question",
          name: "Quel budget annuel prévoir pour l'entretien d'un van compact ?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Comptez environ 600 à 1 000 €/an pour les révisions, pièces d'usure (pneus, freins), contrôle technique et petits imprévus, à garder à part du budget de route quotidien.",
          },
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
      <PageIntro
        eyebrow="CALCULATEUR & GUIDE · BUDGET VANLIFE"
        title="Combien coûte vraiment votre voyage en van ?"
        description="Estimez votre budget en 5 questions, comparez avec notre retour d'expérience réel en VW T4 à deux (< 40 €/jour)."
        showDemoNote={false}
      />

      <div className="section" style={{ paddingTop: 20 }}>
        <BudgetVanlifeCalculator />
      </div>

      <article className="section" style={{ paddingTop: 20 }}>
        <h2>1. Les chiffres réels d’un voyage à deux en VW T4</h2>
        <p>
          Sur un van compact déjà payé (sans crédit ni location), le budget de route observé à deux reste{" "}
          <strong>sous les 40 € par jour</strong> en voyageant sobrement :
        </p>
        <ul>
          <li><strong>Carburant</strong> : environ 15 à 20 € / jour (itinérance douce, hors autoroute).</li>
          <li><strong>Alimentation</strong> : environ 10 € / jour à deux en cuisinant au van.</li>
          <li><strong>Assurance lissée</strong> : environ 1,50 € / jour.</li>
          <li><strong>Nuits &amp; services</strong> : un camping pas cher un jour sur trois (eau, vidange, douches) et stationnement gratuit autorisé les autres nuits.</li>
          <li><strong>Entretien annuel véhicule (hors budget journalier)</strong> : 600 à 1 000 € / an pour les révisions, pièces d’usure et imprévus.</li>
        </ul>

        <h2>2. Repères datés par poste (sources 2026)</h2>
        <p>
          Les paramètres par défaut du calculateur s’appuient sur les repères relevés fin 2026 (paramètres
          calculateur du 19 novembre 2026 et relevé gazole national du 24 septembre 2026) :
        </p>
        <ul>
          <li><strong>Carburant aux 100 km</strong> : 16,74 € à 7 L/100, 21,52 € à 9 L/100, 26,30 € à 11 L/100 (base 2,391 €/L au 24 sept. 2026 ; paramètre calculateur 2,12 €/L au 19 nov. 2026). Autoroute : +7,3 c€/L et ~0,12 €/km de péage classe 1.</li>
          <li><strong>Nuits</strong> : 0 € en stationnement autorisé (sans camper), ~13,62 € en aire de services, ~21,58 € en camping basse saison, ~38 € en haute saison.</li>
          <li><strong>Eau</strong> : 5 à 8 L/jour sans douche à bord, 15 à 20 L/jour avec douche.</li>
          <li><strong>Provision kilométrique &amp; contrôle technique</strong> : ~0,04 €/km et ~86,19 € tous les deux ans.</li>
        </ul>

        <h2>3. Équipements sobres pour garder un budget maîtrisé</h2>
        <p>
          <em>
            Liens affiliés Amazon : en tant que Partenaire Amazon, EcoVanLife réalise un bénéfice sur les
            achats remplissant les conditions requises. Aucun prix n’est figé sur cette page.
          </em>
        </p>
        <ul>
          {affiliateLinks.map((item) => (
            <li key={item.href}>
              <a href={item.href} target="_blank" rel="sponsored nofollow noopener">
                {item.name}
              </a>{" "}
              — {item.role} (voir le prix actuel sur Amazon).
            </li>
          ))}
        </ul>

        <p>
          Voir aussi : <Link href="/guides/equiper-son-van-budget">3 setups van chiffrés</Link> ·{" "}
          <Link href="/equipement">Notre page Équipement</Link> ·{" "}
          <Link href="/guides">Tous les guides et simulateurs</Link>
        </p>
      </article>

      {newsletterEnabled && <Newsletter />}
    </>
  );
}
