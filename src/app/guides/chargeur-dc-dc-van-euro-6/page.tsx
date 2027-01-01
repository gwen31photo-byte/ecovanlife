import type { Metadata } from "next";
import Link from "next/link";
import { siteUrl } from "@/content/site";
import { PageIntro } from "@/components/ui";
import { Newsletter } from "@/components/newsletter";
import { AmazonPartnerNote } from "@/components/amazon-partner-note";
import { newsletterEnabled } from "@/content/features";
import { paidLinksLabel } from "@/content/amazon-disclosure";
import { AmazonLink, GuideFigure } from "../guide-figure";
import articleStyles from "../guide-article.module.css";
import styles from "../guide-figures.module.css";

const PAGE_PATH = "/guides/chargeur-dc-dc-van-euro-6";
const OG_IMAGE = "/images/guides/chargeur-dc-dc-van-euro-6/dc-dc-caisson-van-12v.jpg";
const IMG = "/images/guides/chargeur-dc-dc-van-euro-6";

export const metadata: Metadata = {
  title: "Chargeur DC-DC van Euro 6 : sans tuer l’alternateur",
  description:
    "Sur un van Euro 5/6, le coupleur n’est pas un chargeur. Calibrez un DC-DC 30 ou 50 A, fusibles et sections, pour recharger la LiFePO4 sans griller l’alternateur.",
  alternates: { canonical: PAGE_PATH },
  openGraph: {
    type: "article",
    locale: "fr_FR",
    siteName: "EcoVanLife",
    url: PAGE_PATH,
    title: "Chargeur DC-DC van Euro 6 : sans tuer l’alternateur | EcoVanLife",
    description:
      "Pourquoi le coupleur ne suffit plus, comment choisir un DC-DC 30 ou 50 A, et où placer fusibles et sections de câble.",
    images: [
      {
        url: OG_IMAGE,
        width: 1280,
        height: 720,
        alt: "Caisson technique 12 V de van : chargeur DC-DC et régulateur à gauche, batterie LiFePO4 sanglée à droite, fusible ANL au centre",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Chargeur DC-DC van Euro 6 : sans tuer l’alternateur | EcoVanLife",
    description:
      "Coupleur, DC-DC 30 ou 50 A, fusibles et sections pour une LiFePO4 en van Euro 6.",
    images: [OG_IMAGE],
  },
};

export default function ChargeurDcDcVanEuro6Page() {
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: "Chargeur DC-DC en van Euro 6 : remplacer le coupleur sans tuer l’alternateur",
      description:
        "Guide pour recharger une LiFePO4 en van Euro 5/6 : limites du coupleur, choix 30 ou 50 A, fusibles, sections et fil D+.",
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
          name: "Chargeur DC-DC en van Euro 6",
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
          name: "Puis-je garder un coupleur avec une LiFePO4 ?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Non sur un Euro 5/6. Le relais ne limite pas le courant. Le lithium encaisse, l’alternateur non.",
          },
        },
        {
          "@type": "Question",
          name: "30 A suffisent-ils pour 100 Ah ?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Oui, et c’est même le bon défaut. 0,3 C, deux heures de route, la cellule remonte. Passez à 50 A seulement avec 200 Ah et un alternateur qui le permet.",
          },
        },
        {
          "@type": "Question",
          name: "Faut-il un fil D+ sur tous les vans ?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Pas toujours. Testez d’abord la détection de tension. Si le courant tombe à zéro alors que vous roulez, ajoutez le D+.",
          },
        },
        {
          "@type": "Question",
          name: "Le solaire peut-il remplacer le DC-DC ?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "L’été, parfois. L’hiver, rarement si vous avez une glacière. Les deux chemins se rejoignent sur la même LiFePO4, chacun avec son fusible.",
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
        eyebrow="GUIDE PRATIQUE · ÉLECTRICITÉ 12 V"
        title="Chargeur DC-DC en van Euro 6 : remplacer le coupleur sans tuer l’alternateur."
        description="On limite le courant, on ne relie pas deux batteries au hasard. Quand un DC-DC est nécessaire, comment choisir 30 ou 50 A, et où poser fusibles et câbles."
        showDemoNote={false}
      />

      <article className={`section ${articleStyles.article}`}>
        <p>
          Le solaire d’hiver, en France, c’est souvent deux heures utiles. La
          glacière, elle, ne négocie pas. La recharge qui reste, c’est{" "}
          <strong>l’alternateur</strong> — à condition de ne plus lui coller un
          coupleur-séparateur des années 2000.
        </p>
        <p>
          Ce guide dit quand un <strong>chargeur DC-DC</strong> est obligatoire,
          comment choisir 30 A ou 50 A, où poser les fusibles, et quelle
          section tirer. Les Wh se calculent avant d’acheter :{" "}
          <Link href="/guides/simulateurs/electricite">simulateur d’autonomie</Link>.
        </p>

        <GuideFigure
          src={`${IMG}/dc-dc-caisson-van-12v.jpg`}
          alt="Caisson technique 12 V de van : chargeur DC-DC et régulateur à gauche, batterie LiFePO4 sanglée à droite, fusible ANL au centre"
          caption="À gauche la chaleur (DC-DC + MPPT), à droite le stockage. Le fusible maître reste à moins de 20 cm de la borne +."
          width={1280}
          height={720}
          priority
        />

        <h2>1. Pourquoi le coupleur grille l’alternateur</h2>
        <p>
          Un coupleur-séparateur (relais, VSR) ne fait qu’<strong>un seul métier</strong> :
          relier la batterie moteur et la batterie cellule quand le moteur
          tourne. Il n’impose ni courant, ni courbe de charge. Sur du plomb des
          années 90, ça passait. Sur une LiFePO4, la batterie avale tout ce que
          l’alternateur veut bien donner — souvent trop, trop longtemps.
        </p>
        <p>
          Les vans Euro 5/6 ont un <strong>alternateur intelligent</strong>. La
          tension n’est plus un 14,4 V stable. Elle saute entre ~12,5 et 15 V,
          parfois l’alternateur se coupe en descente. Le coupleur croit que le
          moteur est arrêté, ou au contraire reste collé et tire 80 A dans un
          câble de 16 mm² mal serti.
        </p>
        <GuideFigure
          src={`${IMG}/coupleur-vs-chargeur-dc-dc-van.jpg`}
          alt="Infographie : relais coupleur-séparateur qui surchauffe l’alternateur, versus chargeur DC-DC 30 A vers une batterie LiFePO4"
          caption="À gauche, un relais : courant non limité. À droite, un DC-DC : 30 A, courbe lithium, câbles qui restent froids."
          width={1280}
          height={720}
        />
        <div className={styles.callout}>
          <p>
            <strong>Non négociable.</strong> Coupleur + lithium + Euro 6 =
            alternateur en surchauffe, BMS qui coupe, ou les deux. Ce n’est pas
            une question de « qualité du relais ».
          </p>
        </div>

        <h2>2. Ce que fait vraiment un chargeur DC-DC</h2>
        <p>
          Un DC-DC (souvent appelé booster) est un <strong>chargeur</strong>. Il
          prélève un courant plafonné sur la batterie moteur, et il envoie vers
          la LiFePO4 une courbe bulk / absorption / float, comme un chargeur de
          quai. L’alternateur voit une charge prévisible. La cellule voit du
          lithium, pas une tension qui danse.
        </p>
        <ol className={styles.steps}>
          <li>
            <strong>1. Limite le courant.</strong> 30 A, c’est 30 A. Pas 90 A le
            temps que le BMS s’énerve.
          </li>
          <li>
            <strong>2. Isole (si modèle isolé).</strong> Masse moteur et masse
            cellule ne se mélangent plus. Moins de boucles, moins de parasites
            radio.
          </li>
          <li>
            <strong>3. Attend le moteur.</strong> Détection de tension ou fil
            D+ / allumage. Il ne vide pas la batterie de démarrage à l’arrêt.
          </li>
        </ol>
        <p>
          Le solaire reste un chemin à part : panneau → <strong>MPPT</strong> →
          LiFePO4. On ne fait pas entrer le panneau dans le DC-DC, sauf combo
          explicitement prévu. Deux sources, une batterie : c’est le schéma des
          trois blocs. Pour la production réelle d’un panneau, voir le guide{" "}
          <Link href="/guides/solaire-van-production-reelle">
            solaire en van
          </Link>
          .
        </p>
        <GuideFigure
          src={`${IMG}/schema-unifilaire-dc-dc-12v-van.jpg`}
          alt="Schéma unifilaire 12 V : batterie moteur, fusible ANL, chargeur DC-DC, fusible, LiFePO4, et MPPT solaire"
          caption="Un fusible près de chaque batterie. Le D+ (ou la détection moteur) empêche de pomper à l’arrêt. Le solaire arrive via le MPPT, pas via le DC-DC."
          width={1152}
          height={864}
        />

        <h2>3. 18, 30 ou 50 A : on calcule, on n’achète pas le plus gros</h2>
        <p>Deux plafonds, le plus bas gagne :</p>
        <ol>
          <li>
            <strong>L’alternateur</strong> — on ne prélève pas plus de 30 à 50 %
            du calibre constructeur. Un 150 A de Trafic / Ducato tient 30 A
            sans drama. 50 A, seulement si l’alternateur est costaud et ventilé.
          </li>
          <li>
            <strong>La LiFePO4</strong> — 0,2 à 0,3 C est déjà confortable en
            roulant. 100 Ah → 20 à 30 A. 200 Ah → 40 à 50 A. Inutile de viser
            1 C : vous n’êtes pas sur un quai.
          </li>
        </ol>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <caption>Calibre DC-DC selon le parc LiFePO4</caption>
            <thead>
              <tr>
                <th>Profil</th>
                <th>Parc LiFePO4</th>
                <th>DC-DC</th>
                <th>Remarque</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Week-end, peu de route</td>
                <td>100 Ah</td>
                <td>18 à 30 A</td>
                <td>Le solaire fait le reste dès qu’il y a du ciel.</td>
              </tr>
              <tr>
                <td>Van quotidien, glacière</td>
                <td>100 à 150 Ah</td>
                <td>30 A</td>
                <td>Le 30 A isolé est le bon défaut Euro 6.</td>
              </tr>
              <tr>
                <td>Longue étape, 200 Ah</td>
                <td>200 Ah</td>
                <td>50 A</td>
                <td>Vérifier l’alternateur. Câble 16 à 25 mm².</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Deux heures de nationale à 30 A, c’est ~60 Ah rendus — largement de
          quoi rattraper une nuit de glacière. Calculez d’abord la conso :{" "}
          <Link href="/guides/simulateurs/electricite">Wh/j, Ah LiFePO4, Wc</Link>
          . Puis seulement le calibre du booster.
        </p>

        <h2>4. Câbler : l’ordre, pas la couleur de la gaine</h2>
        <p>
          Le DC-DC se visse dans le <strong>compartiment gauche</strong> du
          caisson (chaleur), pas collé à la LiFePO4. 8 à 10 cm d’air au-dessus.
          Le caisson 70 × 35 × 40 cm est prévu pour ça.
        </p>
        <ol className={styles.steps}>
          <li>
            <strong>1. Mesurer.</strong> Tension batterie moteur à l’arrêt, puis
            moteur chaud 10 min. Si ça oscille, vous êtes bien en alternateur
            intelligent.
          </li>
          <li>
            <strong>2. Fusibles d’abord.</strong> Porte-fusible près de la borne
            + moteur, autre près de la borne + cellule. Fusibles <em>hors</em> des
            supports tant que tout n’est pas vissé.
          </li>
          <li>
            <strong>3. Négatifs.</strong> Négatif cellule, négatif moteur (ou
            châssis propre), selon notice. Jamais le positif en premier.
          </li>
          <li>
            <strong>4. Positifs.</strong> Du DC-DC vers chaque fusible, puis
            vers chaque batterie. Cosses serties à cliquet, gaine thermo, pas
            de pince plate.
          </li>
          <li>
            <strong>5. Régler, puis charger.</strong> Profil LiFePO4, détection
            moteur ou D+. Insérer les fusibles. Contrôler le courant réel, pas
            le voyant.
          </li>
        </ol>
        <GuideFigure
          src={`${IMG}/cablage-dc-dc-anl-atelier-van.jpg`}
          alt="Câbles cuivre souple sertis, porte-fusible ANL et chargeur DC-DC fixé sur un panneau contreplaqué ventilé"
          caption="Cuivre souple, cosses serties, ANL accessible. Le contreplaqué ajouré évite le derating du boîtier."
          width={1152}
          height={864}
        />

        <h3>Sections et fusibles (ordres de grandeur, 12 V)</h3>
        <p>
          La longueur se compte <strong>aller + retour</strong>. Un DC-DC à 2 m
          de la batterie moteur, c’est 4 m de cuivre.
        </p>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <caption>Sections et fusibles selon le courant du DC-DC</caption>
            <thead>
              <tr>
                <th>Courant DC-DC</th>
                <th>Câble &lt; 3 m aller-retour</th>
                <th>3 à 6 m</th>
                <th>Fusible de chaque côté</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>18 A</td>
                <td>6 mm²</td>
                <td>10 mm²</td>
                <td>30 A</td>
              </tr>
              <tr>
                <td>30 A</td>
                <td>10 mm²</td>
                <td>16 mm²</td>
                <td>40 à 60 A</td>
              </tr>
              <tr>
                <td>50 A</td>
                <td>16 mm²</td>
                <td>25 mm²</td>
                <td>70 à 80 A</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Le fusible protège le <strong>câble</strong>, pas le gadget. Calibre
          juste au-dessus du courant max du DC-DC, jamais « ce qui restait dans
          le tiroir ». Le fusible maître ANL de la LiFePO4 (distribution) reste
          un autre fusible, collé à moins de 20 cm de la borne cellule.
        </p>
        <div className={styles.callout}>
          <p>
            <strong>Isolé ou non isolé.</strong> Sur un utilitaire récent,
            l’<strong>isolé</strong> évite les masses pourries et les
            calculateurs qui voient des fantômes. Le non isolé est moins cher,
            plus sensible aux erreurs de châssis. Pour un VASP, l’isolé se
            défend mieux sur le schéma unifilaire.
          </p>
        </div>

        <h2>5. Euro 6 : D+ ou détection de tension</h2>
        <p>
          La détection « moteur à l’arrêt » lit la tension. Quand l’alternateur
          intelligent se met en pause, la tension retombe vers 12,6 V : le
          DC-DC croit que vous êtes garé, et <strong>arrête de charger en
          roulant</strong>. C’est le piège classique.
        </p>
        <p>Parades, dans l’ordre :</p>
        <ol>
          <li>Activer le mode alternateur intelligent dans l’appli, baisser un peu les seuils.</li>
          <li>
            Si ça coupe encore : fil <strong>D+</strong> / allumage (broche L,
            &gt; 7 V moteur tournant), éventuellement via un relais.
          </li>
          <li>
            Ne pas compenser en montant à 50 A « pour rattraper ». Vous
            punissez l’alternateur, pas le logiciel.
          </li>
        </ol>

        <h2>6. Hiver : le DC-DC rattrape le solaire, il ne le remplace pas</h2>
        <p>
          Novembre, un panneau de toit 180 Wc produit souvent moins que la
          glacière. Le DC-DC paie les jours de route. Les jours de bivouac sous
          les nuages, c’est la capacité LiFePO4 — pas un booster plus gros —
          qui décide si vous ouvrez encore le frigo.
        </p>
        <p>
          Dimensionnez les deux :{" "}
          <Link href="/guides/simulateurs/electricite">simulateur électricité</Link>{" "}
          pour la conso, heures de soleil utiles à 2 ou 3 en hiver, puis le{" "}
          <Link href="/guides/simulateurs/solaire">simulateur solaire</Link>. Un
          panneau pliable au sol le midi aide plus qu’un 50 A mal câblé.
        </p>

        <h2>7. Ce que le dossier VASP veut voir</h2>
        <p>
          Le booster apparaît sur le <strong>schéma unifilaire</strong> :
          polarités, sections, calibres, coupe-circuit, ANL à moins de 20 cm.
          NF EN 1648-1. Le dossier liste aussi le reste (aérations, gaz,
          pesée). Un DC-DC mal fixé, sans fusible côté moteur, c’est un motif
          de reprise — pas un détail d’esthète.
        </p>

        <h2>Questions fréquentes</h2>
        <h3>Puis-je garder un coupleur avec une LiFePO4 ?</h3>
        <p>
          Non sur un Euro 5/6. Le relais ne limite pas le courant. Le lithium
          encaisse, l’alternateur non.
        </p>
        <h3>30 A suffisent-ils pour 100 Ah ?</h3>
        <p>
          Oui, et c’est même le bon défaut. 0,3 C, deux heures de route, la
          cellule remonte. Passez à 50 A seulement avec 200 Ah et un
          alternateur qui le permet.
        </p>
        <h3>Faut-il un fil D+ sur tous les vans ?</h3>
        <p>
          Pas toujours. Testez d’abord la détection de tension. Si le courant
          tombe à zéro alors que vous roulez, ajoutez le D+.
        </p>
        <h3>Le solaire peut-il remplacer le DC-DC ?</h3>
        <p>
          L’été, parfois. L’hiver, rarement si vous avez une glacière. Les deux
          chemins se rejoignent sur la même LiFePO4, chacun avec son fusible.
        </p>
        <p>
          Pour ne pas acheter 50 A au hasard :{" "}
          <Link href="/guides/simulateurs/electricite">lancer le simulateur électricité</Link>.
        </p>

        <h2>Matériel repère pour câbler un DC-DC Euro 6 proprement</h2>
        <p className={articleStyles.paidLinks}>{paidLinksLabel}</p>
        <ul>
          <li>
            <strong>Chargeur DC-DC 30 A (LiFePO4 / Euro 6) :</strong>{" "}
            <AmazonLink href="https://www.amazon.fr/s?k=Victron+Orion-Tr+Smart+12+12+30A&tag=gwen02a-21">
              Victron Orion-Tr Smart 12/12-30A (non isolé)
            </AmazonLink>{" "}
            ou{" "}
            <AmazonLink href="https://www.amazon.fr/s?k=Renogy+chargeur+DC-DC+30A+12V&tag=gwen02a-21">
              Renogy DC-DC 30 A
            </AmazonLink>
            .
          </li>
          <li>
            <strong>Protection près de chaque batterie :</strong>{" "}
            <AmazonLink href="https://www.amazon.fr/s?k=porte+fusible+MIDI+ANL+40A+60A+12V&tag=gwen02a-21">
              porte-fusibles + fusibles MIDI/ANL 40 A à 60 A
            </AmazonLink>
            .
          </li>
          <li>
            <strong>Câblage souple cuivre :</strong>{" "}
            <AmazonLink href="https://www.amazon.fr/s?k=cable+batterie+cuivre+souple+16mm2+rouge+noir&tag=gwen02a-21">
              câble cuivre souple 16 mm² (rouge/noir) + cosses à sertir
            </AmazonLink>
            .
          </li>
        </ul>
        <p className={articleStyles.note}>
          Calibrez toujours votre besoin en Wh avant d’acheter.
        </p>

        <h2>Pour aller plus loin</h2>
        <ul>
          <li>
            <Link href="/guides/simulateurs/electricite">Simulateur électricité</Link>
          </li>
          <li>
            <Link href="/guides/simulateurs/solaire">Simulateur solaire</Link>
          </li>
          <li>
            <Link href="/guides/kit-amenagement-fourgon-modulaire">
              Kit d’aménagement modulaire fourgon
            </Link>
          </li>
          <li>
            <Link href="/guides/solaire-van-production-reelle">
              Solaire en van : la production réelle
            </Link>
          </li>
        </ul>
      </article>

      {newsletterEnabled && <Newsletter />}
      <AmazonPartnerNote />
    </>
  );
}
