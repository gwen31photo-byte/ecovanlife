import type { Metadata } from "next";
import Image from "next/image";
import { PageIntro, TextLink } from "@/components/ui";
import styles from "./page.module.css";

const title = "À propos — Notre histoire | EcoVanLife";
const description =
  "Découvrez l’histoire d’EcoVanLife : des voyages en famille, Merlou notre Volkswagen T4, une passion pour la photographie et l’envie de partager la beauté du monde.";
const imageDirectory = "/images/a-propos";
const heroAlt = "Merlou, notre van rouge et blanc, près d’une table de pique-nique au pied des ruines d’un château";
const shareImage = {
  url: `${imageDirectory}/merlou-partage.jpg`,
  width: 1200,
  height: 630,
  alt: heroAlt,
};
const channelUrl = "https://www.youtube.com/@voyagescampingcarlessimnan5791";
const wideSizes = "(max-width: 700px) calc(100vw - 40px), (max-width: 1120px) 90vw, 1040px";
const columnSizes = "(max-width: 700px) calc(100vw - 40px), (max-width: 1120px) 46vw, 540px";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: "/a-propos" },
  openGraph: {
    title,
    description,
    url: "/a-propos",
    type: "website",
    locale: "fr_FR",
    siteName: "EcoVanLife",
    images: [shareImage],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [shareImage],
  },
};

export default function Page() {
  return (
    <>
      <PageIntro
        eyebrow="DERRIÈRE ECOVANLIFE"
        title="L’envie d’aller voir plus loin."
        description="Des voyages en famille, une passion pour la photographie et l’envie de partager toute la beauté du monde qui nous entoure."
        showDemoNote={false}
      />

      <article className={styles.story}>
        <Image
          src={`${imageDirectory}/merlou-pique-nique-chateau.webp`}
          alt={heroAlt}
          width={1920}
          height={1446}
          sizes={wideSizes}
          preload
        />

        <section className={styles.chapter} aria-labelledby="aventure-en-famille">
          <div className={styles.prose}>
            <h2 id="aventure-en-famille">Une aventure qui a commencé en famille</h2>
            <p>Notre goût pour le voyage remonte à une quinzaine d’années. À l’époque, nos deux garçons participaient à des compétitions de vélo et souhaitaient également suivre le Tour de France. C’est ainsi que nous avons commencé à prendre la route en famille, au rythme des compétitions et des découvertes.</p>
            <p>Notre premier compagnon de voyage était un camping-car capucine. Mais au fil du temps, nous l’avons trouvé trop encombrant, notamment parce qu’il ne pouvait pas vraiment nous servir de véhicule au quotidien.</p>
            <p>Nous avons alors choisi un Peugeot Boxer, que nous avons entièrement aménagé nous-mêmes. Une nouvelle aventure commençait, celle de créer notre propre petit espace de vie sur roues.</p>
            <p>Face aux interrogations concernant l’évolution des règles d’homologation des fourgons aménagés, nous avons ensuite opté pour un fourgon Adria, déjà aménagé.</p>
          </div>

          <div className={styles.archive}>
            <figure>
              <Image
                src={`${imageDirectory}/boxer-et-adria.webp`}
                alt="Deux fourgons blancs garés côte à côte, le Boxer derrière l’Adria"
                width={1200}
                height={674}
                sizes={columnSizes}
              />
              <figcaption>Deux compagnons de route réunis : notre Peugeot Boxer aménagé par nos soins, à l’arrière, et notre fourgon Adria, au premier plan.</figcaption>
            </figure>
            <Image
              src={`${imageDirectory}/adria-montagnes-enneigees.webp`}
              alt="Notre fourgon Adria sur une route au pied de sommets enneigés"
              width={1200}
              height={800}
              sizes={columnSizes}
            />
          </div>

          <div className={styles.prose}>
            <h2>Merlou, notre petite maison sur roues</h2>
            <p>Les années ont passé et notre famille a évolué. L’un de nos garçons avait quitté la maison, tandis que le second nous accompagnait de moins en moins dans nos escapades. Nous voyagions désormais essentiellement à trois, avec notre fille.</p>
            <p>Nos besoins avaient changé. Nous n’avions plus besoin d’un véhicule aussi grand. À cela s’ajoutaient nos préoccupations concernant les restrictions de circulation liées aux vignettes Crit’Air, notre Adria étant équipé d’un moteur diesel.</p>
            <p>Nous avions envie d’un véhicule encore plus compact, qui nous permettrait de passer partout, d’emprunter les petites routes et de découvrir de nouveaux endroits avec davantage de liberté.</p>
            <p>Puis un jour, nous avons eu un coup de cœur pour un Volkswagen T4 Multivan rouge et blanc, équipé d’un moteur essence. Il correspondait à notre envie de changer de motorisation et de voyager avec un véhicule plus compact. Mon mari avait envie de découvrir ce modèle, et c’est ainsi que Merlou est entré dans notre vie.</p>
            <p>Déjà équipé d’un couchage, il ne restait plus qu’à l’adapter à notre façon de voyager. Nous avons retiré des sièges, fabriqué des tiroirs de rangement à l’arrière et réalisé un petit meuble aux couleurs de Merlou, rouge et blanc, bien entendu !</p>
            <p>Notre aménagement continue d’évoluer au fil de nos voyages. Depuis l’été 2026, nous avons notamment remplacé nos toilettes chimiques par des toilettes sèches.</p>
            <p>Aujourd’hui, Merlou est notre petite maison sur roues, pensée et personnalisée au gré de nos besoins et de nos envies d’évasion.</p>
          </div>

          <div className={styles.merlou}>
            <div className={styles.landscapes}>
              <Image
                src={`${imageDirectory}/merlou-volkswagen-t4.webp`}
                alt="Merlou, notre Volkswagen T4 Multivan rouge et blanc, vu de trois quarts"
                width={1200}
                height={699}
                sizes={columnSizes}
              />
              <Image
                src={`${imageDirectory}/merlou-dans-la-nature.webp`}
                alt="Merlou près d’un muret de pierres, avec des collines à l’horizon"
                width={1200}
                height={904}
                sizes={columnSizes}
              />
            </div>
            <Image
              src={`${imageDirectory}/merlou-interieur-en-voyage.webp`}
              alt="Le couchage de Merlou préparé pour le voyage, à côté du petit meuble rouge et blanc"
              width={960}
              height={1275}
              sizes={columnSizes}
            />
          </div>
        </section>

        <section className={`${styles.chapter} ${styles.photography}`} aria-labelledby="photographie">
          <div className={styles.prose}>
            <h2 id="photographie">La photographie, une passion de toujours</h2>
            <p>Depuis longtemps, je rêvais de devenir photographe. Malheureusement, à l’époque, mes parents n’avaient pas les moyens de me permettre de suivre des études dans ce domaine.</p>
            <p>Mais cette envie ne m’a jamais quittée.</p>
            <p>Aujourd’hui, je peux enfin vivre pleinement cette passion. Photographier un paysage, une ruelle, un monument ou simplement un petit détail que l’on pourrait ne pas remarquer, c’est ma façon de regarder le monde et de conserver une trace de ces instants.</p>
            <p>À travers mes photographies, j’aimerais aussi vous faire découvrir les lieux tels que je les ai vus et ressentis.</p>
          </div>
          <Image
            src={`${imageDirectory}/gouleyrous-roches-et-eau.webp`}
            alt="Détail des roches et de l’eau dans les gorges du Gouleyrous"
            width={1200}
            height={900}
            sizes={columnSizes}
          />
        </section>

        <section className={`${styles.chapter} ${styles.origin}`} aria-labelledby="naissance">
          <div className={styles.prose}>
            <h2 id="naissance">La naissance d’EcoVanLife</h2>
            <p>EcoVanLife n’est pas notre première aventure sur Internet. Nous avions déjà créé un site, voyagecampingcar.fr, ainsi qu’une chaîne YouTube baptisée « Les Simnan », avec cette même envie de partager nos escapades et nos découvertes.</p>
            <p>Au fil des années, le manque de temps nous a amenés à mettre de côté notre site et la réalisation de nos vidéos.</p>
            <p>Mais cette envie de partager nos aventures, elle, ne nous a jamais quittés.</p>
            <p>Aujourd’hui, nous avons choisi de reprendre cette belle aventure sous une nouvelle forme, en donnant naissance à EcoVanLife, un projet qui nous tient particulièrement à cœur.</p>
            <p>EcoVanLife est devenu cet espace où se rencontrent nos souvenirs de voyage, mes photographies, nos expériences et notre envie de partager.</p>
            <p>Que nous partions avec Merlou ou que nous voyagions autrement, le plaisir de découvrir reste le même.</p>
            <a className="text-link" href={channelUrl}>Retrouver nos premières aventures en vidéo →</a>
          </div>
        </section>

        <section className={styles.chapter} aria-labelledby="voir-le-monde">
          <div className={styles.prose}>
            <h2 id="voir-le-monde">Voir le monde du bon côté</h2>
            <p>À travers EcoVanLife, j’aimerais vous inviter à regarder le monde du bon côté.</p>
            <p>Voyager, c’est découvrir, s’émerveiller, apprendre et parfois simplement prendre le temps de regarder ce qui nous entoure. Il n’est pas toujours nécessaire de partir très loin pour vivre de belles aventures.</p>
            <p className={styles.planet}>Notre planète est magnifique. Elle mérite que nous prenions le temps de la découvrir, de la respecter et de la protéger.</p>
            <p>Si mes récits et mes photographies peuvent vous offrir un petit moment d’évasion, vous donner envie de prendre la route ou simplement vous faire sourire, alors EcoVanLife aura trouvé tout son sens.</p>
            <p>Bienvenue dans notre aventure.</p>
          </div>
          <Image
            src={`${imageDirectory}/gorges-du-gouleyrous.webp`}
            alt="Vue d’ensemble des gorges du Gouleyrous, entre l’eau et les parois rocheuses"
            width={1600}
            height={1200}
            sizes={wideSizes}
          />
          <div className={styles.links}>
            <TextLink href="/voyages">Entrer dans les carnets de route</TextLink>
            <TextLink href="/photos">Découvrir la galerie Photos</TextLink>
          </div>
        </section>
      </article>
    </>
  );
}
