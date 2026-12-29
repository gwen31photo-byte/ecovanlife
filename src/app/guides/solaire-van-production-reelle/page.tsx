import type { Metadata } from "next";
import Link from "next/link";
import { siteUrl } from "@/content/site";
import { PageIntro } from "@/components/ui";
import { Newsletter } from "@/components/newsletter";
import { newsletterEnabled } from "@/content/features";
import styles from "../guide-article.module.css";

const PAGE_PATH = "/guides/solaire-van-production-reelle";
const OG_IMAGE = "/images/social/accueil-ecovanlife.png";

export const metadata: Metadata = {
  title: "Solaire en van : la production réelle, été comme hiver",
  description:
    "Pourquoi un panneau de 100 W donne rarement 100 W, un tableau de potentiel théorique par saison, panneau fixe sur le toit ou panneau mobile, et la recharge en roulant l’hiver.",
  alternates: { canonical: PAGE_PATH },
  openGraph: {
    type: "article",
    locale: "fr_FR",
    siteName: "EcoVanLife",
    url: PAGE_PATH,
    title: "Solaire en van : la production réelle, été comme hiver | EcoVanLife",
    description:
      "Puissance crête, saisons, pose du panneau et recharge en roulant : des repères pour un van, à lire avec le simulateur solaire.",
    images: [
      {
        url: OG_IMAGE,
        width: 1200,
        height: 630,
        alt: "Logo EcoVanLife représentant un van rouge devant un paysage de montagnes et de sapins.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Solaire en van : la production réelle, été comme hiver | EcoVanLife",
    description:
      "Pourquoi 100 W donnent rarement 100 W, et comment lire l’énergie produite selon la saison.",
    images: [OG_IMAGE],
  },
};

export default function SolaireVanProductionReellePage() {
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: "Solaire en van : la production réelle, été comme hiver",
      description:
        "Guide pratique sur la production solaire d’un van : puissance crête, tableau saisonnier théorique, pose du panneau et recharge en roulant.",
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
        {
          "@type": "ListItem",
          position: 3,
          name: "Solaire en van : la production réelle",
          item: `${siteUrl}${PAGE_PATH}`,
        },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: [
        {
          "@type": "Question",
          name: "Pourquoi un panneau de 100 W donne-t-il rarement 100 W en van ?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "La puissance crête est mesurée en laboratoire à 1 000 W/m² et 25 °C. En France, la puissance dépasse rarement 80 % de la puissance crête. L’ombre, les salissures, les câbles, le stockage et l’énergie non utilisée quand la batterie est pleine réduisent encore l’énergie réellement disponible.",
          },
        },
        {
          "@type": "Question",
          name: "Le tableau de ce guide donne-t-il l’énergie réellement produite par le panneau ?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Non. Il indique un potentiel théorique avant pertes, en wattheures par jour, pour 100 Wc à plat. La production réelle est inférieure. Pour une estimation tenant compte des pertes, utilisez le simulateur solaire EcoVanLife.",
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
        eyebrow="GUIDE PRATIQUE · SOLAIRE"
        title="Solaire en van : la production réelle, été comme hiver."
        description="La puissance inscrite sur le panneau n’est pas l’énergie récupérée dans la journée. Des repères de saison, de pose et de recharge en roulant, à lire avec le simulateur solaire."
        showDemoNote={false}
      />

      <article className={`section ${styles.article}`}>
        <p>
          Un panneau solaire aide un van à rester autonome, surtout lorsque le
          véhicule est à l’arrêt. La puissance crête de l’étiquette, elle, ne
          dit pas combien de wattheures vous récupérerez vraiment dans la
          journée. Pour une estimation mois par mois, ville par ville, ouvrez
          le{" "}
          <Link href="/guides/simulateurs/solaire">simulateur Solaire</Link>.
        </p>
        <p>
          Avant d’acheter, estimez d’abord votre besoin avec le{" "}
          <Link href="/guides/simulateurs/electricite">simulateur Électricité</Link>
          . Si vous voulez aussi situer le coût du véhicule et du voyage, le
          calculateur{" "}
          <Link href="/guides/budget-vanlife">Budget Vanlife</Link> compare ce
          budget à un logement, à partir de montants que vous pouvez modifier.
        </p>

        <p className={styles.disclosure}>
          <em>
            Mention transparence : Liens affiliés Amazon — en tant que Partenaire Amazon, EcoVanLife
            réalise un bénéfice sur les achats remplissant les conditions requises, sans aucun surcoût pour
            vous. Aucun prix produit n’est figé sur cette page.
          </em>
        </p>

        <h2>Pourquoi un panneau de 100 W donne rarement 100 W</h2>
        <p>
          La puissance crête, notée Wc, est mesurée en laboratoire à
          1 000 W/m² et 25 °C. Sur le toit d’un van, le panneau n’est presque
          jamais dans ces conditions. En France, la puissance dépasse rarement
          80 % de la puissance crête.
        </p>
        <p>
          D’autres pertes s’ajoutent ensuite : l’ombre, les salissures, les
          câbles, le stockage, et l’énergie non utilisée quand la batterie est
          déjà pleine. Le tableau plus bas s’arrête au potentiel théorique,
          avant ces pertes. Pour une estimation qui en tient compte, ouvrez le{" "}
          <Link href="/guides/simulateurs/solaire">simulateur Solaire</Link>.
        </p>

        <h2>Potentiel théorique avant pertes, selon la saison</h2>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <caption>
              Potentiel théorique avant pertes — panneau de 100 Wc à plat, en Wh/j
            </caption>
            <thead>
              <tr>
                <th scope="col">Lieu</th>
                <th scope="col">Avril</th>
                <th scope="col">Juillet</th>
                <th scope="col">Octobre</th>
                <th scope="col">Décembre</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">Lille</th>
                <td>470</td>
                <td>540</td>
                <td>190</td>
                <td>60</td>
              </tr>
              <tr>
                <th scope="row">Bourges</th>
                <td>490</td>
                <td>600</td>
                <td>240</td>
                <td>90</td>
              </tr>
              <tr>
                <th scope="row">Marseille</th>
                <td>570</td>
                <td>740</td>
                <td>320</td>
                <td>160</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className={styles.note}>
          Méthode : moyenne journalière de l’irradiation solaire horizontale,
          réanalyse ERA5 (Copernicus), période 2016–2025, via l’
          <a href="https://open-meteo.com/en/docs/historical-weather-api">
            API d’archives Open-Meteo
          </a>
          . Données météo : Open-Meteo.com (CC BY 4.0), réanalyse ERA5
          Copernicus. Conversion : Wh/j théoriques avant pertes = Wc ×
          irradiation (kWh/m²/j), arrondis à 10 Wh. Exemple pour Lille en
          juillet : 100 × 5,43 = 543 Wh, arrondi à 540 Wh. La production réelle
          est inférieure. Pour 200 Wc à plat, doublez les Wh/j. Pour une
          estimation tenant compte des pertes, utilisez le{" "}
          <Link href="/guides/simulateurs/solaire">simulateur Solaire</Link>.
        </p>
        <p>
          L’écart entre juillet et décembre se lit tout de suite : à Lille,
          l’exemple passe de 540 Wh/j théoriques à 60 Wh/j. Un même panneau ne
          fournit donc pas la même énergie toute l’année. Comparez ensuite
          votre besoin dans le simulateur, plutôt que de dimensionner sur le
          seul mois d’été.
        </p>

        <h2>Panneau fixe sur le toit ou panneau mobile</h2>
        <p>
          Un panneau fixe sur le toit travaille sans manipulation, y compris
          lorsque le van roule ou reste garé. Il reste en général à plat, donc
          moins bien orienté qu’un panneau que l’on peut tourner vers le
          soleil. Un panneau mobile, lui, se range pendant la route et se
          déploie à l’arrêt.
        </p>
        <p>
          Un panneau posé au sol a sa place là où l’on a le droit de
          s’installer. Sur la voie publique, gardez le van en configuration de
          route : une installation extérieure peut être regardée comme du
          camping. Les repères de stationnement et de lieux de nuit sont dans
          le guide{" "}
          <Link href="/guides/bivouac-hors-camping">
            Dormir hors camping
          </Link>
          .
        </p>
        <p>
          Le simulateur distingue notamment un toit plat, une pose légèrement
          inclinée et un pliable calé au soleil. Vous pouvez y comparer ces
          poses sur votre mois de voyage.
        </p>

        <h2>Recharge en roulant l’hiver</h2>
        <p>
          En décembre, le potentiel théorique d’un panneau de 100 Wc à plat
          descend, dans le tableau, à 60 Wh/j à Lille, 90 Wh/j à Bourges et
          160 Wh/j à Marseille, avant pertes. La production réelle est encore
          plus basse. Sur un van qui circule, la recharge depuis l’alternateur
          devient alors un complément utile, sans remplacer le solaire les
          jours d’arrêt.
        </p>
        <p>
          Un chargeur DC-DC limite le courant prélevé et recharge la batterie
          auxiliaire pendant la route. Suivez la notice du matériel et, si
          besoin, faites-le installer par une personne compétente.
        </p>

        <div className={styles.disclosure}>
          <p>
            <em>
              Mention transparence : Liens affiliés Amazon — en tant que Partenaire Amazon, EcoVanLife
              réalise un bénéfice sur les achats remplissant les conditions requises, sans aucun surcoût pour
              vous.
            </em>
          </p>
        </div>

        <h3>Un panneau pliable à orienter vers le soleil</h3>
        <p>
          <a
            href="https://www.amazon.fr/dp/B0F8B8YPJ2?tag=gwen02a-21"
            target="_blank"
            rel="sponsored nofollow noopener"
          >
            Panneau solaire pliable ECO-WORTHY 200 W : voir le prix actuel sur Amazon
          </a>
        </p>
        <p>
          Panneau monocristallin à revêtement ETFE, avec support intégré. Le
          fabricant annonce un rendement de 23 % et une puissance de 200 W
          mesurée en conditions d’essai standard. Plié, il mesure
          64 × 53,2 × 5 cm. Il est livré avec un câble MC4 et un câble 3 en 1
          (XT60, DC7909, DC8020). Avant de le brancher, vérifiez que votre
          station ou votre régulateur accepte la tension, le courant et le
          connecteur du panneau.
        </p>

        <h3>Un régulateur MPPT pour une batterie auxiliaire</h3>
        <p>
          <a
            href="https://www.amazon.fr/dp/B075NQQRPD?tag=gwen02a-21"
            target="_blank"
            rel="sponsored nofollow noopener"
          >
            Régulateur Victron Energy SmartSolar MPPT 75/15 : voir le prix actuel sur Amazon
          </a>
        </p>
        <p>
          Pour batterie 12 V ou 24 V, avec 15 A de courant de charge et le
          Bluetooth intégré. Sur une batterie 12 V, la puissance solaire
          nominale est de 220 W ; au-delà, le régulateur limite la puissance
          absorbée. La tension à vide des panneaux ne doit pas dépasser 75 V,
          ni leur courant de court-circuit 15 A. Selon Victron, quand le ciel
          est nuageux et que la luminosité change sans cesse, un MPPT
          ultrarapide peut récolter jusqu’à 30 % d’énergie de plus qu’un
          régulateur PWM. C’est un maximum annoncé par le fabricant, et l’écart
          réel dépend notamment de la température des cellules.
        </p>

        <h3>Recharger en roulant quand le soleil manque</h3>
        <p>
          <a
            href="https://www.amazon.fr/dp/B086Q8YNJZ?tag=gwen02a-21"
            target="_blank"
            rel="sponsored nofollow noopener"
          >
            Chargeur DC-DC Victron Energy Orion-Tr Smart 12/12-30 A non isolé : voir le prix actuel sur Amazon
          </a>
        </p>
        <p>
          Il recharge la batterie auxiliaire grâce à l’alternateur et reste
          compatible avec les alternateurs intelligents des véhicules Euro 5 et
          Euro 6. Victron indique 30 A et 360 W en continu à 40 °C, soit
          l’ordre de 60 Ah en deux heures de route tant que le chargeur fournit
          son plein courant. La recharge réelle baisse si le chargeur chauffe
          au-delà de 40 °C ou quand la batterie approche de sa pleine charge.
        </p>

        <h2>Estimer votre cas, puis choisir le matériel</h2>
        <p>
          Ouvrez le <Link href="/guides/simulateurs/solaire">simulateur Solaire</Link>{" "}
          avec votre ville, votre mois et la pose envisagée. Croisez le
          résultat avec votre consommation dans le{" "}
          <Link href="/guides/simulateurs/electricite">simulateur Électricité</Link>
          . Les configurations d’équipement sont comparées dans{" "}
          <Link href="/guides/equiper-son-van-budget">3 setups van chiffrés</Link>
          , et des références sont listées sur la page{" "}
          <Link href="/equipement">Équipement</Link>.
        </p>
        <p>
          Si vous dormez souvent hors camping, lisez aussi{" "}
          <Link href="/guides/bivouac-hors-camping">
            Dormir hors camping : autonomie et stationnement responsable
          </Link>
          . Un panneau au sol, une halte de services et le rythme des nuits
          dépendent d’abord du lieu où vous avez le droit de vous arrêter.
        </p>

        <h2>Pour continuer</h2>
        <ul>
          <li>
            <Link href="/guides/simulateurs/solaire">Simulateur Solaire</Link>
          </li>
          <li>
            <Link href="/guides/simulateurs/electricite">Simulateur Électricité 12 V</Link>
          </li>
          <li>
            <Link href="/guides/bivouac-hors-camping">Dormir hors camping</Link>
          </li>
          <li>
            <Link href="/guides/equiper-son-van-budget">3 setups van chiffrés</Link>
          </li>
          <li>
            <Link href="/guides/budget-vanlife">Application Budget Vanlife</Link>
          </li>
          <li>
            <Link href="/equipement">Sélections Équipement</Link>
          </li>
        </ul>

        <h2>Sources</h2>
        <ul className={styles.sources}>
          <li>
            <a href="https://photovoltaique.info/fr/realiser-une-installation/choix-du-materiel/les-onduleurs-photovoltaique/performance-des-onduleurs/">
              Photovoltaique.info — performance et puissance crête
            </a>
          </li>
          <li>
            <a href="https://www.pvsyst.com/help/project-design/results/performance-ratio-pr.html">
              PVsyst — performance ratio et pertes
            </a>
          </li>
          <li>
            <a href="https://open-meteo.com/en/docs/historical-weather-api">
              Open-Meteo — API d’archives météo historiques
            </a>
          </li>
          <li>
            <a href="https://www.victronenergy.com/upload/documents/Datasheet-SmartSolar-charge-controller-MPPT-75-10,-75-15,-100-15,-100-20_48V-EN.pdf">
              Fiche Victron SmartSolar MPPT 75/15
            </a>
          </li>
          <li>
            <a href="https://www.victronenergy.com/upload/documents/White-paper-Which-solar-charge-controller-PWM-or-MPPT.pdf">
              Livre blanc Victron — PWM ou MPPT
            </a>
          </li>
          <li>
            <a href="https://www.victronenergy.fr/upload/documents/Datasheet-Orion-Tr-Smart-DC-DC-chargers-non-isolated-360-400W-FR.pdf">
              Fiche Victron Orion-Tr Smart DC-DC non isolé
            </a>
          </li>
        </ul>
      </article>

      {newsletterEnabled && <Newsletter />}
    </>
  );
}
