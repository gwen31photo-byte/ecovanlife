import type { Metadata } from "next";
import Link from "next/link";
import { siteUrl } from "@/content/site";
import { PageIntro } from "@/components/ui";
import { Newsletter } from "@/components/newsletter";
import { AmazonPartnerNote } from "@/components/amazon-partner-note";
import { newsletterEnabled } from "@/content/features";
import { paidLinksLabel } from "@/content/amazon-disclosure";
import articleStyles from "../guide-article.module.css";

const PAGE_PATH = "/guides/equiper-son-van-budget";

export const metadata: Metadata = {
  title: "3 setups van chiffrés : budget, poids et autonomie réelle",
  description:
    "Comparez 3 configurations van & fourgon chiffrées en ordres de grandeur budget, kilos (PTAC) et wattheures — du week-end minimaliste au 4 saisons — avant d'acheter.",
  alternates: { canonical: PAGE_PATH },
  openGraph: {
    type: "article",
    locale: "fr_FR",
    siteName: "EcoVanLife",
    url: PAGE_PATH,
    title: "3 setups van chiffrés : budget, poids et autonomie réelle | EcoVanLife",
    description:
      "Comparez 3 configurations sobres — minimaliste amovible, van 3 saisons et fourgon 4 saisons — en budget, poids PTAC et Wh/jour.",
    images: [
      {
        url: "/images/social/simulateur-electricite.png",
        width: 1200,
        height: 630,
        alt: "3 setups van chiffrés — budget, poids et autonomie réelle EcoVanLife.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "3 setups van chiffrés : budget, poids et autonomie réelle | EcoVanLife",
    description: "3 configurations van & fourgon comparées en budget, kilos et wattheures.",
    images: ["/images/social/simulateur-electricite.png"],
  },
};

export default function EquiperSonVanBudgetPage() {
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: "Équiper son van sans se ruiner : 3 setups chiffrés",
      description:
        "Comparatif de 3 architectures d'autonomie vanlife (minimaliste amovible, 3 saisons, 4 saisons) en ordres de grandeur budget, poids PTAC et Wh/jour.",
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
        { "@type": "ListItem", position: 3, name: "3 setups van chiffrés", item: `${siteUrl}${PAGE_PATH}` },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: [
        {
          "@type": "Question",
          name: "Combien recharge un chargeur DC-DC 30 A en roulant ?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Deux heures de route avec un chargeur DC-DC 12/12 V 30 A permettent de recharger environ 650 à 700 Wh dans la batterie auxiliaire, ce qui sécurise l'autonomie même sous la pluie ou en hiver.",
          },
        },
        {
          "@type": "Question",
          name: "Pourquoi privilégier une batterie LiFePO4 plutôt qu'une AGM en van ?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Une batterie AGM 100 Ah pèse environ 30 kg pour environ 50 Ah réellement utilisables, contre environ 11 kg et ~90 Ah utilisables pour une LiFePO4 100 Ah (avec protection basse température indispensable sous 0 °C).",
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
        eyebrow="GUIDE PRATIQUE · ÉQUIPEMENT & AUTONOMIE"
        title="Équiper son van sans se ruiner : 3 setups chiffrés."
        description="Ordres de grandeur budgétaires (repères fin 2026 hors bois, visserie et isolation), poids à vide (PTAC) et autonomie réelle en Wh/jour."
        showDemoNote={false}
      />

      <article className="section">
        <h2>Setup 1 — Van minimaliste 100 % amovible (week-ends &amp; courts séjours)</h2>
        <ul>
          <li><strong>Ordre de grandeur matériel (fin 2026)</strong> : ~580 à 760 € (hors glacière).</li>
          <li><strong>Poids estimé</strong> : ~14 kg à vide — zéro perçage carrosserie, démontable en 5 minutes.</li>
          <li><strong>Autonomie visée</strong> : ~350 à 500 Wh/jour (station portable ~768 Wh, panneau pliable 100–200 W, jerrican 20 L sans BPA).</li>
        </ul>
        <p className={articleStyles.paidLinks}>{paidLinksLabel}</p>
        <ul>
          <li>
            <strong>Référence vérifiée</strong> :{" "}
            <a href="https://www.amazon.fr/dp/B0BFQD5RMJ?tag=gwen02a-21" target="_blank" rel="sponsored nofollow noopener">
              EcoFlow RIVER 2 Pro (768 Wh, LiFePO4)
            </a>{" "}
            — voir le prix actuel sur Amazon.
          </li>
        </ul>

        <h2>Setup 2 — Van sobre 3 saisons (le meilleur équilibre budget / autonomie)</h2>
        <ul>
          <li><strong>Ordre de grandeur matériel (fin 2026)</strong> : ~1 380 à 1 680 €.</li>
          <li><strong>Poids estimé</strong> : ~46 à 48 kg à vide.</li>
          <li><strong>Autonomie visée</strong> : ~750 à 1 000 Wh/jour (LiFePO4 100 Ah = 1 280 Wh, DC-DC 30 A rechargeant ~650–700 Wh en 2 h de route, solaire 150–200 Wc + MPPT, glacière compression 12 V, 2 jerricans 20 L, sécurité bord).</li>
        </ul>
        <p className={articleStyles.paidLinks}>{paidLinksLabel}</p>
        <ul>
          <li>
            <strong>Références vérifiées</strong> :{" "}
            <a href="https://www.amazon.fr/dp/B0D5GQX52F?tag=gwen02a-21" target="_blank" rel="sponsored nofollow noopener">
              ECO-WORTHY LiFePO4 12 V 100 Ah Bluetooth Basse Température
            </a>{" "}
            ·{" "}
            <a href="https://www.amazon.fr/dp/B086Q8YNJZ?tag=gwen02a-21" target="_blank" rel="sponsored nofollow noopener">
              Victron Energy Orion-Tr Smart 12/12 V 30 A
            </a>{" "}
            (voir les prix actuels sur Amazon).
          </li>
        </ul>

        <h2>Setup 3 — Fourgon autonome 4 saisons &amp; télétravail</h2>
        <ul>
          <li><strong>Ordre de grandeur matériel (fin 2026)</strong> : ~2 600 à 3 150 € (hors convertisseur 230 V).</li>
          <li><strong>Poids estimé</strong> : ~82 kg à vide (à surveiller de près vis-à-vis du PTAC).</li>
          <li><strong>Autonomie visée</strong> : ~1 400 à 1 900 Wh/jour (LiFePO4 200 Ah = 2 560 Wh protégée sous 0 °C, DC-DC 30–50 A, 300 Wc solaire + MPPT, chauffage diesel 2 kW, réfrigérateur compression 45–50 L).</li>
        </ul>
        <p className={articleStyles.paidLinks}>{paidLinksLabel}</p>
        <ul>
          <li>
            <strong>Référence sécurité vérifiée (Setups 2 &amp; 3)</strong> :{" "}
            <a href="https://www.amazon.fr/dp/B0FDL31LVR?tag=gwen02a-21" target="_blank" rel="sponsored nofollow noopener">
              Détecteur de CO FireAngel FA6812-EUX10 (EN 50291-1 &amp; EN 50291-2)
            </a>{" "}
            — voir le prix actuel sur Amazon.
          </li>
        </ul>

        <h2>Vérifiez vos propres chiffres avant d’acheter</h2>
        <ul>
          <li><Link href="/guides/simulateurs/electricite">Simulateur Électricité 12 V</Link></li>
          <li><Link href="/guides/simulateurs/solaire">Simulateur Solaire</Link></li>
          <li><Link href="/guides/simulateurs/poids">Simulateur Poids &amp; PTAC</Link></li>
          <li><Link href="/guides/simulateurs/chauffage">Simulateur Chauffage hiver</Link></li>
          <li><Link href="/guides/budget-vanlife">Application Budget Vanlife</Link></li>
          <li><Link href="/equipement">Toutes nos sélections Équipement</Link></li>
        </ul>
      </article>

      {newsletterEnabled && <Newsletter />}
      <AmazonPartnerNote />
    </>
  );
}
