import type { Metadata } from "next";
import Link from "next/link";
import { siteUrl } from "@/content/site";
import { PageIntro } from "@/components/ui";
import { Newsletter } from "@/components/newsletter";
import { AmazonPartnerNote } from "@/components/amazon-partner-note";
import { newsletterEnabled } from "@/content/features";
import { paidLinksLabel } from "@/content/amazon-disclosure";
import { AmazonLink, GuideFigure, GuideSchema } from "../guide-figure";
import articleStyles from "../guide-article.module.css";
import styles from "../guide-figures.module.css";

const PAGE_PATH = "/guides/kit-amenagement-fourgon-modulaire";
const OG_IMAGE = "/images/guides/kit-amenagement-fourgon-modulaire/kit-modulaire-cover.jpg";
const IMG = "/images/guides/kit-amenagement-fourgon-modulaire";

export const metadata: Metadata = {
  title: "Kit aménagement fourgon modulaire : sol à la caisse, cinq caissons",
  description:
    "Plan : le sol se débite à votre fourgon, cuisine, 12 V, toilettes sèches, rangement et lit peigne gardent les mêmes cotes. Boulons entre meubles, sangles d’origine.",
  alternates: { canonical: PAGE_PATH },
  openGraph: {
    type: "article",
    locale: "fr_FR",
    siteName: "EcoVanLife",
    url: PAGE_PATH,
    title: "Kit aménagement fourgon modulaire : sol à la caisse, cinq caissons | EcoVanLife",
    description:
      "Un plancher débité à votre fourgon et cinq caissons à cotes fixes, boulonnés et sanglés sans percer le châssis.",
    images: [
      {
        url: OG_IMAGE,
        width: 1280,
        height: 720,
        alt: "Fourgon avec plancher débité à la caisse et cinq caissons en peuplier : cuisine, 12 V, toilettes sèches, rangement, lit peigne",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Kit aménagement fourgon modulaire : sol à la caisse, cinq caissons | EcoVanLife",
    description:
      "Plancher sur mesure, cinq caissons à cotes fixes, fixation sans percer le châssis.",
    images: [OG_IMAGE],
  },
};

export default function KitAmenagementFourgonModulairePage() {
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: "Kit d’aménagement modulaire fourgon : plancher à la caisse, cinq caissons",
      description:
        "Plan de menuiserie : un plancher débité à la caisse et cinq caissons à cotes fixes, boulonnés et sanglés sans percer le châssis.",
      inLanguage: "fr-FR",
      mainEntityOfPage: `${siteUrl}${PAGE_PATH}`,
      image: `${siteUrl}${OG_IMAGE}`,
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
          name: "Kit d’aménagement modulaire fourgon",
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
          name: "Le kit va-t-il dans tous les fourgons ?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Les caissons oui, aux cotes du tableau, ramenés à 72–75 cm de haut en van compact H1. Le plancher non : on le débite à votre coffre.",
          },
        },
        {
          "@type": "Question",
          name: "Faut-il percer le châssis ?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Non. Les caissons se fixent dans les 15 mm du plancher bois, avec des écrous à frapper M6 ou des vis inox 5 × 25 mm, jamais 50 mm. Le plancher se sangle aux anneaux d’arrimage d’origine. Si les anneaux ont disparu, on s’arrête : on ne perce pas au hasard.",
          },
        },
        {
          "@type": "Question",
          name: "Où met-on le caisson 12 V ?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Sous le sommier du lit peigne, à 40 cm de haut, aux cotes 70 × 35 × 40 cm.",
          },
        },
        {
          "@type": "Question",
          name: "Pourquoi la douche se fait-elle à l’extérieur ?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Un bac de douche intérieur dans un fourgon en peuplier prend beaucoup de place utile, alourdit le PTAC et ramène humidité et condensation sur le bois. Une douchette extérieure entre les portes arrière, avec un rideau tendu, pèse moins de 2 kg et garde l’intérieur sec.",
          },
        },
        {
          "@type": "Question",
          name: "Combien coûte ce kit si je le construis moi-même ?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Le budget matériaux indicatif 2026 est d’environ 360 à 480 € : 4 à 5 panneaux de peuplier 15 mm, boulonnerie, inserts, sangles et finition, hors appareils comme la glacière, le 12 V, le réchaud ou l’évier.",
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
        eyebrow="GUIDE PRATIQUE · AMÉNAGEMENT"
        title="Kit d’aménagement modulaire fourgon : plancher à la caisse, cinq caissons."
        description="Cinq caissons à cotes fixes, un plancher débité à votre caisse. Contreplaqué peuplier 15 mm, boulons entre meubles, sangles sur les anneaux d’origine."
        showDemoNote={false}
      />

      <article className={`section ${articleStyles.article}`}>
        <p>
          Le Kangoo, le Trafic et le Ducato ne changent pas la cuisine : ils
          changent le rectangle au sol, les découpes de passages de roues, et la
          place du lit peigne.
        </p>
        <p>
          Même méthode que le caisson technique 12 V et le{" "}
          <Link href="/guides/lit-peigne-coulissant-120x190">lit peigne 120 × 190</Link>
          {" "}: un débit, des vis, rien de collé à la tôle. Les meubles se
          boulonnent entre eux et se fixent dans ce plancher bois sans jamais
          traverser vers la tôle. Le plancher, lui, se sangle aux{" "}
          <strong>anneaux d’arrimage d’origine</strong>. On ne perce pas le
          châssis.
        </p>
        <p>
          Les plans ci-dessous sont là pour construire soi-même, à l’atelier ou
          avec une scie.
        </p>

        <GuideFigure
          src={`${IMG}/kit-modulaire-cover.jpg`}
          alt="Fourgon avec plancher débité à la caisse et cinq caissons en peuplier : cuisine, 12 V, toilettes sèches, rangement, lit peigne"
          caption="Un panneau, pas un puzzle. Les caissons gardent les mêmes cotes d’un utilitaire à l’autre."
          width={1280}
          height={720}
          priority
        />

        <div className={styles.callout}>
          <p>
            <strong>Ce que ce plan est — et n’est pas.</strong> C’est un{" "}
            <strong>plan de menuiserie libre</strong> : un sol mesuré, cinq
            boîtes simples, de la quincaillerie standard trouvée partout. Ce
            n’est pas un plancher technique à dalles emboîtées ni une grille de
            rails propriétaires. Le détail des choix techniques est en
            section 10.
          </p>
        </div>

        <ol className={styles.steps}>
          <li>
            <strong>1. Plancher.</strong> Un panneau 15 mm, débité à la largeur
            et à la longueur du coffre, échancré aux passages de roues gauche et
            droite.
          </li>
          <li>
            <strong>2. Cinq caissons.</strong> Cuisine, 12 V, toilettes sèches,
            rangement, lit peigne (et douche dehors). Cotes d’atelier, toujours
            les mêmes.
          </li>
          <li>
            <strong>3. Liaisons.</strong> Boulons M6 × 40 entre joues collées.
            Écrous à frapper M6 (ou vis 5 × 25) dans les 15 mm du sol. Sangles
            vers les anneaux d’usine.
          </li>
        </ol>

        <GuideSchema
          src={`${IMG}/schema-1.svg`}
          alt="Vue d’ensemble cotée du kit modulaire : plancher débité à la caisse et 5 caissons aux cotes fixes"
          caption="Schéma d’ensemble coté au millimètre. Seul le contour du plancher s’adapte au véhicule ; les 5 caissons gardent leurs cotes."
          width={820}
          height={385}
        />

        <h2>1. Mesurer le coffre, pas la brochure</h2>
        <p>
          La plaque constructeur donne un volume. Vous, vous mesurez{" "}
          <strong>le rectangle utile</strong> : entre les joues, derrière la
          cloison, au-dessus du plancher d’origine, en déduisant les passages de
          roues. Un jeu de 10 mm tout autour : le panneau entre, il sort, le
          bois travaille.
        </p>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <caption>Ordres de grandeur selon la famille de véhicule</caption>
            <thead>
              <tr>
                <th>Famille (ordre de grandeur)</th>
                <th>Longueur coffre</th>
                <th>Largeur utile</th>
                <th>Hauteur meubles et lit peigne</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Compact H1 (Kangoo, Caddy, Berlingo L1)</td>
                <td>1,70 à 1,90 m</td>
                <td>1,15 à 1,25 m</td>
                <td>Hauteur meuble 72 cm · Lit dans le long</td>
              </tr>
              <tr>
                <td>Compact long H1 (Berlingo / Partner L2)</td>
                <td>1,95 à 2,15 m</td>
                <td>1,20 à 1,30 m</td>
                <td>Hauteur meuble 72 cm · Lit dans le long</td>
              </tr>
              <tr>
                <td>Utilitaire H1 (Trafic, Vivaro, VW T4, Expert)</td>
                <td>2,40 à 2,60 m</td>
                <td>1,60 à 1,70 m</td>
                <td>Hauteur meuble 72–75 cm · Lit dans le long</td>
              </tr>
              <tr>
                <td>Fourgon H2/H3 (Ducato, Boxer, Master L2)</td>
                <td>3,00 à 3,20 m</td>
                <td>1,75 à 1,87 m</td>
                <td>Hauteur 90 cm · Travers si ≥ 1,90 m utile</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Ces chiffres sont des <strong>ordres de grandeur</strong>. Un
          centimètre de baguette, un passage de roue plus haut, et le débit
          change. Mètre, équerre, carton pour les arches : avant la scie. Au-delà
          de 2,50 m de coffre (un panneau standard mesure 250 × 122 cm), le
          plancher se fait en deux panneaux assemblés sur un tasseau plat
          collé-vissé en dessous.
        </p>

        <GuideSchema
          src={`${IMG}/schema-2.svg`}
          alt="Plan de découpe du plancher 15 mm : passages de roues gauche et droite, 4 fentes sangles et jeu périmétrique de 10 mm"
          caption="Schéma du plancher : passages de roues en vis-à-vis sur les grands côtés, 4 fentes d’arrimage et jeu de 10 mm tout autour."
          width={820}
          height={340}
        />

        <GuideFigure
          src={`${IMG}/kit-modulaire-plancher-photo.jpg`}
          alt="Atelier : panneau de peuplier débité à la forme du coffre, gabarit de passage de roue"
          caption="Photo d’atelier : le gabarit d’arche en carton, puis la découpe. Le bois ne devine pas la tôle."
          width={1280}
          height={720}
        />

        <h2>2. Les cinq caissons, poids et budget bois</h2>
        <p>
          Peuplier 15 mm partout. Hauteur d’assise 40 cm sous le sommier du lit,
          pour caler le caisson 12 V. Les cotes ci-dessous (hauteur 90 cm) sont
          calibrées pour un <strong>fourgon H2/H3</strong> où l’on cuisine
          debout. Sur un <strong>van compact H1</strong> (Trafic, VW T4,
          Expert), recoupez simplement les joues et le dos de la cuisine et du
          rangement à <strong>72–75 cm</strong>, tandis que le caisson toilettes
          sèches (45 cm de haut) rentre tel quel dans tous les gabarits.
        </p>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <caption>Cotes, poids et rôle des cinq modules</caption>
            <thead>
              <tr>
                <th>Module</th>
                <th>Hors tout (L × l × h)</th>
                <th>Poids à vide (ordre)</th>
                <th>Rôle</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Lit peigne</td>
                <td>190 × 65 / 120 × 40 cm</td>
                <td>18 à 22 kg</td>
                <td>Banquette le jour, 120 cm la nuit</td>
              </tr>
              <tr>
                <td>Caisson 12 V</td>
                <td>70 × 35 × 40 cm</td>
                <td>&lt; 7 kg</td>
                <td>LiFePO4, MPPT, DC-DC, fusible ANL</td>
              </tr>
              <tr>
                <td>Cuisine</td>
                <td>80 × 40 × 90 cm</td>
                <td>16 à 20 kg</td>
                <td>Un feu, évier, jerricans 20 L</td>
              </tr>
              <tr>
                <td>Toilettes sèches</td>
                <td>45 × 45 × 45 cm</td>
                <td>7 à 9 kg</td>
                <td>Seau / séparateur + siège fermé (douche dehors)</td>
              </tr>
              <tr>
                <td>Rangement</td>
                <td>70 × 40 × 90 cm</td>
                <td>12 à 16 kg</td>
                <td>3 bacs Euro 600 × 400 mm</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div className={styles.callout}>
          <p>
            <strong>Bilan global matériaux (kit complet 5 caissons + plancher).</strong>{" "}
            Bois : ~11,5 m² nets → prévoir <strong>4 à 5 panneaux</strong> de
            contreplaqué peuplier 15 mm (250 × 122 cm, ~6 kg/m²). Poids total
            bois + quincaillerie à vide : ~<strong>75 à 100 kg</strong> selon la
            surface du plancher (hors eau, batterie et matelas).{" "}
            <strong>Budget matériaux indicatif (2026) :</strong> ~
            <strong>360 à 480 €</strong> (panneaux peuplier +
            quincaillerie/inserts/sangles + finition). Ce n’est pas un prix
            produit : c’est un ordre de grandeur de matériaux, daté. Pour
            vérifier votre marge de charge, utilisez le{" "}
            <Link href="/guides/simulateurs/poids">simulateur poids / PTAC</Link>.
          </p>
        </div>

        <h2>3. Caisson cuisine — 80 × 40 × 90 cm</h2>
        <p>
          Un feu, un cuveau, un jerrican propre de 20 L et un bidon gris
          visitable. Pas une cuisinette de plaisance. Montage retenu pour tomber
          juste au millimètre en peuplier 15 mm : <strong>dessus coiffant</strong>{" "}
          posé sur les joues, <strong>fond et dos pris entre les joues</strong>.
        </p>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <caption>Débit du caisson cuisine, peuplier 15 mm</caption>
            <thead>
              <tr>
                <th>Pièce (peuplier 15 mm)</th>
                <th>Qté</th>
                <th>Dimensions exactes (mm)</th>
                <th>Remarque montage</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Plan de travail (dessus)</td>
                <td>1</td>
                <td>800 × 400</td>
                <td>Coiffe les joues · découpes évier + 1 feu</td>
              </tr>
              <tr>
                <td>Joues gauche et droite</td>
                <td>2</td>
                <td>400 × 885</td>
                <td>885 + 15 dessus = 900 mm hors tout</td>
              </tr>
              <tr>
                <td>Fond</td>
                <td>1</td>
                <td>770 × 385</td>
                <td>Pris entre joues (800 − 30) devant le dos</td>
              </tr>
              <tr>
                <td>Dos</td>
                <td>1</td>
                <td>770 × 885</td>
                <td>Pris entre joues, sous le plan de travail</td>
              </tr>
              <tr>
                <td>Bandeau fixe haut</td>
                <td>1</td>
                <td>770 × 200</td>
                <td>Masque le dessous de l’évier</td>
              </tr>
              <tr>
                <td>Tablette intermédiaire</td>
                <td>1</td>
                <td>770 × 380</td>
                <td>Posée à 400 mm du fond (passe jerrican 20 L)</td>
              </tr>
              <tr>
                <td>2 portes battantes</td>
                <td>2</td>
                <td>382 × 665</td>
                <td>Encastrées (jeu 2 mm) · ouvre sans gêner le couloir</td>
              </tr>
            </tbody>
          </table>
        </div>

        <GuideSchema
          src={`${IMG}/schema-3.svg`}
          alt="Plan coté du caisson cuisine 800 × 400 × 900 mm en peuplier 15 mm"
          caption="Plan coté du caisson cuisine 800 × 400 × 900 mm : cotes cohérentes au millimètre avec le tableau de débit."
          width={820}
          height={345}
        />

        <GuideFigure
          src={`${IMG}/kit-modulaire-cuisine-photo.jpg`}
          alt="Caisson cuisine en peuplier dans un fourgon : évier, un feu, jerrican"
          caption="Photo : un feu, un cuveau, le 20 litres à portée. Rien d’autre sur le plan de travail."
          width={1280}
          height={720}
        />

        <h2>4. Caisson 12 V — 70 × 35 × 40 cm</h2>
        <p>
          On ne redessine pas le coffre électrique.{" "}
          <strong>70 × 35 × 40 cm</strong>, cloison, thermosiphon, fusible ANL à
          moins de 20 cm de la borne +. Il se glisse sous le sommier du lit
          peigne, hauteur d’assise alignée.
        </p>
        <GuideFigure
          src={`${IMG}/caisson-technique-12v-vue-eclatee.webp`}
          alt="Vue éclatée 3D d’un caisson technique 12 V pour van : compartiment batterie LiFePO4, MPPT, DC-DC, fusible ANL, façade ventilée"
          caption="Vue éclatée : batterie à droite, charge à gauche. Cloisons, couvercle amovible, implantation MPPT, DC-DC, batterie."
          width={1024}
          height={572}
        />
        <GuideFigure
          src={`${IMG}/caisson-technique-12v-en-place-fourgon.webp`}
          alt="Caisson technique 12 V en bois pour batterie et électronique installé dans un fourgon aménagé"
          caption="Photo : façade à 40 cm, coupe-circuit et prises. Le câblage 12 V se prépare à part, fusible maître près de la borne +."
          width={1024}
          height={572}
        />
        <p>
          Pour la recharge en roulant, voir le guide{" "}
          <Link href="/guides/chargeur-dc-dc-van-euro-6">
            chargeur DC-DC en van Euro 6
          </Link>
          .
        </p>

        <h2>5. Caisson toilettes sèches (45 × 45 × 45 cm) et douche extérieure</h2>
        <p>
          <strong>La douche se fait dehors, pas dans le bois.</strong> Mettre un
          bac de douche intérieur dans un utilitaire en contreplaqué mange un
          demi-mètre carré en permanence, impose une étanchéité lourde et ramène
          humidité et condensation dans l’habitacle. On sépare donc proprement
          les deux usages : un <strong>caisson toilettes sèches ultra-compact</strong>{" "}
          dedans (qui sert aussi de siège quand il est fermé), et une{" "}
          <strong>douche extérieure</strong> rapide derrière les portes arrière.
        </p>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <caption>Débit du caisson toilettes sèches, peuplier 15 mm</caption>
            <thead>
              <tr>
                <th>Pièce (peuplier 15 mm)</th>
                <th>Qté</th>
                <th>Dimensions exactes (mm)</th>
                <th>Remarque montage</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Joues gauche et droite</td>
                <td>2</td>
                <td>450 × 435</td>
                <td>435 + 15 plateau = 450 mm hors tout</td>
              </tr>
              <tr>
                <td>Façade et dos</td>
                <td>2</td>
                <td>420 × 435</td>
                <td>Pris entre joues (450 − 30)</td>
              </tr>
              <tr>
                <td>Fond</td>
                <td>1</td>
                <td>420 × 420</td>
                <td>Pris entre joues · fixé au plancher</td>
              </tr>
              <tr>
                <td>Plateau lunette (fixe)</td>
                <td>1</td>
                <td>450 × 450</td>
                <td>Ouverture 240 × 280 mm (seau 15–20 L ou séparateur)</td>
              </tr>
              <tr>
                <td>Couvercle plein sur charnières</td>
                <td>1</td>
                <td>450 × 450</td>
                <td>Fermé = siège / marchepied d’appoint</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          <strong>La douche en extérieur (simple et fiable) :</strong> portes
          arrière ouvertes à 90° (ou sous le hayon d’un T4/Trafic), une tringle
          télescopique ou un sandow tend un rideau opaque entre les deux
          battants. Une <strong>douchette 12 V immergée</strong> plongée dans un
          jerrican 20 L (ou une douchette à pression manuelle 8–10 L) suffit
          pour 5 à 8 L par douche, les pieds au propre sur un petit caillebotis
          pliable. Savon neutre biodégradable, toujours loin des cours d’eau et
          zones sensibles.
        </p>

        <GuideSchema
          src={`${IMG}/schema-4.svg`}
          alt="Plan coté du caisson toilettes sèches 450 × 450 × 450 mm et schéma de douche extérieure entre les portes arrière"
          caption="À gauche : le caisson toilettes sèches compact (450 × 450 × 450 mm). À droite : la douche extérieure entre les portes arrière, sans humidité dans le bois."
          width={820}
          height={350}
        />

        <GuideFigure
          src={`${IMG}/caravane-toilette-seche-separation.jpg`}
          alt="Toilette sèche à séparation installée dans une petite salle d’eau de caravane"
          caption="Principe du caisson toilettes sèches en peuplier : couvercle plein faisant banquette une fois fermé, seau accessible et aucune eau grise de douche dans le fourgon."
          width={1152}
          height={864}
        />

        <h2>6. Caisson de rangement — 70 × 40 × 90 cm</h2>
        <p>
          Trois niveaux calibrés pour des{" "}
          <strong>bacs Euro 600 × 400 × 220 mm</strong> (280 mm utiles par
          niveau). Même largeur que le caisson 12 V (700 mm), pour les aligner
          ou les boulonner joues contre joues. Sangle de retenue en façade
          plutôt qu’une porte : plus léger et aucun dégagement nécessaire dans
          le couloir.
        </p>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <caption>Débit du caisson de rangement, peuplier 15 mm</caption>
            <thead>
              <tr>
                <th>Pièce (peuplier 15 mm)</th>
                <th>Qté</th>
                <th>Dimensions exactes (mm)</th>
                <th>Remarque montage</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Dessus coiffant</td>
                <td>1</td>
                <td>700 × 400</td>
                <td>Coiffe les joues</td>
              </tr>
              <tr>
                <td>Joues gauche et droite</td>
                <td>2</td>
                <td>400 × 885</td>
                <td>885 + 15 dessus = 900 mm hors tout</td>
              </tr>
              <tr>
                <td>Fond</td>
                <td>1</td>
                <td>670 × 385</td>
                <td>Pris entre joues, devant le dos</td>
              </tr>
              <tr>
                <td>Dos</td>
                <td>1</td>
                <td>670 × 885</td>
                <td>Pris entre joues, sous le dessus</td>
              </tr>
              <tr>
                <td>Tablettes intermédiaires</td>
                <td>2</td>
                <td>670 × 385</td>
                <td>À 290 mm et 580 mm du fond (3 bacs Euro)</td>
              </tr>
              <tr>
                <td>Tasseaux anti-chute</td>
                <td>3</td>
                <td>670 × 30</td>
                <td>En bord avant (ou 3 sangles à boucle)</td>
              </tr>
            </tbody>
          </table>
        </div>
        <GuideFigure
          src={`${IMG}/kit-modulaire-rangement.jpg`}
          alt="Caisson de rangement 70×40×90 et bacs 600×400"
          caption="Les bacs Euro portent la charge et sortent en deux secondes pour le chargement."
          width={1280}
          height={720}
        />

        <h2>7. Lit peigne — déjà coté, on l’intègre</h2>
        <p>
          65 cm le jour, 120 cm la nuit, 185 à 190 cm de long, 40 cm de hauteur
          d’assise, jeu 3 à 5 mm entre lattes. Le plan ne change pas. Ce qui
          change : <strong>l’orientation</strong>.
        </p>
        <ul>
          <li>
            Largeur de coffre &lt; 1,90 m : le lit court <strong>dans le long</strong>,
            une joue contre la paroi.
          </li>
          <li>
            Largeur utile ≥ 1,90 m hors poignées : on peut le mettre{" "}
            <strong>en travers</strong>, pieds vers une porte.
          </li>
        </ul>
        <p>
          Le caisson 12 V (40 cm de haut) se glisse sous le sommier. La cuisine
          et le caisson toilettes sèches restent dégagés devant le lit pour ne
          jamais bloquer l’ouverture du peigne.
        </p>
        <GuideFigure
          src={`${IMG}/lit-peigne-coupe-jour-nuit.jpg`}
          alt="Schéma en coupe du lit peigne coulissant : banquette fixe 65 cm le jour, extension mobile 55 cm la nuit, couchage 120 cm, hauteur sous sommier 35 à 40 cm"
          caption={
            <>
              Photo du peigne déplié. Débit et lattes :{" "}
              <Link href="/guides/lit-peigne-coulissant-120x190">
                plan du lit peigne 120 × 190
              </Link>
              .
            </>
          }
          width={1280}
          height={720}
        />

        <h2>8. Fixer les meubles entre eux, et au plancher (sans percer la tôle)</h2>
        <p>
          Trois liaisons, chacune a son métier. Attention particulière à la
          longueur des vis au sol : <strong>15 mm de fond + 15 mm de plancher = 30 mm
          de bois au total</strong>. On ne met jamais une vis de 50 mm qui
          traverserait vers la tôle ou un faisceau.
        </p>
        <ol>
          <li>
            <strong>Entre caissons : boulons de liaison M6 × 40 mm</strong>,
            rondelles larges, écrou nylstop. Quatre par joue commune{" "}
            <strong>collée bord à bord</strong> (15 + 15 = 30 mm), à 8 cm des
            angles. Perçage à 6,5 mm des deux joues alignées.
          </li>
          <li>
            <strong>Caisson → plancher bois (deux options) :</strong>
            <ul>
              <li>
                <em>Option recommandée (démontable à volonté) :</em>{" "}
                <strong>écrous à frapper M6</strong> posés sous le plancher
                15 mm avant mise en place + <strong>vis métaux inox M6 × 30 mm</strong>{" "}
                avec rondelle depuis l’intérieur du caisson. Pas d’arrachement
                du bois même après 20 démontages, dépassement nul.
              </li>
              <li>
                <em>Option simple :</em> <strong>vis bois inox 5 × 25 mm</strong>{" "}
                (pré-percées à 3 mm, 4 par caisson). Elles mordent 10 mm dans le
                plancher de 15 mm en gardant <strong>5 mm de garde avant la tôle</strong>{" "}
                (passez à 5 × 30 mm max uniquement si vous posez par-dessus un
                plancher bois d’usine déjà présent).
              </li>
            </ul>
          </li>
          <li>
            <strong>Plancher → véhicule : sangles à came vers les anneaux
            d’arrimage d’origine.</strong> Quatre fentes de 25 × 8 mm dans le
            panneau, au droit des anneaux. Aucun perçage de longeron.
          </li>
        </ol>

        <GuideSchema
          src={`${IMG}/schema-5.svg`}
          alt="Coupe des 3 liaisons mécaniques : boulon M6 entre joues collées, vis 5x25 ou insert M6 dans le plancher 15 mm sans traverser la tôle, et sangle vers anneau d’origine"
          caption="Coupe mécanique : joues collées boulonnées en M6 × 40, fixation au sol sans jamais traverser le plancher 15 mm (vis 5 × 25 ou écrou à frapper M6) et sangle dans sa fente vers l’anneau d’origine."
          width={820}
          height={330}
        />

        <GuideFigure
          src={`${IMG}/kit-modulaire-quincaillerie.jpg`}
          alt="Quincaillerie à plat : boulons de liaison, vis, sangles, pontets"
          caption="Inventaire quincaillerie avant la première coupe. Tout se trouve en quincaillerie standard."
          width={1280}
          height={720}
        />

        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <caption>Quincaillerie du kit complet</caption>
            <thead>
              <tr>
                <th>Repère</th>
                <th>Fourniture</th>
                <th>Qté (kit complet)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>A</td>
                <td>Vis à bois inox 4 × 35 mm (assemblage caissons)</td>
                <td>1 boîte (200)</td>
              </tr>
              <tr>
                <td>B</td>
                <td>
                  Écrous à frapper M6 + vis inox M6 × 30 + rondelles (ou vis
                  bois inox 5 × 25 mm)
                </td>
                <td>24</td>
              </tr>
              <tr>
                <td>C</td>
                <td>
                  Boulons inox M6 × 40 + rondelles larges + écrous nylstop
                  (liaisons caissons)
                </td>
                <td>16</td>
              </tr>
              <tr>
                <td>D</td>
                <td>Équerres acier/inox 30 × 30 mm (renforts d’angles intérieurs)</td>
                <td>24</td>
              </tr>
              <tr>
                <td>E</td>
                <td>
                  Sangles à came 25 mm (résistance ≥ 250 daN) + pontets inox si
                  besoin
                </td>
                <td>4</td>
              </tr>
              <tr>
                <td>F</td>
                <td>Targettes du lit peigne (voir plan dédié) + loquets push-lock cuisine</td>
                <td>2 + 2</td>
              </tr>
            </tbody>
          </table>
        </div>

        <GuideFigure
          src={`${IMG}/kit-modulaire-fixations-photo.jpg`}
          alt="Boulonnage de deux caissons et sangle vers un anneau d’arrimage d’origine"
          caption="Photo : la joue commune se boulonne ; la sangle cherche l’anneau d’usine, pas un trou nouveau."
          width={1280}
          height={720}
        />

        <h2>9. Ordre de montage dans le véhicule</h2>
        <ol>
          <li>
            <strong>Fourgon sain.</strong> Plancher d’origine sec, anneaux
            d’arrimage intacts, pas de corrosion cachée. L’isolation se fait
            avant la pose du mobilier.
          </li>
          <li>
            <strong>Débit du sol à terre.</strong> Gabarit carton des passages
            de roues, jeu périmétrique 10 mm, fentes d’anneaux 25 × 8 mm. Essai
            à blanc dans la caisse, <em>sans</em> les meubles. Si vous utilisez
            des écrous à frapper M6, repérez les emplacements de caissons et
            posez les écrous par-dessous avant l’installation définitive.
          </li>
          <li>
            <strong>Caissons sur l’établi.</strong> Cuisine, toilettes sèches,
            rangement, 12 V. Façades et passe-câbles percés avant l’assemblage
            final. Le lit :{" "}
            <Link href="/guides/lit-peigne-coulissant-120x190">
              ses étapes de débit et de montage
            </Link>
            .
          </li>
          <li>
            <strong>Sol dans la caisse, sangles passées dans les fentes, pas
            encore serrées à fond.</strong>
          </li>
          <li>
            <strong>Caisson 12 V sous la future assise, puis rangement et
            cuisine, joues boulonnées en M6 × 40.</strong> Contrôle d’équerre à
            chaque boulon.
          </li>
          <li>
            <strong>Caisson toilettes sèches.</strong> Fixé près de la porte
            arrière ou en bout de banquette (4 écrous à frapper M6 ou vis
            5 × 25) pour un accès rapide et une vidange facile du seau.
          </li>
          <li>
            <strong>Lit peigne.</strong> Targettes, sangles du sommier sur les
            anneaux restants. Vérifiez que le peigne coulisse sans frotter la
            cuisine.
          </li>
          <li>
            <strong>Serrage final des sangles de plancher.</strong> Route
            d’essai sur chaussée irrégulière, contrôle et resserrage à 50 km.
          </li>
        </ol>

        <div className={styles.callout}>
          <p>
            <strong>Homologation VASP.</strong> Couchage, feu fixe, eau, table,
            rangements : si les cinq éléments d’habitation sont fixés à demeure,
            vous entrez dans le cadre du VASP. Renseignez-vous avant travaux. Ce
            plan ne remplace ni la DREAL ni une pesée sur pont-bascule.
          </p>
        </div>

        <h2>10. Pourquoi un plancher plein boulonné (et pas un sol à dalles ou rails)</h2>
        <p>
          Plusieurs kits du commerce reposent sur des planchers techniques à
          dalles emboîtées, à ergots, à clavettes ou sur des grilles de rails
          propriétaires au sol. Le choix retenu ici est l’architecture la plus
          simple et la plus ouverte de la menuiserie :
        </p>
        <ul>
          <li>
            <strong>Aucune pièce propriétaire :</strong> un panneau de
            contreplaqué 15 mm, des boulons M6, des écrous à frapper et des
            sangles se remplacent dans n’importe quelle quincaillerie d’Europe
            en dix minutes.
          </li>
          <li>
            <strong>Pas de jeu mécanique sur mauvaise route :</strong> deux
            joues boulonnées ensemble avec rondelles et nylstop ne claquent pas
            dans les virages.
          </li>
          <li>
            <strong>Transférable d’un fourgon à l’autre :</strong> le jour où
            vous changez de véhicule, vous ne rachetez qu’un panneau de sol
            (~60 €) et vous réinstallez vos cinq caissons identiques.
          </li>
          <li>
            <strong>Plans ouverts :</strong> uniquement des assemblages
            classiques de menuiserie.
          </li>
        </ul>

        <h2>Pour aller plus loin</h2>
        <ul>
          <li>
            <Link href="/guides/lit-peigne-coulissant-120x190">
              Plan du lit peigne coulissant 120 × 190
            </Link>
          </li>
          <li>
            <Link href="/guides/chargeur-dc-dc-van-euro-6">
              Chargeur DC-DC en van Euro 6
            </Link>
          </li>
          <li>
            <Link href="/guides/simulateurs/poids">
              Simulateur poids et marge avant le PTAC
            </Link>
          </li>
          <li>
            <Link href="/guides">Autres guides et simulateurs</Link>
          </li>
        </ul>

        <h2>Questions fréquentes</h2>
        <h3>Le kit va-t-il dans tous les fourgons ?</h3>
        <p>
          Les <strong>caissons</strong> oui, aux cotes du tableau (ramenés à
          72–75 cm de haut en van compact H1). Le <strong>plancher</strong> non :
          on le débite à <em>votre</em> coffre. C’est tout l’intérêt, et toute
          la sciure.
        </p>
        <h3>Faut-il percer le châssis ?</h3>
        <p>
          Non. Fixation des caissons dans les 15 mm du plancher bois (écrous à
          frapper M6 ou vis inox 5 × 25 mm — jamais 50 mm), et sangles vers les
          anneaux d’arrimage d’origine. Si les anneaux ont disparu, on
          s’arrête : on ne perce pas au hasard.
        </p>
        <h3>Où met-on le caisson 12 V ?</h3>
        <p>
          Sous le sommier du lit peigne, hauteur 40 cm. Cotes : 70 × 35 × 40 cm.
        </p>
        <h3>Pourquoi la douche se fait-elle à l’extérieur ?</h3>
        <p>
          Un bac de douche intérieur dans un fourgon en peuplier prend beaucoup
          de place utile, alourdit le PTAC et ramène humidité et condensation
          sur le bois. Une douchette extérieure entre les portes arrière avec
          rideau tendu coûte trois fois moins cher, pèse moins de 2 kg et garde
          l’intérieur parfaitement sec.
        </p>
        <h3>Combien coûte ce kit si je le construis moi-même ?</h3>
        <p>
          Comptez <strong>360 à 480 €</strong> de matériaux (4 à 5 panneaux de
          peuplier 15 mm, boulonnerie, inserts, sangles et finition), hors
          appareils (glacière, 12 V, réchaud, évier). C’est un ordre de grandeur
          indicatif 2026, pas un tarif figé.
        </p>

        <h2>Quincaillerie et équipement repère pour monter le kit modulaire</h2>
        <p className={articleStyles.paidLinks}>{paidLinksLabel}</p>
        <ul>
          <li>
            <strong>Fixation démontable solide (sans traverser les parois) :</strong>{" "}
            <AmazonLink href="https://www.amazon.fr/s?k=ecrous+a+frapper+M6+inox+bois&tag=gwen02a-21">
              écrous à frapper M6
            </AmazonLink>{" "}
            +{" "}
            <AmazonLink href="https://www.amazon.fr/s?k=vis+tete+cylindrique+M6x30+inox&tag=gwen02a-21">
              vis M6×30 inox
            </AmazonLink>{" "}
            (ou vis bois 5×25 mm sur tasseaux).
          </li>
          <li>
            <strong>Ouvertures et maintien en roulant :</strong>{" "}
            <AmazonLink href="https://www.amazon.fr/s?k=charniere+piano+inox+100cm&tag=gwen02a-21">
              charnières piano
            </AmazonLink>{" "}
            et{" "}
            <AmazonLink href="https://www.amazon.fr/s?k=loquets+push+lock+camping+car+van&tag=gwen02a-21">
              loquets push-lock camping-car
            </AmazonLink>{" "}
            +{" "}
            <AmazonLink href="https://www.amazon.fr/s?k=sangle+arrimage+25mm+boucle+came&tag=gwen02a-21">
              sangles d’arrimage 25 mm
            </AmazonLink>
            .
          </li>
          <li>
            <strong>Toilettes sèches compactes (45 × 45 × 45 cm) :</strong>{" "}
            <AmazonLink href="https://www.amazon.fr/s?k=separateur+urine+toilettes+seches+van&tag=gwen02a-21">
              séparateur d’urine pour toilettes sèches DIY
            </AmazonLink>{" "}
            +{" "}
            <AmazonLink href="https://www.amazon.fr/s?k=bidon+alimentaire+10L+etanche&tag=gwen02a-21">
              bidon étanche 10 L
            </AmazonLink>
            .
          </li>
          <li>
            <strong>Douche extérieure entre portes arrière :</strong>{" "}
            <AmazonLink href="https://www.amazon.fr/s?k=douchette+camping+12V+pompe+immergee&tag=gwen02a-21">
              douchette 12 V sur pompe immergée
            </AmazonLink>{" "}
            (ou{" "}
            <AmazonLink href="https://www.amazon.fr/s?k=douche+solaire+pression+camping+15L&tag=gwen02a-21">
              douche portable à pression
            </AmazonLink>
            ) +{" "}
            <AmazonLink href="https://www.amazon.fr/s?k=rideau+douche+hayon+portes+arriere+van&tag=gwen02a-21">
              rideau d’intimité pour portes arrière de fourgon
            </AmazonLink>
            .
          </li>
        </ul>
        <p className={articleStyles.note}>
          Vérifiez toujours les cotes utiles de votre fourgon avant commande.
        </p>
      </article>

      {newsletterEnabled && <Newsletter />}
      <AmazonPartnerNote />
    </>
  );
}
