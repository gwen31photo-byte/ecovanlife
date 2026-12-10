import type { Metadata } from "next";
import Link from "next/link";
import { AmazonLink } from "@/components/amazon-link";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Équipement recommandé",
  alternates: { canonical: "/equipement" },
  // Page absente de src/app/sitemap.ts tant que le tag est provisoire.
  // Retirer le noindex une fois l'identifiant Partenaires Amazon réel en place.
  robots: { index: false, follow: true },
};

export default function EquipementPage() {
  return (
    <>
      <section className="page-intro">
        <h1>Équipement recommandé</h1>
      </section>
      <div className={`article-body ${styles.body}`}>
        <blockquote className={styles.disclosure}>
          <p>
            En tant que Partenaire Amazon, je réalise un bénéfice sur les achats
            remplissant les conditions requises. Les liens de cette page sont des
            liens partenaires : le prix reste le même pour vous, et la petite
            commission finance nos simulateurs et guides gratuits.
          </p>
        </blockquote>
        <p>
          Calculez d&apos;abord, achetez ensuite. Chaque catégorie ci-dessous
          renvoie au simulateur qui vous donne le bon dimensionnement. Les liens
          ouvrent une recherche Amazon.fr : comparez les fiches techniques avant
          de commander.
        </p>

        <h2>1. Électricité : batterie de service</h2>
        <p>
          Avant de choisir une capacité, faites votre bilan avec le{" "}
          <Link href="/guides/simulateurs/electricite">simulateur Électricité</Link>{" "}
          (marge de 30 % sur la batterie).
        </p>
        <ul className={styles.list}>
          <li>
            <AmazonLink
              query="batterie LiFePO4 12V 100Ah"
              label="Batterie LiFePO4 12 V 100 Ah"
            />
          </li>
          <li>
            <AmazonLink
              query="station energie portable LiFePO4"
              label="Station d'énergie portable LiFePO4"
            />
          </li>
          <li>
            <AmazonLink
              query="boite fusible 12V 12 voies"
              label="Boîte à fusibles 12 V"
            />{" "}
            et{" "}
            <AmazonLink
              query="porte fusible MIDI ANL 12V"
              label="porte-fusible ANL"
            />
          </li>
          <li>
            <AmazonLink
              query="barre distribution busbar 12V"
              label="Barre de distribution 12 V (busbar)"
            />
          </li>
        </ul>

        <h2>2. Solaire : panneau et régulateur</h2>
        <p>
          Le <Link href="/guides/simulateurs/solaire">simulateur Solaire</Link>{" "}
          calcule la production réelle mois par mois, au lieu de la puissance
          annoncée.
        </p>
        <ul className={styles.list}>
          <li>
            <AmazonLink
              query="panneau solaire pliable 200W ETFE"
              label="Panneau solaire pliable 100 à 200 W"
            />
          </li>
          <li>
            <AmazonLink
              query="regulateur MPPT 75 15 100 20"
              label="Régulateur MPPT"
            />
          </li>
          <li>
            <AmazonLink
              query="cable solaire MC4 6mm2"
              label="Câbles solaires MC4 4 à 6 mm²"
            />
          </li>
        </ul>

        <h2>3. Recharge sur l&apos;alternateur</h2>
        <ul className={styles.list}>
          <li>
            <AmazonLink
              query="chargeur DC-DC 12V 30A"
              label="Chargeur DC-DC 12 V 30 A"
            />{" "}
            (vérifiez la compatibilité avec l&apos;alternateur de votre véhicule,
            notamment en Euro 6 : à vérifier)
          </li>
        </ul>

        <h2>4. Eau : filtrer et stocker</h2>
        <p>
          Le <Link href="/guides/simulateurs/eau">simulateur Eau</Link> donne
          votre autonomie en litres.
        </p>
        <ul className={styles.list}>
          <li>
            <AmazonLink
              query="filtre eau randonnee"
              label="Filtre à eau de randonnée"
            />
          </li>
          <li>
            <AmazonLink
              query="jerrican eau alimentaire 20L robinet"
              label="Jerrican alimentaire avec robinet"
            />
          </li>
        </ul>

        <h2>5. Chauffage et sécurité</h2>
        <p>
          Le{" "}
          <Link href="/guides/simulateurs/chauffage">simulateur Chauffage</Link>{" "}
          rappelle qu&apos;un détecteur de CO et une aération sont indispensables
          avec le gaz ou le diesel.
        </p>
        <ul className={styles.list}>
          <li>
            <AmazonLink
              query="detecteur monoxyde de carbone EN 50291 camping car"
              label="Détecteur de monoxyde de carbone (norme EN 50291)"
            />
          </li>
          <li>
            <AmazonLink
              query="Armaflex AF 19mm autocollant rouleau"
              label="Isolant Armaflex autocollant"
            />
          </li>
          <li>
            <AmazonLink
              query="extincteur 1kg poudre ABC NF voiture support"
              label="Extincteur 1 kg à poudre ABC"
            />
          </li>
        </ul>

        <h2>6. Poids et rangement</h2>
        <p>
          Le <Link href="/guides/simulateurs/poids">simulateur Poids</Link> montre
          la marge avant le PTAC : privilégiez le matériel léger.
        </p>
        <ul className={styles.list}>
          <li>
            <AmazonLink
              query="balance pese charge voiture"
              label="Balance de bagages / pèse-charge"
            />{" "}
            (à vérifier : pertinence et capacité)
          </li>
        </ul>

        <h2>Pour aller plus loin</h2>
        <ul className={styles.list}>
          <li>
            <a
              href="https://boutique.ecovanlife.fr/product/produire-son-energie/"
              target="_blank"
              rel="noopener noreferrer"
            >
              Guide « Produire son énergie »
            </a>{" "}
            (19 €)
          </li>
          <li>
            <a
              href="https://boutique.ecovanlife.fr/product/gerer-chaque-goutte/"
              target="_blank"
              rel="noopener noreferrer"
            >
              Guide « Gérer chaque goutte »
            </a>{" "}
            (19 €)
          </li>
          <li>
            <Link href="/guides">Les 7 simulateurs gratuits</Link>
          </li>
        </ul>

        <p className={styles.note}>
          <em>
            Les recherches proposées sont des pistes de catégories, pas des
            recommandations de produits précis. Vérifiez la compatibilité avec
            votre véhicule et votre installation avant d&apos;acheter.
          </em>
        </p>
      </div>
    </>
  );
}
