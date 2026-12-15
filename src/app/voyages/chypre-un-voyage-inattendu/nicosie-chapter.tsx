import { CompactPair, PhotoFigure, PhotoPair, PhotoStory } from "../photo-compositions";
import { photos } from "./nicosie-photos";
import journal from "../la-grande-boucle-de-l-ouest/page.module.css";
import chapter from "../la-grande-boucle-de-l-ouest/premiers-kilometres-chapter.module.css";
import layout from "./manchester-chapter.module.css";
import styles from "./paphos-cape-aspro-chapter.module.css";

type PhotoNumber = keyof typeof photos;

function Photo({ number, sizes }: { number: PhotoNumber; sizes?: string }) {
  return <PhotoFigure number={number} photo={photos[number]} sizes={sizes} />;
}

function Gallery({ numbers }: { numbers: [PhotoNumber] | [PhotoNumber, PhotoNumber] }) {
  if (numbers.length === 2) {
    const [first, second] = numbers;
    const a = photos[first];
    const b = photos[second];
    if ((a.width > a.height) !== (b.width > b.height)) {
      const sizes = (width: number, height: number) => width > height
        ? "(max-width: 700px) 88vw, (max-width: 1118px) 60vw, 630px"
        : "(max-width: 700px) 80vw, (max-width: 1118px) 32vw, 330px";
      return (
        <PhotoPair dimensions={[a, b]}>
          <Photo number={first} sizes={sizes(a.width, a.height)} />
          <Photo number={second} sizes={sizes(b.width, b.height)} />
        </PhotoPair>
      );
    }
  }
  const paired = numbers.length === 2;
  const sizes = paired ? "(max-width: 700px) 88vw, (max-width: 1118px) 40vw, 450px" : undefined;
  return <div className={paired ? layout.pair : layout.single}>
    {numbers.map((number) => <Photo key={number} number={number} sizes={sizes} />)}
  </div>;
}

const text = `${journal.prose} ${chapter.text}`;
const pause = `${journal.prose} ${chapter.textPause}`;

export default function NicosieChapter() {
  return <section id="etape-8" className={`${chapter.chapter} ${styles.chapter}`} aria-labelledby="etape-8-title">
    <header id="etape-8-header" className={chapter.chapterHeader}>
      <p className={journal.dateline}>ÉTAPE 08</p>
      <div>
        <p className={journal.dateline}><time dateTime="2026-04-29">MERCREDI 29 AVRIL 2026</time> · JOUR 8</p>
        <h2 id="etape-8-title">Nicosie, une ville, deux mondes</h2>
        <p className={chapter.route}>Ayia Napa → Nicosie</p>
      </div>
    </header>

    <div className={text}>
      <p>Après notre dernière nuit à Ayia Napa, nous reprenons la route en direction de Nicosie.</p>
      <p>Aujourd’hui, changement de décor ! Nous laissons derrière nous les plages et les eaux turquoise pour découvrir la capitale de Chypre, avec sa particularité d’être divisée en deux.</p>
      <p>Nous avons prévu de découvrir les deux parties de la ville au cours de cette journée.</p>
    </div>

    <section className={chapter.sequence} aria-labelledby="nicosie-ruelles-title">
      <div className={text}>
        <h3 id="nicosie-ruelles-title">Au fil des ruelles de Nicosie</h3>
        <p>Nous commençons notre promenade du côté chypriote grec, en découvrant le monument de la Liberté, les remparts et la porte de Famagouste.</p>
      </div>
      <Gallery numbers={["001"]} />
      <Gallery numbers={["002"]} />
      <Gallery numbers={["004", "005"]} />
      <div className={pause}>
        <p>Nous poursuivons ensuite notre balade dans les petites rues de la vieille ville.</p>
      </div>
      <Gallery numbers={["007", "009"]} />
      <div className={pause}>
        <p>Comme à mon habitude, je ne peux pas m’empêcher de photographier les anciennes portes en bois, les volets colorés, les jolies façades et tous ces petits détails qui attirent mon regard.</p>
      </div>
      <Gallery numbers={["010", "011"]} />
      <div className={pause}>
        <p>Au détour des ruelles, nous découvrons également plusieurs édifices religieux et de belles architectures.</p>
      </div>
      <Gallery numbers={["014", "019"]} />
      <Gallery numbers={["025", "028"]} />
      <Gallery numbers={["030", "033"]} />
      <Gallery numbers={["034"]} />
      <Gallery numbers={["036", "037"]} />
      <Gallery numbers={["045", "047"]} />
    </section>

    <section className={chapter.sequence} aria-labelledby="nicosie-passage-title">
      <div className={text}>
        <h3 id="nicosie-passage-title">Quelques pas pour changer de monde</h3>
        <p>Nous rejoignons ensuite le passage permettant d’accéder à la partie chypriote turque de Nicosie.</p>
      </div>
      <PhotoStory side="left" photo={<Photo number="048" />}>
        <div className={journal.prose}>
          <p>Nous devons présenter nos passeports aux deux postes de contrôle. Heureusement, il n’y a pas beaucoup de monde et le passage se fait assez rapidement.</p>
          <p>Ce qui nous impressionne le plus, c’est le contraste entre les deux parties de la ville.</p>
          <p>Du côté chypriote grec, nous avons eu l’impression de découvrir une ville plutôt moderne, européenne et relativement aisée. Du côté chypriote turc, certaines rues nous paraissent beaucoup plus modestes, avec de nombreuses maisons abandonnées ou très délabrées.</p>
          <p>Il est vraiment surprenant de constater une telle différence d’ambiance à seulement quelques pas de distance.</p>
        </div>
      </PhotoStory>
      <div className={pause}>
        <p>Vous souvenez-vous de nos trois sacs à dos et de notre petite stratégie concernant les vêtements, dont je vous parlais au début de ce voyage ?</p>
        <p>Nous étions partis avec des vêtements déjà bien portés afin de pouvoir libérer progressivement de la place dans nos sacs pour nos futurs achats et souvenirs.</p>
      </div>
      <Gallery numbers={["049", "050"]} />
      <div className={pause}>
        <p>Mon mari souhaitant renouveler quelques-uns de ses tee-shirts, les nombreuses boutiques de vêtements sont l’occasion de faire un peu de shopping.</p>
      </div>
      <Gallery numbers={["051", "052"]} />
      <div className={pause}>
        <p>Nous poursuivons notre promenade jusqu’à la mosquée Selimiye, qui était autrefois la cathédrale Sainte-Sophie.</p>
      </div>
      <Gallery numbers={["053", "055"]} />
      <div className={pause}>
        <p>Son architecture, avec ses grandes ouvertures gothiques et ses minarets, attire tout particulièrement mon regard.</p>
      </div>
      <Gallery numbers={["057", "058"]} />
      <Gallery numbers={["060"]} />
      <Gallery numbers={["062"]} />
      <div className={pause}>
        <p>Et comme les chats semblent avoir décidé de nous accompagner tout au long de notre voyage à Chypre, nous en découvrons un autre, confortablement installé sur ses coussins.</p>
      </div>
      <Gallery numbers={["066"]} />
      <div className={pause}>
        <p>Il y en a au moins un qui ne se fatigue pas à parcourir les ruelles de Nicosie !</p>
      </div>
      <div className={pause}>
        <p>Nous continuons notre balade entre les anciennes façades et les jolies touches de couleur. Impossible pour moi de passer devant ce magnifique bougainvillier sans sortir mon appareil photo !</p>
      </div>
      <Gallery numbers={["067", "069"]} />
      <Gallery numbers={["071", "072"]} />
      <div className={pause}>
        <p>Toutes ces découvertes nous ont ouvert l’appétit. Nous profitons d’être du côté chypriote turc pour nous arrêter déjeuner avant de reprendre notre promenade.</p>
      </div>
      <CompactPair dimensions={[photos["074"], photos["075"]]}>
        <Photo number="074" sizes="(max-width: 740px) 31vw, 223px" />
        <Photo number="075" sizes="(max-width: 740px) 55vw, 393px" />
      </CompactPair>
    </section>

    <section className={chapter.sequence} aria-labelledby="nicosie-caravanserails-title">
      <div className={text}>
        <h3 id="nicosie-caravanserails-title">À la découverte des anciens caravansérails</h3>
        <p>Nous découvrons ensuite le Büyük Han, un ancien caravansérail qui abrite aujourd’hui de petites boutiques artisanales.</p>
      </div>
      <Gallery numbers={["076"]} />
      <div className={pause}>
        <p>Avec sa grande cour intérieure, ses arcades, ses galeries et sa petite mosquée centrale, c’est un lieu qui offre de nombreuses possibilités photographiques.</p>
      </div>
      <Gallery numbers={["079", "082"]} />
      <Gallery numbers={["084", "085"]} />
      <Gallery numbers={["089"]} />
      <div className={pause}>
        <p>Nous prenons le temps de parcourir les différents niveaux, de regarder les boutiques et d’admirer les lieux sous différents angles.</p>
      </div>
      <Gallery numbers={["092", "093"]} />
      <Gallery numbers={["094", "095"]} />
      <Gallery numbers={["097"]} />
      <Gallery numbers={["102", "106"]} />
      <div className={pause}>
        <p>Nous découvrons également un second caravansérail, le Kumarcılar Han.</p>
      </div>
      <Gallery numbers={["107", "108"]} />
      <div className={pause}>
        <p>Plus petit que le précédent, il possède lui aussi beaucoup de charme avec ses murs en pierre, ses arcades et sa petite cour intérieure.</p>
      </div>
      <Gallery numbers={["109", "111"]} />
    </section>

    <section className={chapter.sequence} aria-labelledby="nicosie-repos-title">
      <div className={text}>
        <h3 id="nicosie-repos-title">Un repos bien mérité</h3>
        <p>Il est maintenant temps de regagner la partie chypriote grecque de Nicosie. Nous présentons donc une nouvelle fois nos passeports aux deux postes de contrôle.</p>
        <p>Nous récupérons ensuite notre appartement et faisons quelques courses avant de profiter d’un peu de repos.</p>
        <p>Encore une journée bien différente des précédentes, qui nous aura permis de découvrir deux ambiances très différentes au sein d’une même ville.</p>
      </div>
    </section>
  </section>;
}
