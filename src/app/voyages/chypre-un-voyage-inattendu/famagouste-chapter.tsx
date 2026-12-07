import Image from "next/image";
import { photos, type PhotoNumber } from "./famagouste-photos";
import journal from "../la-grande-boucle-de-l-ouest/page.module.css";
import chapter from "../la-grande-boucle-de-l-ouest/premiers-kilometres-chapter.module.css";
import layout from "./manchester-chapter.module.css";
import styles from "./paphos-cape-aspro-chapter.module.css";
import local from "./famagouste-chapter.module.css";

const text = `${journal.prose} ${chapter.text}`;
const pause = `${journal.prose} ${chapter.textPause}`;

function Photo({ number, paired = false }: { number: PhotoNumber; paired?: boolean }) {
  const { src, width, height, alt, caption } = photos[number];
  const wide = width > height;
  return <figure data-photo-number={number} className={`${chapter.photo} ${wide ? chapter.landscape : chapter.portrait}`}>
    <Image src={src} width={width} height={height} alt={alt} loading="lazy"
      sizes={paired ? "(max-width: 700px) 88vw, (max-width: 1118px) 40vw, 450px"
        : wide ? "(max-width: 1118px) 88vw, 950px" : "(max-width: 700px) 80vw, 420px"} />
    <figcaption>{caption}</figcaption>
  </figure>;
}

function Single({ number, large = false }: { number: PhotoNumber; large?: boolean }) {
  return <div className={large ? layout.single : `${layout.single} ${local.standard}`}
    data-photo-format={large ? "large" : undefined}><Photo number={number} /></div>;
}

function Pair({ numbers }: { numbers: [PhotoNumber, PhotoNumber] }) {
  return <div className={layout.pair}>{numbers.map((number) => <Photo key={number} number={number} paired />)}</div>;
}

export default function FamagousteChapter() {
  return <section id="etape-6" className={`${chapter.chapter} ${styles.chapter}`} aria-labelledby="etape-6-title">
    <header id="etape-6-header" className={chapter.chapterHeader}>
      <p className={journal.dateline}>ÉTAPE 06</p>
      <div>
        <p className={journal.dateline}><time dateTime="2026-04-27">LUNDI 27 AVRIL 2026</time> · JOUR 6</p>
        <h2 id="etape-6-title">De la ville fantôme aux eaux turquoise de Nissi Beach</h2>
        <p className={chapter.route}>Ayia Napa → Deryneia → Varosha → Famagouste → Ayia Napa</p>
      </div>
    </header>

    <section className={chapter.sequence} aria-labelledby="deryneia-title">
      <div className={text}>
        <h3 id="deryneia-title">Une journée de l’autre côté de Chypre</h3>
        <p>Aujourd’hui, c’est Bernard qui a choisi notre destination. Il tenait absolument à découvrir la ville fantôme de Varosha, située dans la partie nord de Chypre.</p>
        <p>Nous prenons donc notre petite voiture de location en direction du point de passage de Deryneia. Mais il y a un petit inconvénient : notre agence de location nous a précisé que nous n’étions pas autorisés à nous rendre dans cette partie de l’île avec notre véhicule.</p>
        <p>Nous laissons donc notre petite voiture sur un parking non loin du point de passage et poursuivons notre chemin à pied.</p>
      </div>
      <Single number="041" />
      <div className={pause}>
        <p>Sur place, une personne se charge d’appeler des taxis à la demande des touristes. Pour 20 euros, nous voilà en route vers la fameuse ville fantôme.</p>
      </div>
    </section>

    <section className={chapter.sequence} aria-labelledby="varosha-title">
      <div className={text}>
        <h3 id="varosha-title">Varosha, une ville où le temps s’est arrêté</h3>
        <p>Nous partons à la découverte des rues de Varosha, une ancienne station balnéaire abandonnée en 1974.</p>
      </div>
      <Pair numbers={["001", "008"]} />
      <Pair numbers={["010", "018"]} />
      <div className={pause}>
        <p>C’est à la fois impressionnant et émouvant de se promener au milieu de tous ces bâtiments abandonnés. Des hôtels, des commerces, des habitations, d’anciennes enseignes encore visibles… On imagine facilement toute la vie qu’il pouvait y avoir autrefois dans ces rues.</p>
      </div>
      <Pair numbers={["006", "024"]} />
      <Pair numbers={["002", "005"]} />
      <Pair numbers={["007", "050"]} />
      <div className={pause}>
        <p>Bernard est tout de même un peu déçu. Il espérait retrouver des meubles, des objets du quotidien, des traces de la vie des anciens habitants. Mais les lieux semblent avoir été pillés et il ne reste plus grand-chose à voir à l’intérieur des bâtiments. De nombreuses rues sont également inaccessibles.</p>
      </div>
      <Single number="013" large />
      <Pair numbers={["014", "049"]} />
      <Single number="051" />
      <div className={pause}>
        <p>Au fil de notre promenade, nous découvrons la plage. Le contraste est saisissant entre la beauté de la mer et tous ces grands hôtels abandonnés qui bordent le littoral.</p>
      </div>
      <Single number="020" large />
      <div className={pause}>
        <p>Un café accueille aujourd’hui les visiteurs, mais toute une partie du front de mer reste à l’abandon. Quel dommage de voir un si bel endroit ainsi délaissé !</p>
      </div>
      <Single number="022" />
      <div className={pause}>
        <p>Cette visite nous aura vraiment marqués. C’est une chose de voir des images de cette ville fantôme, mais c’en est une autre de se retrouver au milieu de ses rues.</p>
        <p>Avant de poursuivre notre journée, nous faisons une petite pause face à la mer pour goûter au café turc. Un goût bien particulier, assez éloigné de nos habitudes ! Mais c’est aussi cela, voyager : découvrir de nouvelles saveurs et de nouvelles traditions.</p>
      </div>
      <Pair numbers={["057", "058"]} />
    </section>

    <section className={chapter.sequence} aria-labelledby="famagouste-title">
      <div className={text}>
        <h3 id="famagouste-title">Une promenade dans les rues de Famagouste</h3>
        <p>Après notre visite de Varosha, nous rejoignons à pied la vieille ville de Famagouste.</p>
      </div>
      <Pair numbers={["027", "029"]} />
      <div className={pause}>
        <p>Nous découvrons ses imposants remparts, ses ruelles et les magnifiques vestiges de l’église Saint-Georges-des-Grecs.</p>
      </div>
      <Pair numbers={["064", "065"]} />
      <Pair numbers={["066", "068"]} />
      <Single number="035" large />
      <div className={pause}>
        <p>Nous aurions également aimé visiter l’ancienne cathédrale Saint-Nicolas, aujourd’hui devenue la mosquée Lala Mustafa Pacha, mais malheureusement, elle était fermée lors de notre passage.</p>
      </div>
      <Pair numbers={["069", "072"]} />
      <Single number="077" large />
      <Pair numbers={["075", "078"]} />
      <div className={pause}>
        <p>Au cours de notre promenade, nous finissons par nous perdre un peu. Je sors alors mon téléphone pour consulter Polarsteps et essayer de nous situer.</p>
        <p>Quelle mauvaise surprise ! À peine cinq secondes de connexion et me voilà avec 79 euros de frais hors forfait ! Autant vous dire que ça m’a vite calmée !</p>
        <p>Un petit conseil si vous envisagez de découvrir la partie nord de Chypre : pensez à désactiver les données mobiles en itinérance et à télécharger vos cartes avant de partir. Les conditions de votre forfait peuvent être différentes de celles appliquées dans le sud de l’île.</p>
        <p>Puis vient l’heure de manger. Au menu, une pizza énorme et vraiment délicieuse ! De quoi nous remettre de nos petites mésaventures.</p>
      </div>
      <Single number="079" />
      <div className={pause}>
        <p>Après cette promenade, nous rappelons notre taxi qui, pour 20 euros supplémentaires, nous ramène au point de passage de Deryneia. Nous retrouvons notre petite voiture et reprenons la direction d’Ayia Napa.</p>
      </div>
    </section>

    <section className={chapter.sequence} aria-labelledby="nissi-beach-etape-6-title">
      <div className={text}>
        <h3 id="nissi-beach-etape-6-title">Une baignade à Nissi Beach</h3>
        <p>De retour à Ayia Napa, direction la fameuse plage de Nissi Beach, cette fois-ci pour profiter d’une petite baignade.</p>
      </div>
      <Pair numbers={["080", "082"]} />
      <div className={pause}>
        <p>Avec ses eaux turquoise, la plage donne vraiment envie de se jeter à l’eau. Mais en cette fin de mois d’avril, l’eau est encore bien froide ! Nous ne nous attardons donc pas très longtemps.</p>
      </div>
      <Single number="085" large />
      <Pair numbers={["083", "088"]} />
      <Pair numbers={["087", "090"]} />
    </section>

    <section className={chapter.sequence} aria-labelledby="ayia-napa-etape-6-title">
      <div className={text}>
        <h3 id="ayia-napa-etape-6-title">Une dernière balade dans les rues d’Ayia Napa</h3>
        <p>Comme la veille, nous terminons notre journée en nous promenant dans les rues animées d’Ayia Napa.</p>
        <p>Même si la station balnéaire possède de très belles plages, nous devons avouer que nous avons moins accroché à son ambiance. Trop touristique, trop festive à notre goût, ce n’est pas vraiment ce que nous recherchons lorsque nous voyageons.</p>
        <p>Nous avons largement préféré l’ambiance de Paphos, qui nous correspond davantage.</p>
        <p>Mais chaque destination a son charme, et c’est aussi en découvrant des endroits différents que l’on apprend à mieux connaître ses propres envies de voyage.</p>
        <p id="carina-etape-6">Après cette dernière promenade, nous retrouvons notre hébergement, le Carina Hotel Apartment, pour une deuxième nuit à Ayia Napa.</p>
      </div>
      <Single number="092" />
      <Pair numbers={["093", "094"]} />
    </section>
  </section>;
}
