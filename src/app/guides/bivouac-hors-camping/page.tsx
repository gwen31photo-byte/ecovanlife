import type { Metadata } from "next";
import Link from "next/link";
import { siteUrl } from "@/content/site";
import { PageIntro } from "@/components/ui";
import { Newsletter } from "@/components/newsletter";
import { newsletterEnabled } from "@/content/features";
import styles from "../guide-article.module.css";

const PAGE_PATH = "/guides/bivouac-hors-camping";

export const metadata: Metadata = {
  title: "Dormir hors camping : autonomie et stationnement responsable",
  description:
    "Stationner n’est pas camper. Où passer la nuit en van, comment gérer l’eau, l’électricité et le monoxyde de carbone, et une check-list avant de partir.",
  alternates: { canonical: PAGE_PATH },
  openGraph: {
    type: "article",
    locale: "fr_FR",
    siteName: "EcoVanLife",
    url: PAGE_PATH,
    title: "Dormir hors camping : autonomie et stationnement responsable | EcoVanLife",
    description:
      "Repères pour stationner un van, choisir un lieu de nuit autorisé, et rester autonome sans transformer l’arrêt en campement.",
    images: [
      {
        url: "/images/social/simulateur-nuit.png",
        width: 1200,
        height: 630,
        alt: "Dormir hors camping en van — autonomie et stationnement responsable EcoVanLife.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Dormir hors camping : autonomie et stationnement responsable | EcoVanLife",
    description:
      "Stationnement, lieux de nuit, eau, électricité et sécurité à bord, pour un van autonome.",
    images: ["/images/social/simulateur-nuit.png"],
  },
};

export default function BivouacHorsCampingPage() {
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: "Dormir hors camping : autonomie et stationnement responsable",
      description:
        "Guide pratique pour passer la nuit en van hors camping : stationnement, lieux autorisés, eau, électricité, monoxyde de carbone et check-list de départ.",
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
          name: "Dormir hors camping",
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
          name: "Un van peut-il stationner sur la voie publique ?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Les textes officiels parlent de camping-cars et d’autocaravanes. En tant que véhicules automobiles, ils ne sauraient être privés du droit de stationner sur le domaine public dès lors que le stationnement n’est ni dangereux, ni gênant, ni abusif. Un arrêté municipal motivé peut réglementer l’arrêt et le stationnement. Respectez la signalisation.",
          },
        },
        {
          "@type": "Question",
          name: "Stationner un van, est-ce la même chose que camper ?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Non. Aucun texte national unique consulté ne dresse la liste des équipements. Par prudence, sur la voie publique, gardez le van en configuration de route et ne sortez ni table, ni chaises, ni store : une installation extérieure peut être regardée comme du camping.",
          },
        },
        {
          "@type": "Question",
          name: "Où vider les eaux grises et les toilettes en van ?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Uniquement aux points prévus pour cela. Ne videz rien au sol.",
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
        eyebrow="GUIDE PRATIQUE · NUIT & STATIONNEMENT"
        title="Dormir hors camping : autonomie et stationnement responsable."
        description="Stationner n’est pas camper. Des lieux de nuit possibles, l’eau, l’électricité et la sécurité à bord, pour un van qui reste discret et autonome."
        showDemoNote={false}
      />

      <article className={`section ${styles.article}`}>
        <p>
          Passer la nuit hors d’un camping demande deux choses distinctes : un
          stationnement licite, et assez d’autonomie pour ne rien laisser derrière
          soi. Ce guide s’adresse à un van ou un fourgon. Il ne remplace ni un
          arrêté local, ni le règlement d’un parc, ni l’accord de la personne qui
          occupe un terrain.
        </p>
        <p>
          Pour le respect des lieux, des déchets et du voisinage, le PDF gratuit{" "}
          <a href="/ebooks/respecter-les-lieux.pdf">Respecter les lieux</a> reste
          la référence à emporter. Les pages qui suivent se concentrent sur la
          nuit, l’eau et la sécurité à bord.
        </p>

        <p className={styles.disclosure}>
          <em>
            Mention transparence : Liens affiliés Amazon — en tant que Partenaire Amazon, EcoVanLife
            réalise un bénéfice sur les achats remplissant les conditions requises, sans aucun surcoût pour
            vous. Aucun prix produit n’est figé sur cette page.
          </em>
        </p>

        <h2>Stationner n’est pas camper</h2>
        <p>
          En France, un véhicule habitable peut s’arrêter sur la voie publique
          comme un autre véhicule, sous conditions. Les textes officiels parlent
          de « camping-cars » ou d’« autocaravanes ». En tant que véhicules
          automobiles, ils ne sauraient être privés du droit de stationner sur le
          domaine public dès lors que leur stationnement n’est ni dangereux, ni
          gênant, ni abusif (Code de la route, art. R. 417-9 à R. 417-13).
        </p>
        <p>
          Le maire peut réglementer l’arrêt et le stationnement, ou interdire
          l’accès de certaines voies ou secteurs, par arrêté motivé (Code général
          des collectivités territoriales, art. L. 2213-2 et L. 2213-4). La mesure
          ne peut pas être générale et absolue et doit être proportionnée. Le
          conseil pratique tient en une phrase : respectez la signalisation.
        </p>
        <p>
          Un stationnement ininterrompu au même point de la voie publique ou de
          ses dépendances est considéré comme abusif au-delà de 7 jours, ou
          au-delà d’une durée plus courte fixée par arrêté (Code de la route,
          art. R. 417-12). Il s’agit d’une contravention de 2e classe ; la
          fourrière est possible, dans les conditions de cet article.
        </p>
        <p>
          Aucun texte national unique consulté ne dresse la liste des équipements
          qui feraient basculer un arrêt vers du camping. Par prudence, sur la
          voie publique, gardez le van en configuration de route et ne sortez ni
          table, ni chaises, ni store, car une installation extérieure peut être
          regardée comme du camping.
        </p>
        <p>
          Les règles d’urbanisme visent l’installation d’un véhicule habitable,
          pas le simple stationnement routier sur la voie publique. Elles
          n’interdisent pas, à elles seules, de se garer sur un parking public
          près d’un monument.
        </p>
        <p className={styles.note}>
          Règles applicables en France, vérifiées le 29 décembre 2026. En cas de
          doute, renseignez-vous en mairie.
        </p>

        <h2>Où passer la nuit</h2>
        <p>
          Trois situations reviennent souvent. Aucune n’autorise à s’installer
          n’importe où.
        </p>
        <ul>
          <li>
            <strong>Un parking où le stationnement est autorisé.</strong> Lisez
            les panneaux. Un arrêté peut limiter la durée, le gabarit ou
            l’accès. Restez en configuration de route.
          </li>
          <li>
            <strong>Une aire.</strong> Certaines aires accueillent les vans et
            proposent des services. Lisez le règlement : une borne d’eau ou un
            vidoir n’implique pas, à lui seul, le droit d’y dormir.
          </li>
          <li>
            <strong>Un terrain avec l’accord de l’occupant.</strong> Hors de
            l’emprise des routes et voies publiques, le camping est librement
            pratiqué avec l’accord de celui qui a la jouissance du sol, sous
            réserve le cas échéant de l’opposition du propriétaire (Code de
            l’urbanisme, art. R. 111-32).
          </li>
        </ul>
        <p>
          Sauf dérogation, le camping hors terrain aménagé est interdit sur les
          rivages de la mer et dans les sites inscrits ; dans les sites classés
          ou en instance de classement ; dans les sites patrimoniaux remarquables
          et dans les abords des monuments historiques ; dans un rayon de 200 m
          autour des points d’eau captée pour la consommation (art. R. 111-33).
        </p>
        <p>
          Une interdiction peut aussi résulter du plan local d’urbanisme, ou
          d’un arrêté du maire, notamment pour la salubrité, la sécurité, la
          tranquillité publiques, les paysages, les milieux naturels ou les
          activités agricoles et forestières. Elle est opposable si elle est
          portée à la connaissance du public par affichage en mairie et par
          panneaux aux accès habituels (art. R. 111-34).
        </p>
        <p>
          Le Code de l’urbanisme regarde comme caravanes les véhicules terrestres
          habitables destinés à une occupation temporaire ou saisonnière de
          loisirs, qui conservent leurs moyens de mobilité et peuvent circuler
          (art. R. 111-47). Leur installation, quelle qu’en soit la durée, est
          interdite dans les secteurs de l’article R. 111-33, dans les bois,
          forêts et parcs classés espaces boisés à conserver par un PLU (sous
          réserve éventuelle) et dans les forêts de protection (art. R. 111-48).
        </p>
        <p>
          Hors des voies classées du domaine public routier, des chemins ruraux
          et des voies privées ouvertes à la circulation publique, la circulation
          des véhicules à moteur est interdite (Code de l’environnement,
          art. L. 362-1). Les parcs nationaux et les réserves naturelles ont
          chacun leur propre réglementation, à consulter sur le site du parc ou
          de la réserve.
        </p>
        <p>
          Pour arriver encore de jour et lire les panneaux, le{" "}
          <Link href="/guides/simulateurs/nuit">simulateur Nuit</Link> estime
          l’heure d’arrivée selon le mois, le départ et la durée de route.
        </p>

        <h2>Un rythme proposé : 3 nuits autonomes + 1 halte</h2>
        <p>
          Pour un voyage de plusieurs jours, certaines personnes trouvent utile
          d’alterner trois nuits autonomes et une halte dédiée aux services :
          remplir l’eau, vider les eaux grises et les toilettes, recharger,
          souffler. C’est une suggestion d’organisation, pas une règle. Votre
          rythme dépend de la météo, des lieux autorisés, de la taille des
          réserves et du nombre de voyageurs.
        </p>
        <p>
          Les nuits, payantes ou non, pèsent aussi dans le budget. L’application{" "}
          <Link href="/guides/budget-vanlife">Budget Vanlife</Link> estime le
          coût d’un van, d’un fourgon ou d’un profilé en cinq questions (quatre
          si vous louez), avec vos chiffres. Elle compare notamment ce budget à
          un logement, et vous pouvez décocher les postes que vous ne voulez pas
          compter. C’est un ordre de grandeur, pas un devis.
        </p>

        <h2>Eau potable</h2>
        <p>
          L’eau se prévoit avant le départ. Un litre pèse un kilo : la réserve
          compte autant pour l’autonomie que pour la charge utile. Le{" "}
          <Link href="/guides/simulateurs/eau">simulateur Eau</Link> calcule le
          besoin selon le nombre de personnes, les jours et le volume de la
          cuve. Le <Link href="/guides/simulateurs/poids">simulateur Poids</Link>{" "}
          rappelle la marge avant le PTAC.
        </p>
        <p>
          Remplissez aux points prévus. Si la source est douteuse, un filtre
          d’appoint peut aider, sans tout résoudre : lisez toujours la notice.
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
        <h3>Stocker son eau sans pompe</h3>
        <p>
          <a
            href="https://www.amazon.fr/dp/B0CPWJ32YB?tag=gwen02a-21"
            target="_blank"
            rel="sponsored nofollow noopener"
          >
            Bidon 20 L pokm toolsmarket avec robinet métallique : voir le prix actuel sur Amazon
          </a>
        </p>
        <p>
          Bidon d’environ 39,5 × 24,5 × 28 cm, muni d’un robinet métallique
          galvanisé, sans pompe électrique. Le vendeur l’annonce sans BPA, adapté
          à l’eau potable et fabriqué dans l’Union européenne. Pensez qu’une fois
          plein, il embarque environ 20 kg d’eau.
        </p>
        <h3>Filtrer de l’eau en appoint</h3>
        <p>
          <a
            href="https://www.amazon.fr/dp/B0DT99W4MK?tag=gwen02a-21"
            target="_blank"
            rel="sponsored nofollow noopener"
          >
            Gourde filtrante Katadyn BeFree AC 1,0 L : voir le prix actuel sur Amazon
          </a>
        </p>
        <p>
          Sa membrane de 0,1 micron retient bactéries, protozoaires et
          microplastiques (jusqu’à 1 000 L selon la qualité de l’eau). Le charbon
          actif remplaçable améliore le goût et réduit les odeurs, la turbidité
          et le chlore (jusqu’à 200 L). Attention, ce filtre n’élimine pas les
          virus : en cas de risque, ajoutez un désinfectant adapté ou faites
          bouillir l’eau, en suivant la notice. Protégez aussi la membrane du
          gel, car une membrane gelée peut laisser passer des micro-organismes.
        </p>

        <h2>Eaux grises et toilettes</h2>
        <p>
          Les eaux de vaisselle et de toilette, comme le contenu des toilettes,
          se vident uniquement aux points prévus. Rien ne doit couler sous le
          van, ni dans un fossé, ni dans un regard d’eaux pluviales. Si vous
          n’avez pas encore de point de vidange, gardez les eaux à bord.
        </p>
        <p>
          Le PDF <a href="/ebooks/respecter-les-lieux.pdf">Respecter les lieux</a>{" "}
          détaille aussi les déchets, le voisinage et la sortie propre. Inutile
          de le recopier ici : téléchargez-le avant de partir.
        </p>

        <h2>Électricité</h2>
        <p>
          Hors camping, le van vit surtout sur sa batterie auxiliaire, le
          solaire et, en roulant, la recharge depuis l’alternateur. Avant
          d’ajouter du matériel, estimez votre consommation avec le{" "}
          <Link href="/guides/simulateurs/electricite">simulateur Électricité</Link>
          , puis la production selon la saison avec le{" "}
          <Link href="/guides/simulateurs/solaire">simulateur Solaire</Link>.
        </p>
        <p>
          Le guide{" "}
          <Link href="/guides/solaire-van-production-reelle">
            Solaire en van : la production réelle, été comme hiver
          </Link>{" "}
          explique pourquoi un panneau de 100 W donne rarement 100 W, et ce que
          change un toit fixe ou un panneau mobile. Pour comparer des
          configurations d’équipement, voir aussi{" "}
          <Link href="/guides/equiper-son-van-budget">3 setups van chiffrés</Link>{" "}
          et la page <Link href="/equipement">Équipement</Link>. Aucun de ces
          outils ne remplace la notice d’un appareil, ni un dimensionnement
          réalisé par une personne compétente. Ce guide ne donne pas de schéma
          de câblage.
        </p>

        <h2>Sécurité : le monoxyde de carbone</h2>
        <p>
          Le monoxyde de carbone est incolore et peut être mortel. Respectez les
          consignes du fabricant de chaque appareil. N’obstruez jamais les
          aérations. Les appareils de cuisson, dont les réchauds à gaz, ne
          doivent jamais servir à se chauffer. Les groupes électrogènes, braseros
          et barbecues n’ont pas leur place dans un espace clos ; les consignes
          officielles citent notamment le camping-car.
        </p>
        <p>
          En cas de soupçon d’intoxication : aérez, arrêtez si possible
          l’appareil, évacuez, et appelez le 15, le 18 ou le 112.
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
        <h3>Surveiller le monoxyde de carbone</h3>
        <p>
          <a
            href="https://www.amazon.fr/dp/B0FDL31LVR?tag=gwen02a-21"
            target="_blank"
            rel="sponsored nofollow noopener"
          >
            Détecteur de monoxyde de carbone FireAngel FA6812 : voir le prix actuel sur Amazon
          </a>
        </p>
        <p>
          Selon FireAngel, il est certifié EN 50291-1:2018 (habitation) et EN
          50291-2:2019 (véhicules de loisirs, dont caravanes, vans aménagés et
          camping-cars). Capteur donné pour 10 ans, alimenté par deux piles AA
          remplaçables, plage de fonctionnement de -10 °C à +40 °C. Il donne
          l’alerte mais ne remplace ni l’aération ni le respect des consignes de
          vos appareils à combustion.
        </p>

        <h2>Check-list avant de partir</h2>
        <ul>
          <li>Lire la signalisation et, en cas de doute, se renseigner en mairie.</li>
          <li>Garder le van en configuration de route sur la voie publique.</li>
          <li>
            Savoir où remplir l’eau, et estimer la réserve avec le{" "}
            <Link href="/guides/simulateurs/eau">simulateur Eau</Link>.
          </li>
          <li>Prévoir où vider eaux grises et toilettes, uniquement aux points prévus.</li>
          <li>
            Estimer électricité et solaire avec les simulateurs{" "}
            <Link href="/guides/simulateurs/electricite">Électricité</Link> et{" "}
            <Link href="/guides/simulateurs/solaire">Solaire</Link>.
          </li>
          <li>Vérifier aérations, consignes des appareils à combustion, et détecteur de CO s’il y en a un.</li>
          <li>
            Télécharger le PDF{" "}
            <a href="/ebooks/respecter-les-lieux.pdf">Respecter les lieux</a>.
          </li>
          <li>
            Estimer l’heure d’arrivée avec le{" "}
            <Link href="/guides/simulateurs/nuit">simulateur Nuit</Link>.
          </li>
        </ul>

        <h2>Pour continuer</h2>
        <ul>
          <li>
            <Link href="/guides/solaire-van-production-reelle">
              Solaire en van : la production réelle, été comme hiver
            </Link>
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
          <li>
            <a href="/ebooks/respecter-les-lieux.pdf">PDF Respecter les lieux</a>
          </li>
        </ul>

        <h2>Sources</h2>
        <ul className={styles.sources}>
          <li>
            <a href="https://www.senat.fr/questions/base/2025/qSEQ250504932.html">
              Réponse ministérielle, JO Sénat du 17 juillet 2025, question écrite n° 04932
            </a>
          </li>
          <li>
            <a href="https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006842300">
              Code de la route, article R. 417-12
            </a>
          </li>
          <li>
            <a href="https://www.legifrance.gouv.fr/codes/id/LEGISCTA000031721246">
              Code de l’urbanisme, articles R. 111-32 à R. 111-35
            </a>
          </li>
          <li>
            <a href="https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000034355031">
              Code de l’urbanisme, article R. 111-33
            </a>
          </li>
          <li>
            <a href="https://www.legifrance.gouv.fr/codes/section_lc/LEGITEXT000006074075/LEGISCTA000031719440/">
              Code de l’urbanisme, articles R. 111-47 et R. 111-48
            </a>
          </li>
          <li>
            <a href="https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000033034084">
              Code de l’environnement, article L. 362-1
            </a>
          </li>
          <li>
            <a href="https://sante.gouv.fr/intoxications-par-le-monoxyde-de-carbone-adopter-les-bons-gestes-peut-sauver-des-vies">
              Ministère de la Santé — intoxications par le monoxyde de carbone
            </a>
          </li>
          <li>
            <a href="https://www.paca.ars.sante.fr/intoxications-au-monoxyde-de-carbone-des-gestes-pour-les-eviter-5">
              ARS Paca — gestes en cas d’intoxication au monoxyde de carbone
            </a>
          </li>
          <li>
            <a href="/ebooks/respecter-les-lieux.pdf">PDF EcoVanLife — Respecter les lieux</a>
          </li>
        </ul>
      </article>

      {newsletterEnabled && <Newsletter />}
    </>
  );
}
