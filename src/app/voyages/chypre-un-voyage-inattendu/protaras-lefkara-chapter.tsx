import Image from "next/image";
import { photos } from "./protaras-lefkara-photos";
import journal from "../la-grande-boucle-de-l-ouest/page.module.css";
import chapter from "../la-grande-boucle-de-l-ouest/premiers-kilometres-chapter.module.css";
import layout from "./manchester-chapter.module.css";
import styles from "./paphos-cape-aspro-chapter.module.css";

type PhotoNumber = keyof typeof photos;

function Gallery({ numbers }: { numbers: [PhotoNumber] | [PhotoNumber, PhotoNumber] }) {
  const paired = numbers.length === 2;
  return <div className={paired ? layout.pair : layout.single}>
    {numbers.map((number) => {
      const { src, width, height, alt, caption } = photos[number];
      const wide = width > height;
      return <figure key={number} data-photo-number={number} className={`${chapter.photo} ${wide ? chapter.landscape : chapter.portrait}`}>
        <Image src={src} width={width} height={height} alt={alt} loading="lazy"
          sizes={paired ? "(max-width: 700px) 88vw, (max-width: 1118px) 40vw, 450px"
            : wide ? "(max-width: 1118px) 88vw, 950px" : "(max-width: 700px) 80vw, 420px"} />
        <figcaption>{caption}</figcaption>
      </figure>;
    })}
  </div>;
}

const text = `${journal.prose} ${chapter.text}`;
const pause = `${journal.prose} ${chapter.textPause}`;

export default function ProtarasLefkaraChapter() {
  return <section id="etape-7" className={`${chapter.chapter} ${styles.chapter}`} aria-labelledby="etape-7-title">
    <header id="etape-7-header" className={chapter.chapterHeader}>
      <p className={journal.dateline}>ÉTAPE 07</p>
      <div>
        <p className={journal.dateline}><time dateTime="2026-04-28">MARDI 28 AVRIL 2026</time> · JOUR 7</p>
        <h2 id="etape-7-title">Des grottes marines aux ruelles de Lefkara</h2>
        <p className={chapter.route}>Ayia Napa → Protaras → Lefkara → Ayia Napa</p>
      </div>
    </header>

    <section className={chapter.sequence} aria-labelledby="protaras-title">
      <div className={text}>
        <h3 id="protaras-title">Une sortie en mer à Protaras</h3>
        <p>La veille au soir, nous nous étions demandé ce que nous pourrions faire pour notre dernière journée à Ayia Napa. L’idée d’une sortie en bateau nous a alors séduits, avec la possibilité pour notre fille de nager avec les tortues marines.</p>
        <p>Nous avons donc réservé nos places à bord d’un bateau à vision sous-marine au départ de Protaras.</p>
      </div>
      <Gallery numbers={["087"]} />
      <div className={pause}>
        <p>En nous dirigeant vers le port, nous découvrons au passage une devanture particulièrement colorée et originale, qui attire mon regard.</p>
      </div>
      <Gallery numbers={["126", "032"]} />
      <Gallery numbers={["034"]} />
      <div className={pause}>
        <p>Puis nous embarquons à bord du Dolphin Submarine pour découvrir le littoral depuis la mer.</p>
      </div>
      <Gallery numbers={["036", "023"]} />
      <Gallery numbers={["001", "007"]} />
      <Gallery numbers={["078"]} />
      <div className={pause}>
        <p>Et quelle belle surprise pour moi ! Je ne savais pas que cette excursion allait nous permettre de découvrir les magnifiques grottes marines, les fameuses Sea Caves.</p>
      </div>
      <Gallery numbers={["028", "041"]} />
      <Gallery numbers={["094"]} />
      <Gallery numbers={["048", "116"]} />
      <Gallery numbers={["097"]} />
      <div className={pause}>
        <p>Comme à Cape Aspro quelques jours auparavant, j’ai été émerveillée par la beauté de ce littoral. Les falaises sculptées par la mer, les formations rocheuses et les magnifiques nuances de bleu de l’eau offrent un spectacle dont je ne me lasse pas. Ce sont des paysages que j’affectionne tout particulièrement et, bien évidemment, mon appareil photo n’a pas eu beaucoup de répit !</p>
      </div>
      <Gallery numbers={["093", "108"]} />
      <Gallery numbers={["105"]} />
      <Gallery numbers={["056", "101"]} />
      <Gallery numbers={["111"]} />
      <Gallery numbers={["110", "119"]} />
      <Gallery numbers={["118"]} />
      <Gallery numbers={["051", "054"]} />
      <div className={pause}>
        <p>Au cours de notre balade en mer, nous apercevons également un charmant petit port avec ses bateaux et sa petite chapelle blanche et bleue. Nous ne pouvons pas y descendre, mais nous profitons de la vue depuis le bateau.</p>
      </div>
      <Gallery numbers={["070", "071"]} />
    </section>

    <section className={chapter.sequence} aria-labelledby="tortues-title">
      <div className={text}>
        <h3 id="tortues-title">Des tortues qui se font attendre</h3>
        <p>En revanche, la découverte des fonds marins s’est révélée un peu moins spectaculaire que nous l’espérions. Nous ne voyions pas grand-chose sous l’eau et les tortues n’étaient malheureusement pas au rendez-vous.</p>
      </div>
      <Gallery numbers={["037", "042"]} />
      <div className={pause}>
        <p>Notre fille était un peu déçue. L’eau étant encore trop froide à notre goût et les tortues absentes, nous avons finalement renoncé à nous baigner.</p>
      </div>
      <Gallery numbers={["061", "063"]} />
      <div className={pause}>
        <p>Malgré cette petite déception, nous avons apprécié cette sortie en mer qui nous a permis de découvrir la beauté du littoral sous un autre angle.</p>
      </div>
      <Gallery numbers={["102", "114"]} />
      <Gallery numbers={["124"]} />
    </section>

    <section className={chapter.sequence} aria-labelledby="lefkara-title">
      <div className={text}>
        <h3 id="lefkara-title">Lefkara, le plaisir de retrouver un village authentique</h3>
        <p>Après cette escapade en mer, nous avions envie de changer complètement de décor.</p>
        <p>Les grands hôtels et l’ambiance très touristique d’Ayia Napa commençaient à nous donner envie de retrouver ces petits villages typiques que nous aimons tant découvrir au cours de nos voyages.</p>
        <p>Nous avons donc pris la direction de Lefkara.</p>
      </div>
      <Gallery numbers={["128", "132"]} />
      <div className={pause}>
        <p>Et là, nous avons retrouvé tout ce que nous aimons : de jolies maisons en pierre, des ruelles pleines de charme et cette ambiance si différente des grandes stations balnéaires.</p>
      </div>
      <Gallery numbers={["140"]} />
      <Gallery numbers={["149", "137"]} />
      <Gallery numbers={["148"]} />
      <div className={pause}>
        <p>Un magnifique village où il fait bon se promener, prendre son temps et laisser son regard s’attarder sur les petits détails.</p>
      </div>
      <Gallery numbers={["168", "165"]} />
      <Gallery numbers={["161", "171"]} />
      <Gallery numbers={["154"]} />
      <div className={pause}>
        <p>Au détour de notre promenade, un petit véhicule blanc attire également notre attention. En le voyant, nous nous faisons la même réflexion : il ferait un très beau van aménagé ! Même en voyage sans Merlou, on ne se refait pas…</p>
      </div>
      <Gallery numbers={["141"]} />
    </section>

    <section className={chapter.sequence} aria-labelledby="eglise-lefkara-title">
      <div className={text}>
        <h3 id="eglise-lefkara-title">Une église aux mille reflets dorés</h3>
        <p>Notre promenade nous conduit également à découvrir l’église du village.</p>
      </div>
      <Gallery numbers={["189"]} />
      <div className={pause}>
        <p>Si son architecture extérieure est déjà très belle, c’est en pénétrant à l’intérieur que nous sommes véritablement impressionnés. Les nombreuses icônes, les sculptures et les dorures qui ornent l’iconostase offrent un spectacle d’une incroyable richesse.</p>
      </div>
      <Gallery numbers={["187", "188"]} />
      <div className={pause}>
        <p>Quel contraste entre la simplicité des vieilles pierres des ruelles et toute cette profusion de dorures à l’intérieur de l’église !</p>
      </div>
      <Gallery numbers={["193", "173"]} />
      <Gallery numbers={["181", "175"]} />
      <Gallery numbers={["184", "182"]} />
      <div className={pause}>
        <p>Nous poursuivons ensuite notre découverte du village, entre passages voûtés, balcons en bois, portes colorées et petites ruelles pavées. Et bien sûr, un petit chat vient compléter notre collection de rencontres félines chypriotes.</p>
      </div>
      <Gallery numbers={["159"]} />
      <Gallery numbers={["185", "183"]} />
      <Gallery numbers={["191"]} />
      <Gallery numbers={["194", "195"]} />
    </section>

    <section className={chapter.sequence} aria-labelledby="ayia-napa-etape-7-title">
      <div className={text}>
        <h3 id="ayia-napa-etape-7-title">Une dernière nuit à Ayia Napa</h3>
        <p>Après cette belle journée entre mer et village de caractère, nous avons repris la route vers notre hébergement, le Carina Hotel Apartment, pour notre troisième et dernière nuit à Ayia Napa.</p>
        <p>Avec un peu de recul, nous n’aurions probablement pas choisi de passer trois nuits dans cette station balnéaire. Nous nous sentons davantage à notre place dans des endroits plus authentiques et moins touristiques.</p>
        <p>Mais nous ne regrettons pas pour autant cette étape. Voyager, c’est aussi découvrir des lieux qui nous correspondent un peu moins, se laisser surprendre et apprendre à mieux connaître nos propres envies.</p>
        <p>Et demain, de nouvelles découvertes nous attendent…</p>
      </div>
    </section>
  </section>;
}
