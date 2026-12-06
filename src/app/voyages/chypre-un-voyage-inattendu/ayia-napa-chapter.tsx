import Photo, { type PhotoNumber } from "./ayia-napa-photo";
import journal from "../la-grande-boucle-de-l-ouest/page.module.css";
import chapter from "../la-grande-boucle-de-l-ouest/premiers-kilometres-chapter.module.css";
import layout from "./manchester-chapter.module.css";
import styles from "./paphos-cape-aspro-chapter.module.css";

function Single({ numero }: { numero: PhotoNumber }) {
  return <div className={layout.single}><Photo numero={numero} /></div>;
}

function Pair({ numbers }: { numbers: [PhotoNumber, PhotoNumber] }) {
  return <div className={layout.pair}>{numbers.map((numero) => <Photo key={numero} numero={numero} paired />)}</div>;
}

export default function AyiaNapaChapter() {
  return <section id="etape-5" className={`${chapter.chapter} ${styles.chapter}`} aria-labelledby="etape-5-title">
    <header id="etape-5-header" className={chapter.chapterHeader}>
      <p className={journal.dateline}>ÉTAPE 05</p>
      <div>
        <p className={journal.dateline}><time dateTime="2026-04-26">DIMANCHE 26 AVRIL 2026</time> · JOUR 5</p>
        <h2 id="etape-5-title">Des petits chats aux lumières d’Ayia Napa</h2>
        <p className={chapter.route}>Paphos → Monastère Saint-Nicolas-des-Chats → Limassol → Ayia Napa</p>
      </div>
    </header>

    <nav className={styles.dayNav} aria-label="Les moments de l’étape 05">
      <a href="#etape-4-title">← Étape 04</a>
      <a href="#saint-nicolas-des-chats-title">Le monastère</a>
      <a href="#my-mall-title">Limassol</a>
      <a href="#littoral-ayia-napa-title">Le littoral</a>
      <a href="#ayia-napa-illuminations-title">Ayia Napa de nuit</a>
    </nav>

    <div className={`${journal.prose} ${chapter.text}`}>
      <p>Il est temps pour nous de quitter Paphos et de prendre la direction d’Ayia Napa, où nous attend notre prochain hébergement. Mais avant de rejoindre l’autre côté de l’île, nous avons prévu quelques arrêts en chemin, dont un qui devrait tout particulièrement faire plaisir à notre fille.</p>
    </div>

    <section className={chapter.sequence} aria-labelledby="saint-nicolas-des-chats-title">
      <div className={`${journal.prose} ${chapter.text}`}>
        <h3 id="saint-nicolas-des-chats-title">Une petite armée de chats pour nous accueillir</h3>
        <p>Après les nombreuses rencontres félines de ces derniers jours, nous ne pouvions pas passer à côté du monastère Saint-Nicolas-des-Chats.</p>
        <p>À peine avions-nous garé notre petite voiture de location que les chats ont commencé à arriver de toutes parts. Un, deux, trois… Mais d’où sortaient-ils tous ? Une véritable petite armée était venue nous accueillir !</p>
        <p>Autant vous dire que notre fille était aux anges. Il n’en fallait pas davantage pour faire son bonheur.</p>
      </div>
      <Single numero="001" />
      <Pair numbers={["002", "003"]} />
      <div className={`${journal.prose} ${chapter.textPause}`}>
        <p>Nous avons ensuite pris la direction du monastère. Il y avait du monde et peut-être une cérémonie en cours. Ayant un peu l’impression d’être des intrus, nous n’avons pas osé nous aventurer plus loin, préférant respecter la tranquillité des lieux.</p>
        <p>Mais ce n’était pas bien grave. Notre fille avait passé un merveilleux moment avec tous ces petits chats et c’était bien là l’essentiel.</p>
      </div>
      <Pair numbers={["004", "005"]} />
    </section>

    <section className={chapter.sequence} aria-labelledby="my-mall-title">
      <div className={`${journal.prose} ${chapter.text}`}>
        <h3 id="my-mall-title">Une petite halte à Limassol</h3>
        <p>Nous poursuivons notre route jusqu’à Limassol, où nous avions prévu de découvrir la grande promenade aménagée en bord de mer.</p>
        <p>Malheureusement, impossible de trouver une place pour stationner. Tant pis, nous changeons de programme et prenons la direction du MY MALL, un grand centre commercial.</p>
        <p>Et voilà notre fille heureuse pour la deuxième fois de la journée ! Après les chats, place aux magasins.</p>
      </div>
      <Pair numbers={["008", "009"]} />
      <div className={`${journal.prose} ${chapter.textPause}`}>
        <p>Nous avons d’ailleurs été très surpris de découvrir une véritable patinoire au milieu du centre commercial. Il faut avouer que nous ne nous attendions pas vraiment à trouver une patinoire sur une île méditerranéenne !</p>
      </div>
      <Pair numbers={["013", "016"]} />
    </section>

    <section className={chapter.sequence} aria-labelledby="littoral-ayia-napa-title">
      <div className={`${journal.prose} ${chapter.text}`}>
        <h3 id="littoral-ayia-napa-title">Nos premiers pas à Ayia Napa</h3>
        <p>Nous reprenons ensuite la route vers Ayia Napa, où nous allons séjourner au Carina Hotel Apartment.</p>
      </div>
      <Single numero="018" />
      <div className={`${journal.prose} ${chapter.textPause}`}>
        <p>Une fois les bagages déposés, pas question de rester enfermés. Comme à notre habitude, c’est à pied que nous partons découvrir les environs, en prenant la direction de la mer.</p>
        <p>Et quelle belle découverte !</p>
        <p>L’eau est d’une transparence magnifique. Les petites baies, les plages de sable et les rochers sculptés par la mer se succèdent au fil de notre promenade.</p>
      </div>
      <Pair numbers={["020", "021"]} />
      <Single numero="030" />
      <Pair numbers={["023", "034"]} />
      <div className={`${journal.prose} ${chapter.textPause}`}>
        <p>La lumière de cette fin de journée donne de jolies teintes dorées aux rochers, contrastant avec le bleu de la Méditerranée.</p>
      </div>
      <Single numero="031" />
      <div id="nissi-beach" className={`${journal.prose} ${chapter.textPause}`}>
        <p>Nous poursuivons notre balade jusqu’à Nissi Beach, profitant de chaque nouveau paysage qui s’offre à nous.</p>
        <p>Voilà une première découverte d’Ayia Napa qui nous donne déjà envie d’en voir davantage.</p>
      </div>
      <Pair numbers={["036", "038"]} />
    </section>

    <section className={chapter.sequence} aria-labelledby="ayia-napa-illuminations-title">
      <div className={`${journal.prose} ${chapter.text}`}>
        <h3 id="ayia-napa-illuminations-title">Ayia Napa, quand la ville s’illumine</h3>
        <p>Après le repas, nous décidons de ressortir, cette fois en direction de la ville.</p>
        <p>Et là, quelle surprise !</p>
        <p>Nous découvrons une tout autre ambiance. Les rues sont animées, les lumières brillent de partout et les restaurants rivalisent d’originalité dans leurs décorations.</p>
      </div>
      <Pair numbers={["040", "045"]} />
      <div className={`${journal.prose} ${chapter.textPause}`}>
        <p>Entre un établissement qui nous plonge dans l’univers de la préhistoire, des façades aux décors spectaculaires et même un verre géant surmontant un restaurant, on ne sait plus où poser les yeux !</p>
      </div>
      <Pair numbers={["042", "043"]} />
      <Pair numbers={["044", "051"]} />
      <div className={`${journal.prose} ${chapter.textPause}`}>
        <p>Au détour de notre promenade, nous découvrons également un magasin consacré aux figurines de films, avec d’impressionnantes sculptures de personnages qui ne passent vraiment pas inaperçues.</p>
      </div>
      <Pair numbers={["053", "054"]} />
      <div className={`${journal.prose} ${chapter.textPause}`}>
        <p>Chaque devanture semble vouloir nous surprendre davantage que la précédente.</p>
        <p>Quel contraste avec la tranquillité des paysages que nous avions découverts quelques heures auparavant !</p>
      </div>
      <Pair numbers={["057", "058"]} />
      <div className={`${journal.prose} ${chapter.textPause}`}>
        <p>Cette journée, qui devait avant tout nous permettre de rejoindre notre nouvel hébergement, nous aura finalement réservé bien de jolies surprises.</p>
        <p>Et pour notre fille, entre les chats et les magasins, ce fut certainement une journée particulièrement réussie !</p>
      </div>
    </section>
  </section>;
}
