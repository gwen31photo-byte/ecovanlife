import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import styles from "./page.module.css";

const title = "Circuit vanlife 3 jours en Corrèze : Clédat, Suc au May, Gimel";
const description =
  "Boucle de 3 jours en van en Haute-Corrèze : Treignac, le village de Clédat, le Suc au May et les cascades de Gimel, avec distances, nuits et budget daté.";
const canonical = "/voyages/circuit-3-jours-correze-cledat-suc-au-may";
const IMG = "/images/voyages/circuit-3-jours-correze-cledat-suc-au-may";
const shareImage = {
  url: `${IMG}/cledat-village.jpg`,
  width: 1600,
  height: 1200,
  alt: "Une petite construction ronde en pierre au toit de chaume et une maison, dans une clairière",
};

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical },
  openGraph: {
    title: `${title} | EcoVanLife`,
    description,
    url: canonical,
    siteName: "EcoVanLife",
    locale: "fr_FR",
    type: "website",
    images: [shareImage],
  },
  twitter: {
    card: "summary_large_image",
    title: `${title} | EcoVanLife`,
    description,
    images: [shareImage],
  },
};

function TripPhoto({
  file,
  alt,
  caption,
  width,
  height,
  priority = false,
}: {
  file: string;
  alt: string;
  caption: ReactNode;
  width: number;
  height: number;
  priority?: boolean;
}) {
  return (
    <figure className={styles.figure}>
      <Image
        src={`${IMG}/${file}`}
        alt={alt}
        width={width}
        height={height}
        sizes="(max-width: 860px) 88vw, 860px"
        priority={priority}
      />
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

export default function CircuitCorrezePage() {
  return (
    <article>
      <header className={styles.hero}>
        <Image
          src={`${IMG}/cledat-village.jpg`}
          alt="Une petite construction ronde en pierre au toit de chaume et une maison, dans une clairière"
          fill
          priority
          sizes="100vw"
          className={styles.heroImage}
        />
        <div className={styles.heroContent}>
          <Link href="/voyages" className={styles.backLink}>
            ← Les carnets de route
          </Link>
          <p className={styles.dateline}>CIRCUIT VANLIFE · 3 JOURS · CORRÈZE</p>
          <h1>Circuit vanlife de 3 jours en Haute-Corrèze : Clédat, Suc au May et cascades de Gimel</h1>
          <p className={styles.subtitle}>
            Environ 116 km · départ et arrivée à l’aire de Treignac
          </p>
        </div>
      </header>

      <div className={styles.journal}>
        <p>
          Une boucle de trois jours en Haute-Corrèze, entre plateau de
          Millevaches et massif des Monédières. Elle passe par Clédat, village
          abandonné en 1963 puis sauvé par une association, monte au Suc au May,
          belvédère à 908 m, et descend vers les trois cascades de Gimel. Le
          départ et l’arrivée se font à l’aire de camping-car de Treignac, près
          du lac des Bariousses. Comptez environ 116 km et 2 h 30 au volant,
          pour un budget d’environ 19 € par jour sur la seule boucle (profil
          économe, hypothèses plus bas).
        </p>

        <TripPhoto
          file="cledat-chaumiere.jpg"
          alt="Une maison en pierre au toit de chaume à Clédat, au bord de la forêt"
          width={1600}
          height={1200}
          caption={
            <>
              Une chaumière du village de Clédat. Photo : Amalo,{" "}
              <a href="https://creativecommons.org/licenses/by-sa/3.0/deed.fr">
                CC BY-SA 3.0
              </a>{" "}
              (
              <a href="https://commons.wikimedia.org/wiki/File:Cledat1.jpg">
                Wikimedia Commons
              </a>
              ).
            </>
          }
        />

        <div className={styles.callout}>
          <p>
            <strong>À lire avant de partir</strong>
          </p>
          <p>
            <strong>Le parc des cascades de Gimel ferme l’hiver.</strong> Il est
            ouvert du 1er mars au 1er novembre (
            <a href="https://www.cascadesdegimel.com/">site officiel</a>
            ). En dehors de cette période, gardez la randonnée autour du village
            (randonnée 2).
          </p>
          <p>
            <strong>Clédat se mérite.</strong> Le village est « perdu au fond
            des bois » et l’on y arrive par des chemins non bitumés (
            <a href="https://www.visorando.com/randonnee-circuit-du-theil-a-cledat/">
              Visorando
            </a>
            ). Un van compact passe ; avec un grand camping-car, renseignez-vous
            avant.
          </p>
          <p>
            <strong>L’été, la forêt peut fermer.</strong> En 2026, la commune de
            Grandsaigne a interdit par arrêté l’accès à Clédat et à la forêt
            alentour, « pour toutes personnes, promeneurs à pieds compris », à
            cause du risque d’incendie ; le 23 août, l’interdiction courait
            toujours « jusqu’à nouvel ordre » (
            <a href="https://www.cledat-correze.fr/les-pastorales-2026/">
              site de Clédat
            </a>
            ). Date de levée <strong>à vérifier</strong> : appelez l’association
            avant de venir en été.
          </p>
          <p>
            <strong>Hauteur limitée à 2 m</strong> sur le nouveau parking
            gratuit de Gimel (
            <a href="https://www.gimellescascades.fr/actualites/nouveau-parking/">
              commune de Gimel-les-Cascades
            </a>
            ). Mesurez votre van, toit et équipements compris.
          </p>
          <p>
            <strong>Les spots de nuit viennent d’annuaires collaboratifs</strong>{" "}
            (park4night). Aucun n’est confirmé par une commune : vérifiez la
            signalétique et les arrêtés sur place.
          </p>
        </div>

        <h2>Le village</h2>
        <p>
          Clédat, sur la commune de Grandsaigne, a été fondé au XIIe siècle ; il
          comptait 37 habitants au début du XXe siècle et a été abandonné en
          1963 (
          <a href="https://www.terresdecorreze.com/site-culturel/le-village-abandonne-de-cledat/">
            office de tourisme Terres de Corrèze
          </a>
          ). Le village appartient aujourd’hui à un syndicat de trois communes,
          Bonnefond, Grandsaigne et Pradines. Depuis vingt ans, l’association
          Renaissance des Vieilles Pierres entre Millevaches et Monédières en
          assure la sauvegarde et l’animation (
          <a href="https://www.cledat-correze.fr/accueil/">site officiel de Clédat</a>
          ).
        </p>
        <p>
          On y voit une chapelle, des fontaines et des maisons de pierre aux
          toits de chaume, au milieu de la forêt de Larfeuil (
          <a href="https://www.visorando.com/randonnee-circuit-du-theil-a-cledat/">
            Visorando
          </a>
          ). <strong>Statut d’accès.</strong> Le village se visite librement à
          pied ; des visites guidées ont lieu les week-ends et jours fériés de
          juillet et août, de 15 h à 18 h 30, et sur demande pour les groupes (
          <a href="https://www.cledat-correze.fr/accueil/">site officiel</a>
          ). Respectez les bâtiments restaurés et n’entrez pas dans les maisons
          fermées.
        </p>

        <TripPhoto
          file="cledat-village.jpg"
          alt="Une petite construction ronde en pierre au toit de chaume et une maison, dans une clairière"
          width={1600}
          height={1200}
          caption={
            <>
              Le village de Clédat, en forêt de Larfeuil. Photo : Amalo,{" "}
              <a href="https://creativecommons.org/licenses/by-sa/3.0/deed.fr">
                CC BY-SA 3.0
              </a>{" "}
              (
              <a href="https://commons.wikimedia.org/wiki/File:Cledat5.jpg">
                Wikimedia Commons
              </a>
              ).
            </>
          }
        />

        <p>
          Plus au sud, le Suc au May offre un point de vue panoramique à 908 m,
          au cœur du massif des Monédières (
          <a href="https://www.tourisme-egletons.com/offres/le-suc-au-may-chaumeil-fr-4263627/">
            office de tourisme de Ventadour Égletons Monédières
          </a>
          ). À Gimel-les-Cascades, la Montane tombe en trois cascades
          successives, sur 143 m au total : le Grand Saut (45 m), la Redole
          (38 m) et la Queue de Cheval (60 m). Le parc qui les longe porte le
          nom du peintre Gaston Vuillier, qui l’a aménagé entre 1893 et 1899 (
          <a href="https://www.cascadesdegimel.com/">Parc Vuillier</a>
          ).
        </p>

        <h2>Comment venir</h2>
        <p>
          <strong>Départ.</strong> Aire Camping-Car Park de Treignac, 28 route
          de Guéret · 45.5530, 1.8107 (
          <a href="https://park4night.com/fr/place/682756">park4night</a>
          ).{" "}
          <a href="https://www.openstreetmap.org/?mlat=45.5530&mlon=1.8107#map=16/45.5530/1.8107">
            Voir l’aire sur OpenStreetMap
          </a>
          . L’aire est à 2,6 km du centre historique de Treignac, avec un accès
          direct au lac des Bariousses, à 1 km (
          <a href="https://www.terresdecorreze.com/aire-camping-car/aire-camping-car-park-de-treignac/">
            office de tourisme Terres de Corrèze
          </a>
          ).
        </p>
        <ul>
          <li>
            <strong>En train.</strong> Pas de gare à Treignac. Uzerche est sur
            la ligne Paris – Toulouse ; Bugeat et Lacelle sont sur la ligne
            Limoges – Ussel (
            <a href="https://rando-millevaches.fr/fr/trek/731968-Le-Rocher-des-Folles">
              Nature en Limousin
            </a>
            ). Un transport à la demande relie Treignac à ces gares, sur
            réservation au 0 970 870 870 ; vers Uzerche, 10 € le trajet, les
            lundis, mercredis et vendredis (
            <a href="https://www.mairietreignac.fr/transports-informations-19-correze-nouvelle-aquitaine">
              mairie de Treignac
            </a>
            ). Le circuit se fait en van : sans véhicule, seules les randonnées
            sont possibles.
          </li>
          <li>
            <strong>Depuis la gare d’Uzerche et l’A20 (Limoges, Brive).</strong>{" "}
            Depuis la gare d’Uzerche, environ 34 km et 35 min. Depuis Limoges,
            environ 75 km et 1 h par l’A20 (OpenStreetMap).
          </li>
          <li>
            <strong>Depuis l’A89 (Clermont-Ferrand, Bordeaux).</strong> Depuis
            Clermont-Ferrand, environ 150 km et 2 h par l’A89 (OpenStreetMap).
          </li>
          <li>
            <strong>Depuis la gare de Bugeat.</strong> Environ 18 km et 18 min
            par la D979 et la D940 (OpenStreetMap).
          </li>
        </ul>
        <p>
          Les distances et durées viennent d’OpenStreetMap, sans arrêts.
          Vérifiez l’itinéraire sur votre GPS : les derniers kilomètres vers
          Clédat sont des chemins forestiers.
        </p>

        <h2>Jour 1 · De Treignac au village de Clédat</h2>
        <p>
          <strong>Route.</strong> ≈ 27,9 km · 34 min (aire → Treignac 3,2 km,
          Treignac → Clédat 24,7 km). <strong>Nuit.</strong> Parking du village
          de Clédat · 45.5041, 1.9600 (<strong>à vérifier</strong>).
        </p>
        <ul>
          <li>
            <strong>Matin — Services à l’aire.</strong> La formule « parking
            5 h + services » coûte 6 € : eau, électricité, vidange des eaux
            usées et des toilettes chimiques (
            <a href="https://www.terresdecorreze.com/aire-camping-car/aire-camping-car-park-de-treignac/">
              office de tourisme
            </a>
            ). Faites le plein d’eau : il n’y en a pas de confirmée ensuite
            avant Gimel.
          </li>
          <li>
            <strong>Fin de matinée — Treignac.</strong> Petite Cité de
            Caractère (
            <a href="https://www.terresdecorreze.com/aire-camping-car/aire-camping-car-park-de-treignac/">
              office de tourisme
            </a>
            ) : vieux pont sur la Vézère, ruelles, et bureau d’information au
            1 place de la République. En été, une navette relie l’aire au bourg
            pour 1 € la journée.
          </li>
          <li>
            <strong>Après-midi — Clédat.</strong> Depuis Grandsaigne, prenez la
            direction de Bonnefond, puis, vers La Vialle, le long chemin
            forestier fléché « Clédat » ; garez-vous au début du village (
            <a href="https://www.visorando.com/randonnee-circuit-du-theil-a-cledat/">
              Visorando
            </a>
            ). Visitez le village et faites la randonnée 1 (1 h).
          </li>
          <li>
            <strong>Soir — Nuit au parking.</strong> Parking gratuit, toilettes
            sèches un peu à l’écart, panorama du Rocher à 10 min à pied ; un
            voyageur n’y a vu personne de 19 h à 8 h 30 en semaine (
            <a href="https://park4night.com/fr/place/151958">park4night</a>
            ). Aucune règle de nuit n’est publiée par le site (
            <strong>à vérifier</strong>).
          </li>
        </ul>

        <TripPhoto
          file="treignac-vieux-pont.jpg"
          alt="Le vieux pont de pierre sur la Vézère et les maisons de Treignac à flanc de coteau"
          width={1600}
          height={1067}
          caption={
            <>
              Le vieux pont de Treignac sur la Vézère. Photo : René Hourdry,{" "}
              <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.fr">
                CC BY-SA 4.0
              </a>{" "}
              (
              <a href="https://commons.wikimedia.org/wiki/File:Treignac_Vieux_Pont.jpg">
                Wikimedia Commons
              </a>
              ).
            </>
          }
        />

        <h2>Jour 2 · Le massif des Monédières et le Suc au May</h2>
        <p>
          <strong>Route.</strong> ≈ 19,3 km · 38 min (Clédat → Chaumeil 13,8 km,
          Chaumeil → Suc au May 5,6 km). <strong>Nuit.</strong> Parking de la
          table d’orientation du Suc au May · 45.4725, 1.8444 (
          <strong>à vérifier</strong>).
        </p>
        <ul>
          <li>
            <strong>Matin — Chaumeil.</strong> Rejoignez la Maison des
            Monédières, au départ de la randonnée 3 (14,5 km, 4 h, plus bas).
            Le livret découverte est sur{" "}
            <a href="https://rando-millevaches.fr/">rando-millevaches.fr</a>.
          </li>
          <li>
            <strong>Après-midi — Le Suc au May en van.</strong> Si vous ne
            marchez pas, montez directement au sommet par la D128E. Forêt de
            hêtres et de résineux, landes à bruyères et moutons ; la ferme de
            la Monédière vend ses myrtilles sauvages (
            <a href="https://www.tourisme-egletons.com/offres/le-suc-au-may-chaumeil-fr-4263627/">
              office de tourisme
            </a>
            ).
          </li>
          <li>
            <strong>Soir — Nuit au sommet.</strong> Parking en herbe, quatre
            places, tables de pique-nique et poubelles ; « possibilité d’y
            passer la nuit » selon l’annuaire, nuits calmes selon les avis,
            mais terrain pentu voire très pentu : restez sur le bitume (
            <a href="https://park4night.com/fr/place/17434">park4night</a>
            ). Repli : redescendre à l’aire de Treignac.
          </li>
        </ul>

        <TripPhoto
          file="suc-au-may-panorama.jpg"
          alt="Le plateau limousin vallonné et boisé vu depuis le sommet du Suc au May, sous un ciel d’averse"
          width={1600}
          height={1067}
          caption={
            <>
              Le plateau limousin vu du Suc au May. Photo : Babsy,{" "}
              <a href="https://creativecommons.org/licenses/by-sa/3.0/deed.fr">
                CC BY-SA 3.0
              </a>{" "}
              (
              <a href="https://commons.wikimedia.org/wiki/File:Plateau_limousin_depuis_le_Suc_au_May.JPG">
                Wikimedia Commons
              </a>
              ).
            </>
          }
        />

        <h2>Jour 3 · Les cascades de Gimel, puis retour à Treignac</h2>
        <p>
          <strong>Route.</strong> ≈ 69,1 km · 1 h 20 (Suc au May → Gimel
          28,7 km, Gimel → Treignac 40,4 km). <strong>Fin de boucle.</strong>{" "}
          Retour à l’aire de Treignac.
        </p>
        <ul>
          <li>
            <strong>Lever du jour — Le panorama.</strong> Montez à pied à la
            table d’orientation du sommet, à quelques minutes du parking.
          </li>
          <li>
            <strong>Matin — Gimel-les-Cascades.</strong> Garez-vous au nouveau
            parking gratuit (une quarantaine de places, 2 m de hauteur au
            plus), accessible en direction de la mairie, à gauche après l’aire
            de vidange des camping-cars (
            <a href="https://www.gimellescascades.fr/actualites/nouveau-parking/">
              commune
            </a>
            ). Visitez le Parc Vuillier : 6,50 € en plein tarif, 4,50 € en
            tarif réduit ; ouvert de 10 h à 18 h (19 h en juillet et août), du
            1er mars au 1er novembre (
            <a href="https://www.cascadesdegimel.com/">Parc Vuillier</a>
            ).
          </li>
          <li>
            <strong>Après-midi — Randonnée 2 ou retour.</strong> La boucle de
            la chapelle Saint-Étienne de Braguse (6,7 km, 2 h 35) complète la
            visite. Puis retour à Treignac par la D26 et la D940.
          </li>
        </ul>

        <TripPhoto
          file="gimel-redole.jpg"
          alt="Une cascade écumante sous une passerelle, entourée d’arbres"
          width={1600}
          height={1200}
          caption={
            <>
              La cascade et le pont de la Redole, à Gimel-les-Cascades. Photo :
              Accrochoc,{" "}
              <a href="https://creativecommons.org/licenses/by-sa/3.0/deed.fr">
                CC BY-SA 3.0
              </a>{" "}
              (
              <a href="https://commons.wikimedia.org/wiki/File:Cascades-de-Gimel_(3).JPG">
                Wikimedia Commons
              </a>
              ).
            </>
          }
        />

        <p>
          Le parc n’est pas accessible aux personnes à mobilité réduite et il
          est déconseillé aux personnes souffrant de problèmes cardiaques,
          selon le site officiel : les sentiers descendent fort le long des
          chutes.
        </p>

        <h2>Les sites de la boucle</h2>
        <ul>
          <li>
            <strong>Treignac et le lac des Bariousses</strong> · aire 45.5530,
            1.8107 (park4night) ; bourg 45.5366, 1.7935 (OpenStreetMap). Petite
            Cité de Caractère, vieux pont sur la Vézère.
          </li>
          <li>
            <strong>Le village de Clédat</strong> · 45.5042, 1.9597 (site
            officiel). Village abandonné en 1963, restauré par une association.
          </li>
          <li>
            <strong>Chaumeil et la Maison des Monédières</strong> · 45.4556,
            1.8809 (bourg, OpenStreetMap). Départ de la randonnée du Suc au May.
          </li>
          <li>
            <strong>Le Suc au May</strong> · 45.4725, 1.8444 (parking,
            park4night). Belvédère à 908 m sur le plateau limousin.
          </li>
          <li>
            <strong>Les cascades de Gimel (Parc Vuillier)</strong> · 45.2999,
            1.8507 (monument aux morts, Visorando). Trois chutes, 143 m au
            total.
          </li>
        </ul>

        <h2>Randonnées</h2>
        <p>
          Trois randonnées de niveaux différents prolongent la boucle. Les
          distances, dénivelés et durées sont ceux des fiches citées, qui
          appartiennent à leurs auteurs : suivez les traces sur les sites, et
          gardez le GPS allumé. Rien n’a été parcouru pour préparer ce circuit.
        </p>

        <h3>Randonnée 1 · Le circuit du Theil autour de Clédat (facile)</h3>
        <ul>
          <li>
            <strong>Départ.</strong> Village de Clédat · 45.5040, 1.9598.
            Parking gratuit au début du village.
          </li>
          <li>
            <strong>Chiffres.</strong> 3,10 km, +40 m / −40 m, durée moyenne
            1 h. Difficulté : facile.
          </li>
          <li>
            <strong>Balisage.</strong> Non précisé ; le parcours passe par le
            Rocher (point de vue), un étang et sa digue, puis revient par une
            petite route. Un randonneur signalait en 2018 un tracé difficile à
            suivre à cause de travaux forestiers (<strong>à vérifier</strong>).
          </li>
          <li>
            <strong>Eau.</strong> Le village a des fontaines ; leur potabilité
            n’est pas indiquée (<strong>à vérifier</strong>). Emportez votre
            eau.
          </li>
          <li>
            <strong>Meilleure saison.</strong> Toute l’année ; l’automne pour
            les couleurs autour de l’étang, selon un avis. Pas de source
            officielle sur la « meilleure saison » (<strong>à vérifier</strong>).
          </li>
          <li>
            <strong>Restrictions.</strong> Forêt exploitée : respectez les
            chantiers de débardage. Fermeture possible en cas de risque
            d’incendie (voir plus haut).
          </li>
          <li>
            <strong>Trace et sources.</strong>{" "}
            <a href="https://www.visorando.com/randonnee-circuit-du-theil-a-cledat/">
              Visorando · Circuit du Theil à Clédat
            </a>{" "}
            ·{" "}
            <a href="https://www.cledat-correze.fr/accueil/">
              site officiel de Clédat
            </a>
            .
          </li>
        </ul>

        <h3>Randonnée 2 · La chapelle Saint-Étienne de Braguse, à Gimel (moyenne)</h3>
        <ul>
          <li>
            <strong>Départ.</strong> Carrefour du monument aux morts de
            Gimel-les-Cascades · 45.2999, 1.8507. Pour le van, utilisez le
            parking gratuit (2 m de hauteur au plus) ou l’aire des camping-cars
            près de la mairie.
          </li>
          <li>
            <strong>Chiffres.</strong> 6,71 km, +247 m / −252 m, durée moyenne
            2 h 35. Difficulté : moyenne.
          </li>
          <li>
            <strong>Balisage.</strong> Non précisé. Le début suit la D53E4 sur
            environ 400 m : l’auteur demande une grande prudence sur cette
            route. Le parcours passe par la chapelle Saint-Étienne de Braguse
            et un ancien pont à péage.
          </li>
          <li>
            <strong>Eau.</strong> Point d’eau potable au Parc Vuillier, aux
            heures d’ouverture (
            <a href="https://www.cascadesdegimel.com/">site officiel</a>
            ) ; rien n’est indiqué sur le parcours (<strong>à vérifier</strong>).
          </li>
          <li>
            <strong>Meilleure saison.</strong> Après des pluies, pour le débit
            des cascades ; évitez les jours de verglas. Pas de source
            officielle sur la « meilleure saison » (<strong>à vérifier</strong>).
          </li>
          <li>
            <strong>Restrictions.</strong> Les trois grandes cascades sont dans
            le Parc Vuillier, payant : la randonnée ne permet de voir qu’une
            partie des chutes depuis l’extérieur.
          </li>
          <li>
            <strong>Trace et sources.</strong>{" "}
            <a href="https://www.visorando.com/randonnee-chapelle-saint-etienne-de-braguse-ancien/">
              Visorando · Chapelle Saint-Étienne de Braguse, ancien pont à péage
            </a>
            .
          </li>
        </ul>

        <h3>Randonnée 3 · Le Suc au May depuis Chaumeil (difficile)</h3>
        <ul>
          <li>
            <strong>Départ.</strong> Maison des Monédières, à Chaumeil.
            Coordonnées exactes du parking non publiées (
            <strong>à vérifier</strong>).
          </li>
          <li>
            <strong>Chiffres.</strong> 14,5 km en boucle, environ 4 h, altitude
            de 608 à 903 m. Difficulté : difficile. Le dénivelé positif diffère
            selon les sources : 468 m pour l’office de tourisme d’Égletons,
            584 m pour une autre fiche départementale (
            <strong>à vérifier</strong>).
          </li>
          <li>
            <strong>Balisage.</strong> Itinéraire inscrit au réseau de l’office
            de tourisme, avec trace GPX ; livret découverte sur{" "}
            <a href="https://rando-millevaches.fr/">rando-millevaches.fr</a>.
          </li>
          <li>
            <strong>Eau.</strong> Aucun point d’eau indiqué sur le parcours (
            <strong>à vérifier</strong>) : emportez votre eau.
          </li>
          <li>
            <strong>Meilleure saison.</strong> Fin d’été pour les myrtilles et
            les bruyères, selon la fiche. Le sommet est venteux et le parking
            peut être boueux après la pluie, selon les voyageurs.
          </li>
          <li>
            <strong>Restrictions.</strong> Landes pâturées : refermez les
            barrières et tenez les chiens en laisse près des moutons.
          </li>
          <li>
            <strong>Trace et sources.</strong>{" "}
            <a href="https://www.tourisme-egletons.com/offres/le-suc-au-may-chaumeil-fr-4263627/">
              Le Suc au May · office de tourisme de Ventadour Égletons
              Monédières
            </a>{" "}
            (GPX).
          </li>
        </ul>

        <TripPhoto
          file="gimel-queue-de-cheval.jpg"
          alt="Une chute d’eau puissante tombant entre des rochers sombres"
          width={1200}
          height={1600}
          caption={
            <>
              La Queue de Cheval, à Gimel-les-Cascades. Photo : Accrochoc,{" "}
              <a href="https://creativecommons.org/licenses/by-sa/3.0/deed.fr">
                CC BY-SA 3.0
              </a>{" "}
              (
              <a href="https://commons.wikimedia.org/wiki/File:Cascades-de-Gimel_(4).JPG">
                Wikimedia Commons
              </a>
              ).
            </>
          }
        />

        <h2>Budget estimé de la boucle</h2>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Jour</th>
                <th>Distance</th>
                <th>Carburant</th>
                <th>Repas</th>
                <th>Nuit et services</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Jour 1 · Treignac, Clédat</td>
                <td>27,9 km</td>
                <td>5 €</td>
                <td>10 €</td>
                <td>6 €</td>
                <td>21 €</td>
              </tr>
              <tr>
                <td>Jour 2 · Chaumeil, Suc au May</td>
                <td>19,3 km</td>
                <td>3 €</td>
                <td>10 €</td>
                <td>0 €</td>
                <td>13 €</td>
              </tr>
              <tr>
                <td>Jour 3 · Gimel, retour à Treignac</td>
                <td>69,1 km</td>
                <td>12 €</td>
                <td>10 €</td>
                <td>0 €</td>
                <td>22 €</td>
              </tr>
              <tr>
                <td>
                  <strong>Total</strong>
                </td>
                <td>
                  <strong>116,3 km</strong>
                </td>
                <td>
                  <strong>20 €</strong>
                </td>
                <td>
                  <strong>30 €</strong>
                </td>
                <td>
                  <strong>6 €</strong>
                </td>
                <td>
                  <strong>56 €</strong>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          <strong>Hypothèses (profil économe, pour deux).</strong> Ces montants
          concernent la seule boucle, pas le trajet pour rejoindre Treignac.
          Consommation de 8,5 L aux 100 km : <em>hypothèse à ajuster</em>, ce
          n’est pas une mesure. Prix du gazole : 2,02 € le litre, moyenne
          nationale TTC du vendredi 27 novembre 2026 (
          <a href="https://www.ecologie.gouv.fr/politiques-publiques/prix-produits-petroliers">
            DGEC, ministère de la Transition écologique
          </a>
          ). Repas : 10 € par jour pour deux, <em>estimation économe</em>.
          Services : la formule à 6 € de l’aire de Treignac. Distances
          calculées avec OpenStreetMap ; le carburant est arrondi à l’euro.
        </p>
        <p>
          <strong>Les nuits sont à 0 € seulement si les spots sont autorisés.</strong>{" "}
          Non inclus : l’entrée du Parc Vuillier (13 € pour deux adultes),
          l’accès au réseau Camping-Car Park, 5 € une fois pour toutes selon
          l’annuaire (
          <a href="https://park4night.com/fr/place/682756">park4night</a>
          ), et une nuit de repli à l’aire de Treignac, 12 à 14 € les 24 h (
          <a href="https://www.terresdecorreze.com/aire-camping-car/aire-camping-car-park-de-treignac/">
            office de tourisme
          </a>
          ). Les budgets réels dépendent aussi de l’assurance et de
          l’entretien : voir les{" "}
          <Link href="/guides">simulateurs</Link> et l’application{" "}
          <Link href="/guides/budget-vanlife">Budget Vanlife</Link>. Pour
          recalculer le carburant avec le prix actuel, utilisez le{" "}
          <Link href="/guides/simulateurs/carburant">simulateur carburant</Link>.
        </p>

        <h2>Eau et services</h2>
        <ul>
          <li>
            <strong>Treignac.</strong> Aire Camping-Car Park : eau,
            électricité, vidange des eaux usées et des toilettes chimiques,
            paiement par carte ; ouverte du 22 mai au 31 décembre 2026 selon
            l’office de tourisme (
            <a href="https://www.terresdecorreze.com/aire-camping-car/aire-camping-car-park-de-treignac/">
              Terres de Corrèze
            </a>
            ). Ouverture début 2027 <strong>à vérifier</strong>.
          </li>
          <li>
            <strong>Clédat.</strong> Toilettes sèches près du parking (
            <a href="https://park4night.com/fr/place/151958">park4night</a>
            ) ; pas d’eau potable confirmée.
          </li>
          <li>
            <strong>Suc au May.</strong> Aucun service, en dehors de tables et
            de poubelles.
          </li>
          <li>
            <strong>Gimel-les-Cascades.</strong> Aire municipale près de la
            mairie : vidange des eaux usées, stationnement gratuit ; eau et
            électricité annoncées payantes, mais la borne est souvent signalée
            hors service (
            <a href="https://www.lemondeducampingcar.fr/aire-de-service/4511">
              Le Monde du Camping-Car
            </a>
            , <strong>à vérifier</strong>). Point d’eau potable au Parc
            Vuillier pendant son ouverture.
          </li>
        </ul>

        <h2>Dormir en pleine nature : les règles</h2>
        <ul>
          <li>
            Le stationnement d’un fourgon ou d’un camping-car sur la voie
            publique est autorisé, de jour comme de nuit, s’il n’est ni
            dangereux, ni gênant, ni abusif, sans déballage de table ni de
            chaises (
            <a href="https://www.lemondeducampingcar.fr/pratique/reglementation/les-mairies-ne-peuvent-pas-interdire-le-stationnement-aux-camping-cars-mais/58772">
              Le Monde du Camping-Car
            </a>
            , qui cite le ministre de l’Intérieur et les articles R. 417-9 à
            R. 417-13 du Code de la route). Le maire peut toutefois interdire
            l’accès de certaines voies par arrêté motivé.
          </li>
          <li>
            Le camping isolé est interdit sur le rivage, dans les sites
            inscrits ou classés, aux abords des monuments historiques et dans
            un rayon de 200 m des points d’eau captés pour la consommation,
            sauf dérogation (
            <a href="https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000034355031">
              article R. 111-33 du Code de l’urbanisme
            </a>
            ). Le plan local d’urbanisme ou un arrêté du maire peut aussi
            l’interdire, si l’interdiction est affichée en mairie et sur des
            panneaux aux accès (
            <a href="https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000031721240">
              article R. 111-34
            </a>
            ).
          </li>
          <li>
            <strong>Clédat :</strong> le village est une propriété publique
            gérée par un syndicat de communes ; aucune règle de stationnement
            de nuit n’est publiée (<strong>à vérifier</strong>). En période de
            risque d’incendie, la commune peut interdire tout accès au site et
            à la forêt par arrêté, comme pendant l’été 2026.
          </li>
          <li>
            <strong>Suc au May :</strong> parking en herbe : ne roulez pas sur
            la lande et ne stationnez pas sur la pente détrempée.
          </li>
          <li>
            <strong>Feux :</strong> aucun feu ni barbecue en forêt et sur les
            landes.
          </li>
          <li>
            <strong>Propriété privée :</strong> respectez les maisons
            restaurées de Clédat, les clôtures des pâturages et les chemins
            privés. Emportez tous vos déchets.
          </li>
          <li>
            Aucun spot de nuit en pleine nature de ce circuit n’est une aire
            officielle : ils sont <strong>à vérifier</strong> sur place,
            panneaux compris.
          </li>
        </ul>

        <h2>Gabarits de route</h2>
        <ul>
          <li>
            <strong>Accès à Clédat.</strong> Routes étroites puis chemins, en
            partie non bitumés, depuis Grandsaigne ou Bonnefond (
            <a href="https://park4night.com/fr/place/151958">park4night</a>
            ). Aucune limite officielle trouvée (<strong>à vérifier</strong>).
            À éviter après de fortes pluies avec un véhicule lourd.
          </li>
          <li>
            <strong>D128E, Suc au May.</strong> Route de montagne jusqu’au
            parking du sommet ; le parking en herbe est très pentu (
            <a href="https://park4night.com/fr/place/17434">park4night</a>
            ).
          </li>
          <li>
            <strong>Gimel-les-Cascades.</strong> Nouveau parking limité à 2 m
            de hauteur (
            <a href="https://www.gimellescascades.fr/actualites/nouveau-parking/">
              commune
            </a>
            ). Un VW T4 à toit standard en est proche : mesurez, galerie
            comprise. L’accès à l’aire près de la mairie est décrit comme
            étroit par des voyageurs (<strong>à vérifier</strong>).
          </li>
          <li>
            <strong>D940, D16, D53.</strong> Routes départementales sans
            difficulté particulière.
          </li>
          <li>
            <strong>Gabarit conseillé.</strong> Un van compact.
          </li>
        </ul>

        <h2>Selon la saison</h2>
        <ul>
          <li>
            De novembre à février, le Parc Vuillier est fermé : la boucle se
            fait sans la visite des grandes cascades.
          </li>
          <li>
            En juillet et août, visites guidées de Clédat les week-ends et
            jours fériés ; mais risque de fermeture de la forêt en cas de
            sécheresse.
          </li>
          <li>Fin d’été : myrtilles et bruyères au Suc au May.</li>
          <li>
            Hiver : le plateau est froid, avec neige et verglas possibles sur
            les routes forestières ; dormir à Clédat ou au Suc au May demande
            un van équipé.
          </li>
          <li>
            La chasse peut concerner certains secteurs de forêt :
            renseignez-vous en mairie (<strong>à vérifier</strong>).
          </li>
        </ul>

        <h2>Liens utiles</h2>
        <ul>
          <li>
            <a href="https://www.cledat-correze.fr/accueil/">
              Le village abandonné de Clédat · site officiel
            </a>
          </li>
          <li>
            <a href="https://www.terresdecorreze.com/site-culturel/le-village-abandonne-de-cledat/">
              Le village abandonné de Clédat · office de tourisme Terres de
              Corrèze
            </a>
          </li>
          <li>
            <a href="https://www.terresdecorreze.com/aire-camping-car/aire-camping-car-park-de-treignac/">
              Aire Camping-Car Park de Treignac · office de tourisme Terres de
              Corrèze
            </a>
          </li>
          <li>
            <a href="https://www.tourisme-egletons.com/offres/le-suc-au-may-chaumeil-fr-4263627/">
              Le Suc au May · office de tourisme de Ventadour Égletons
              Monédières
            </a>
          </li>
          <li>
            <a href="https://www.cascadesdegimel.com/">
              Les cascades de Gimel (Parc Vuillier) · site officiel
            </a>
          </li>
          <li>
            <a href="https://www.gimellescascades.fr/actualites/nouveau-parking/">
              Nouveau parking · commune de Gimel-les-Cascades
            </a>
          </li>
          <li>
            <a href="https://www.visorando.com/randonnee-circuit-du-theil-a-cledat/">
              Circuit du Theil à Clédat · Visorando
            </a>
          </li>
          <li>
            <a href="https://www.visorando.com/randonnee-chapelle-saint-etienne-de-braguse-ancien/">
              Chapelle Saint-Étienne de Braguse, ancien pont à péage · Visorando
            </a>
          </li>
          <li>
            <a href="https://www.mairietreignac.fr/transports-informations-19-correze-nouvelle-aquitaine">
              Transports · mairie de Treignac
            </a>
          </li>
        </ul>

        <p className={styles.note}>
          Informations recueillies le 6 décembre 2026 dans des sources
          publiques, sans visite sur place ; tout ce qui est marqué « à
          vérifier » n’a pas pu être confirmé. Crédits photo : voir les
          légendes sous chaque image.
        </p>
      </div>
    </article>
  );
}
