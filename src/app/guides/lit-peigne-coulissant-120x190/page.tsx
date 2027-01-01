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

const PAGE_PATH = "/guides/lit-peigne-coulissant-120x190";
const OG_IMAGE = "/images/guides/lit-peigne-coulissant-120x190/lit-peigne-coupe-jour-nuit.jpg";
const IMG = "/images/guides/lit-peigne-coulissant-120x190";

export const metadata: Metadata = {
  title: "Lit peigne coulissant 120×190 : plan van",
  description:
    "Banquette 65 cm le jour, lit double 120×190 la nuit. Débit peuplier 15 mm, jeu 3–5 mm entre lattes, sangles d’origine, sans percer le châssis.",
  alternates: { canonical: PAGE_PATH },
  openGraph: {
    type: "article",
    locale: "fr_FR",
    siteName: "EcoVanLife",
    url: PAGE_PATH,
    title: "Lit peigne coulissant 120×190 : plan van | EcoVanLife",
    description:
      "Banquette de 65 cm le jour, lit double de 120 × 190 cm la nuit : débit, quincaillerie et montage sans percer le châssis.",
    images: [
      {
        url: OG_IMAGE,
        width: 1280,
        height: 720,
        alt: "Schéma en coupe du lit peigne coulissant : banquette fixe 65 cm le jour, extension mobile 55 cm la nuit, couchage 120 cm",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Lit peigne coulissant 120×190 : plan van | EcoVanLife",
    description:
      "Plan de débit et montage d’un lit peigne amovible 120 × 190 cm en peuplier 15 mm.",
    images: [OG_IMAGE],
  },
};

export default function LitPeigneCoulissantPage() {
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: "Lit peigne coulissant amovible (120 × 190 cm) : plan de débit et montage",
      description:
        "Plan de débit et montage d’un lit peigne coulissant amovible : banquette 65 cm le jour, couchage 120 × 190 cm la nuit.",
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
          name: "Lit peigne coulissant 120 × 190",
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
          name: "Quelle largeur pour un lit peigne en fourgon ?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "65 cm fermé, 120 cm ouvert, longueur 185 à 190 cm. La partie mobile sort de 55 cm.",
          },
        },
        {
          "@type": "Question",
          name: "Quel jeu laisser entre les lattes du peigne ?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "3 à 5 mm. Moins, le peuplier gonfle et le tiroir coince.",
          },
        },
        {
          "@type": "Question",
          name: "Faut-il percer le châssis pour fixer le lit ?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Non. Sangles sur les ancrages d’origine. Le meuble se retire pour le contrôle technique.",
          },
        },
        {
          "@type": "Question",
          name: "Quel bois pour un lit peigne léger ?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Contreplaqué peuplier 15 mm, 18 à 22 kg. Pieds en chutes doublées, pas de tasseaux de sapin.",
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
        title="Lit peigne coulissant amovible (120 × 190 cm) : plan de débit et montage."
        description="Banquette de 65 cm le jour, lit de 120 × 190 cm la nuit. Deux cadres qui s’emboîtent, démontables sans toucher au châssis."
        showDemoNote={false}
      />

      <article className={`section ${articleStyles.article}`}>
        <p>
          Banquette de <strong>65 cm</strong> le jour, lit de{" "}
          <strong>120 × 190 cm</strong> la nuit. Un peigne coulissant amovible :
          deux cadres qui s’emboîtent, démontable en cinq minutes{" "}
          <strong>sans toucher au châssis</strong>.
        </p>
        <p>
          Le bois : <strong>contreplaqué peuplier 15 mm</strong> — environ 40 %
          plus léger que l’okoumé ou le pin pour la même épaisseur. Le meuble
          se retire pour le contrôle technique ou pour charger un vélo. Ce
          n’est pas un catalogue : c’est un débit, un jeu de 3 à 5 mm, et trois
          règles de terrain.
        </p>

        <GuideFigure
          src={`${IMG}/lit-peigne-en-place-fourgon.jpg`}
          alt="Lit peigne coulissant déplié dans un fourgon aménagé : sommier à lattes fixes et mobiles formant le couchage, portes arrière ouvertes"
          caption="Le lit peigne en place, déplié. À gauche la banquette fixe, à droite le tiroir à lattes — le couchage 120 cm, sans matelas, pour voir le peigne."
          width={1024}
          height={572}
          priority
        />

        <div className={styles.callout}>
          <p>
            <strong>Plan en libre-service.</strong> Format couchage 120 × 190 cm.
            Poids estimé 18 à 22 kg. Une planche négociant 250 × 122 cm suffit
            pour la structure. Photo du peigne déplié ci-dessus ; vue éclatée
            en section 2.
          </p>
        </div>

        <ol className={styles.steps}>
          <li>
            <strong>1. Jour.</strong> Assise 65 cm, pieds fixes, eurobox ou
            batterie sous le sommier.
          </li>
          <li>
            <strong>2. Nuit.</strong> Le cadre mobile sort de 55 cm. Couchage
            120 cm pour deux adultes.
          </li>
          <li>
            <strong>3. Route.</strong> Targettes (D) et sangles (F) sur les
            ancrages d’origine, pas de perçage de tôle.
          </li>
        </ol>

        <h2>1. Fiche technique et dimensions</h2>
        <GuideFigure
          src={`${IMG}/lit-peigne-coupe-jour-nuit.jpg`}
          alt="Schéma en coupe du lit peigne coulissant : banquette fixe 65 cm le jour, extension mobile 55 cm la nuit, couchage 120 cm, hauteur sous sommier 35 à 40 cm"
          caption="Coupe : 65 cm fermé, 120 cm ouvert. Hauteur sous sommier 35–40 cm pour des caisses 600 × 400 mm."
          width={1280}
          height={720}
        />
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <caption>Cotes du lit peigne</caption>
            <thead>
              <tr>
                <th>Cote</th>
                <th>Valeur</th>
                <th>Pourquoi</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Longueur hors-tout</td>
                <td>185 à 190 cm</td>
                <td>À caler sur la longueur du coffre</td>
              </tr>
              <tr>
                <td>Largeur fermée</td>
                <td>65 cm</td>
                <td>Assise standard, passage dans l’allée</td>
              </tr>
              <tr>
                <td>Largeur ouverte</td>
                <td>120 cm</td>
                <td>Lit double compact, deux adultes</td>
              </tr>
              <tr>
                <td>Partie mobile</td>
                <td>55 cm</td>
                <td>65 + 55 = 120</td>
              </tr>
              <tr>
                <td>Hauteur sous sommier</td>
                <td>35 à 40 cm</td>
                <td>Eurobox 600 × 400 ou batterie nomade</td>
              </tr>
              <tr>
                <td>Poids estimé</td>
                <td>18 à 22 kg</td>
                <td>Peuplier 15 mm, sans tasseaux de sapin</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2>2. Le plan de coupe et d’assemblage</h2>
        <GuideFigure
          src={`${IMG}/lit-peigne-vue-eclatee-3d.webp`}
          alt="Vue éclatée 3D du lit peigne coulissant en bois pour van et fourgon amovible"
          caption="Vue éclatée : lattes fixes (65 cm) et mobiles (60 cm), cadre fixe, tiroir coulissant, équerres et pieds. C’est l’emboîtement avant de sortir la scie."
          width={1370}
          height={770}
        />

        <h3>Débit — contreplaqué peuplier 15 mm</h3>
        <p>
          Une seule planche standard négociant <strong>250 × 122 cm</strong>{" "}
          couvre la structure principale. Découpez d’abord les longerons (les
          pièces les plus longues), puis les lattes.
        </p>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <caption>Débit peuplier 15 mm</caption>
            <thead>
              <tr>
                <th>Pièce</th>
                <th>Qté</th>
                <th>Dimensions</th>
                <th>Rôle</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Lattes fixes</td>
                <td>10</td>
                <td>65 × 8 cm</td>
                <td>Sommier, partie banquette</td>
              </tr>
              <tr>
                <td>Lattes coulissantes</td>
                <td>10</td>
                <td>60 × 8 cm</td>
                <td>Sommier, partie tiroir</td>
              </tr>
              <tr>
                <td>Longerons (cadres)</td>
                <td>4</td>
                <td>185 × 10 cm</td>
                <td>2 cadre fixe, 2 cadre mobile</td>
              </tr>
              <tr>
                <td>Traverses d’extrémité</td>
                <td>4</td>
                <td>65 × 10 cm</td>
                <td>Maintien des largeurs</td>
              </tr>
              <tr>
                <td>Pieds verticaux</td>
                <td>6</td>
                <td>35 × 8 cm</td>
                <td>4 base fixe, 2 partie mobile</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div className={styles.callout}>
          <p>
            <strong>Humidité du fourgon.</strong> Laissez <strong>3 à 5 mm</strong>{" "}
            entre chaque latte. Sans ce jeu, le peuplier gonfle, le tiroir
            coince, et l’on se met à graisser ce qui n’aurait jamais dû frotter.
          </p>
        </div>

        <h2>3. Schéma de principe — lattes imbriquées</h2>
        <p>
          Une latte fixe, une latte mobile, en alternance. Les mobiles (60 cm)
          se logent dans les vides du cadre fixe (65 cm) et sortent de 55 cm.
          C’est un peigne, pas un tiroir plein.
        </p>
        <GuideSchema
          src={`${IMG}/schema-1.svg`}
          alt="Imbrication des lattes du lit peigne : lattes fixes de 65 cm et lattes mobiles de 60 cm jusqu’à 120 cm, jeu 3 à 5 mm"
          caption="Vue du dessus, lit étendu : lattes fixes de 65 cm à gauche, lattes mobiles de 60 cm qui coulissent vers la droite jusqu’à 120 cm."
          width={760}
          height={340}
        />

        <h2>4. Quincaillerie — inventaire visuel</h2>
        <p>
          Tout à plat, avant de couper. Les lettres A à F sont celles du
          tableau. Pas de kit miracle : une quincaillerie, un mètre, une
          visseuse.
        </p>
        <GuideFigure
          src={`${IMG}/lit-peigne-quincaillerie-knolling.jpg`}
          alt="Inventaire visuel à plat de la quincaillerie du lit peigne : vis, équerres, targettes laiton, patins, sangles à cliquet et outils d’assemblage"
          caption="Planche de quincaillerie. Les quantités à retenir sont celles du tableau, pas le tas sur l’établi."
          width={1024}
          height={572}
        />
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <caption>Quincaillerie du lit peigne</caption>
            <thead>
              <tr>
                <th>Repère</th>
                <th>Élément</th>
                <th>Quantité</th>
                <th>Rôle</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>A</td>
                <td>Vis à bois inox 4 × 35 mm (empreinte Torx)</td>
                <td>1 boîte (100 pcs)</td>
                <td>Fixation des lattes sur les longerons, sans fendre le peuplier</td>
              </tr>
              <tr>
                <td>B</td>
                <td>Vis à bois 4,5 × 50 mm</td>
                <td>30 pcs</td>
                <td>Assemblage des pieds et des cadres de longerons</td>
              </tr>
              <tr>
                <td>C</td>
                <td>Équerres de chaise zinguées 40 × 40 mm</td>
                <td>8 pcs</td>
                <td>Rigidification des angles des pieds verticaux</td>
              </tr>
              <tr>
                <td>D</td>
                <td>Verrous targettes plates laiton ou inox</td>
                <td>2 pcs</td>
                <td>Blocage du tiroir fermé pendant la route</td>
              </tr>
              <tr>
                <td>E</td>
                <td>Patin feutre ou téflon adhésif, largeur 20 mm</td>
                <td>2 bandes de 2 m</td>
                <td>Sur les longerons : coulissement fluide, sans bruit</td>
              </tr>
              <tr>
                <td>F</td>
                <td>Sangles à cliquet légères (ou ridoirs)</td>
                <td>2 pcs</td>
                <td>Arrimage du lit aux anneaux de charge d’origine — aucun perçage</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Atelier, hors tableau : papier de verre grain 120 puis 180 (casser
          les arêtes des lattes). Deux couches d’huile de lin dure ou de vernis
          à l’eau — la condensation nocturne n’attend pas. Visseuse, mètre,
          équerre : on les a déjà, on ne les compte pas.
        </p>
        <p>
          L’électricité sous le sommier se dimensionne à part :{" "}
          <Link href="/guides/simulateurs/electricite">calculateur d’autonomie</Link>
          {" "}et{" "}
          <Link href="/guides/chargeur-dc-dc-van-euro-6">chargeur DC-DC</Link>.
        </p>

        <h2>5. Trois règles de montage de terrain</h2>
        <h3>Pas de tasseaux en sapin lourd</h3>
        <p>
          Les pieds se font avec des <strong>chutes de contreplaqué doublées</strong>.
          Plus rigide, plus léger, ça ne vrille pas avec les écarts de
          température du véhicule.
        </p>
        <h3>Matelas en deux blocs</h3>
        <p>
          Mousse haute résilience découpée : <strong>65 × 190 cm</strong> pour
          l’assise, <strong>55 × 190 cm</strong> pour le dossier qui bascule en
          position nuit. Un seul bloc 120 cm ne se range pas le jour.
        </p>
        <h3>Fixation amovible, ancrages d’origine</h3>
        <p>
          Vis à œillets sur les points d’ancrage du fourgon, sangles à cliquet.{" "}
          <strong>Aucun perçage de tôle.</strong> Le meuble se retire en trois
          minutes : contrôle technique, chargement encombrant, semaine hors van.
        </p>
        <div className={styles.callout}>
          <p>
            <strong>Ce que ce plan ne fait pas.</strong> Il ne valide pas un
            VASP, il ne calcule pas la charge utile de votre châssis, et il ne
            remplace pas un contrôle des ancrages d’origine. Si le plancher n’a
            plus ses anneaux, on ne perce pas au hasard : on s’arrête.
          </p>
        </div>
        <p>
          Dossier : <Link href="/guides">aménagement et plans</Link>. Sous le
          sommier, le 12 V tient dans un caisson technique ventilé
          70 × 35 × 40 cm — pas en vrac dans le coffre. Le{" "}
          <Link href="/guides/kit-amenagement-fourgon-modulaire">
            kit d’aménagement modulaire
          </Link>{" "}
          reprend le même principe : mesuré, démontable.
        </p>

        <h2>Questions fréquentes</h2>
        <h3>Quelle largeur pour un lit peigne en fourgon ?</h3>
        <p>
          <strong>65 cm</strong> fermé, <strong>120 cm</strong> ouvert, longueur
          185 à 190 cm. La partie mobile sort de 55 cm.
        </p>
        <h3>Quel jeu laisser entre les lattes du peigne ?</h3>
        <p>
          <strong>3 à 5 mm</strong>. Moins, le peuplier gonfle et le tiroir
          coince.
        </p>
        <h3>Faut-il percer le châssis pour fixer le lit ?</h3>
        <p>
          Non. Sangles sur les <strong>ancrages d’origine</strong>. Le meuble se
          retire pour le contrôle technique.
        </p>
        <h3>Quel bois pour un lit peigne léger ?</h3>
        <p>
          Contreplaqué <strong>peuplier 15 mm</strong>, 18 à 22 kg. Pieds en
          chutes doublées, pas de tasseaux de sapin.
        </p>

        <h2>Quincaillerie et matelas repère pour le lit peigne 120 × 190 cm</h2>
        <p className={articleStyles.paidLinks}>{paidLinksLabel}</p>
        <ul>
          <li>
            <strong>Matelas léger et découpable pour banquette / lit peigne :</strong>{" "}
            <AmazonLink href="https://www.amazon.fr/s?k=matelas+mousse+haute+resilience+35kg+120x190+pliable&tag=gwen02a-21">
              matelas mousse haute résilience 120 × 190 cm (densité 35 kg/m³)
            </AmazonLink>
            .
          </li>
          <li>
            <strong>Assemblage démontable et solide :</strong>{" "}
            <AmazonLink href="https://www.amazon.fr/s?k=ecrous+a+frapper+M6+inox+bois&tag=gwen02a-21">
              écrous à frapper M6
            </AmazonLink>{" "}
            +{" "}
            <AmazonLink href="https://www.amazon.fr/s?k=vis+bois+inox+5x40+4x30&tag=gwen02a-21">
              vis bois inox
            </AmazonLink>{" "}
            +{" "}
            <AmazonLink href="https://www.amazon.fr/s?k=colle+bois+vinylique+D3+exterieur&tag=gwen02a-21">
              colle à bois vinylique D3
            </AmazonLink>
            .
          </li>
          <li>
            <strong>Maintien du sommier coulissant en roulant :</strong>{" "}
            <AmazonLink href="https://www.amazon.fr/s?k=verrou+targette+blocage+tiroir+van&tag=gwen02a-21">
              verrous / loquets de blocage
            </AmazonLink>{" "}
            et{" "}
            <AmazonLink href="https://www.amazon.fr/s?k=sangle+arrimage+25mm&tag=gwen02a-21">
              sangles de maintien
            </AmazonLink>
            .
          </li>
        </ul>
      </article>

      {newsletterEnabled && <Newsletter />}
      <AmazonPartnerNote />
    </>
  );
}
