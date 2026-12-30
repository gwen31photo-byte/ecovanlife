import { PhotoFigure } from "../photo-compositions";
import { TravelGear } from "../travel-gear";
import Image from "next/image";
import { photos } from "./manchester-photos";
import journal from "../la-grande-boucle-de-l-ouest/page.module.css";
import styles from "../la-grande-boucle-de-l-ouest/premiers-kilometres-chapter.module.css";
import layout from "./manchester-chapter.module.css";

type PhotoNumber = (typeof photos)[number]["numero"];
function Photo({ numero, wide = false }: { numero: PhotoNumber; wide?: boolean }) {
  const photo = photos.find((item) => item.numero === numero)!;
  return <figure className={`${styles.photo} ${wide ? styles.medium : styles.portrait}`}>
    <Image src={photo.src} width={photo.width} height={photo.height} alt={photo.alt}
      sizes={wide ? "(max-width: 700px) 88vw, (max-width: 941px) 85vw, 800px" : "(max-width: 700px) 80vw, (max-width: 1000px) 36vw, 420px"} />
    <figcaption>{photo.caption}</figcaption>
  </figure>;
}
function Pair({ numbers }: { numbers: [PhotoNumber, PhotoNumber] }) {
  return <div className={layout.pair}>{numbers.map((numero) => <Photo key={numero} numero={numero} />)}</div>;
}

export default function ManchesterChapter() {
  return <section id="etape-1" className={styles.chapter} aria-labelledby="etape-1-title">
    <header className={styles.chapterHeader}>
      <p className={journal.dateline}>ÉTAPE 01</p>
      <div><p className={journal.dateline}>22 AVRIL 2026 · JOUR 1</p>
        <h2 id="etape-1-title">De Toulouse à une nuit à Manchester</h2>
        <p className={styles.route}>Toulouse-Blagnac → Manchester</p>
      </div>
    </header>
    <section className={styles.sequence} aria-labelledby="toulouse-title">
      <div className={styles.departure}>
        <Photo numero="001" />
        <div className={journal.prose}>
          <p className={journal.dateline}>MERCREDI 22 AVRIL 2026</p>
          <h3 id="toulouse-title">Trois sacs à dos, et c’est parti</h3>
          <p>Cette fois, nous avons laissé les valises de côté : un seul sac à dos cabine chacun, notamment pour éviter le prix des bagages en soute. Sur la photo, mon mari et ma fille avancent de dos, leurs sacs sur les épaules : le voyage commence.</p>
          <p>Nous avions aussi emporté des vêtements déjà usés, avec l’idée de libérer de la place au fil du séjour pour rapporter des vêtements neufs et des souvenirs.</p>
          <p>À Toulouse-Blagnac, notre vol décolle à 16 h 40. Première destination : Manchester, où nous arrivons à 17 h 45, heure locale.</p>
        </div>
      </div>
      <TravelGear
        id="sacs-a-dos"
        title="Voyager deux semaines avec un simple sac à dos"
        photo={<PhotoFigure number="coffre" sizes="(max-width: 700px) 86vw, 290px" photo={{
          src: "/images/voyages/chypre-un-voyage-inattendu/manchester/sacs-a-dos-coffre.webp",
          width: 1344,
          height: 995,
          alt: "Trois sacs à dos noirs dans le coffre de notre voiture avant le départ pour Toulouse-Blagnac",
          caption: "Nos trois sacs à dos dans le coffre de notre voiture, prêts pour le départ vers l’aéroport de Toulouse-Blagnac.",
        }} />}
        amazonUrl="https://www.amazon.fr/dp/B0FLVK1L4W?th=1&linkCode=ll2&tag=gwen02a-21&linkId=bd192072c761c9135329d11822f0144c&gaOptInStatus=true&ref_=as_li_ss_tl"
        linkLabel="Voir notre sac à dos sur Amazon"
      >
        <p>Pour ce voyage, nous avions choisi trois sacs à dos cabine identiques de 24 litres, aux dimensions de 40 × 30 × 20 cm.</p>
        <p>Notre principale inquiétude était de réussir à emporter tout ce dont nous avions besoin pour deux semaines de voyage, tout en respectant les dimensions imposées par Ryanair au moment de notre voyage.</p>
        <p>Finalement, nous avons réussi à tout faire rentrer ! Les sangles de compression nous ont permis de bien resserrer nos sacs et nous n’avons rencontré aucun problème lors des contrôles de nos bagages.</p>
        <p>Nous sommes vraiment contents de notre achat et nous comptons bien réutiliser ces sacs à dos lors de nos prochains voyages.</p>
      </TravelGear>
      <Pair numbers={["002", "003"]} />
    </section>
    <section className={styles.sequence} aria-labelledby="manchester-title">
      <div className={`${journal.prose} ${styles.text}`}>
        <h3 id="manchester-title">Une soirée à Manchester</h3>
        <p>Une fois arrivés, nous prenons le train depuis l’aéroport pour rejoindre le centre-ville. Nous profitons de cette escale pour nous promener dans Manchester et découvrir ses beaux bâtiments illuminés.</p>
      </div>
      <Pair numbers={["004", "005"]} />
      <div className={styles.evening}>
        <Photo numero="006" />
        <div className={journal.prose}><p>Au fil de la promenade, nous découvrons aussi ce bus jaune à impériale. Entre les façades et les lumières du soir, je garde quelques images de cette première escale.</p></div>
      </div>
      <Pair numbers={["010", "012"]} />
      <div className={layout.single}><Photo numero="013" /></div>
      <Pair numbers={["015", "016"]} />
      <div className={layout.single}><Photo numero="018" wide /></div>
      <div className={`${journal.prose} ${styles.closing}`}>
        <p>Nous faisons une petite pause chez McDonald’s. Nous remarquons que les prix sont plus élevés qu’en France ! Puis il est temps de reprendre le chemin de l’aéroport : c’est là que nous allons passer la nuit.</p>
      </div>
    </section>
    <section className={styles.sequence} aria-labelledby="aeroport-title">
      <div className={styles.departure}>
        <Photo numero="019" />
        <div className={journal.prose}>
          <p className={journal.dateline}>DANS LA NUIT DU 22 AU 23 AVRIL</p>
          <h3 id="aeroport-title">La nuit commence à l’aéroport</h3>
          <p>Notre prochain vol est prévu le jeudi 23 avril à 5 h 50, direction Paphos. En attendant, nous essayons de dormir un peu à l’aéroport.</p>
          <p>Mon mari et ma fille y arrivent un peu. Pour moi, c’est plus compliqué : je suis moins à l’aise avec les voyages en avion, et mon petit van me manque déjà !</p>
        </div>
      </div>
      <div className={layout.single}><Photo numero="020" wide /></div>
    </section>
  </section>;
}
