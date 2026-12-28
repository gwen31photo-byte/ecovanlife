import type { Metadata } from "next";
import Link from "next/link";
import { AmazonLink } from "@/components/amazon-link";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Équipement vanlife recommandé",
  description:
    "Sélection sobre d'équipements vérifiés pour van aménagé (sécurité hiver, autonomie 12 V, solaire et eau), reliée aux 7 simulateurs gratuits EcoVanLife.",
  alternates: { canonical: "/equipement" },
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
            En tant que Partenaire Amazon, EcoVanLife réalise un bénéfice sur
            les achats remplissant les conditions requises. Les liens de cette
            page sont des liens partenaires : le prix reste le même pour vous,
            et la petite commission finance nos simulateurs et guides gratuits.
          </p>
        </blockquote>
        <p>
          Calculez d&apos;abord, achetez ensuite. Chaque catégorie ci-dessous
          renvoie au simulateur qui vous donne le bon dimensionnement. Les prix
          et disponibilités pouvant évoluer sur Amazon.fr, vérifiez toujours la
          fiche technique et la compatibilité avec votre véhicule avant de
          commander.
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
              asin="B0D5GQX52F"
              label="ECO-WORTHY Batterie LiFePO4 12 V 100 Ah Bluetooth Basse Température"
            />{" "}
            — 1 280 Wh avec protection charge sous 0 °C (utile en bivouac
            d&apos;hiver).
          </li>
          <li>
            <AmazonLink
              asin="B0BFQD5RMJ"
              label="EcoFlow RIVER 2 Pro (768 Wh, LiFePO4)"
            />{" "}
            — station d&apos;énergie portable tout-en-un sans câblage fixe.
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
              asin="B0F8B8YPJ2"
              label="ECO-WORTHY Panneau solaire portable pliable 200 W ETFE"
            />{" "}
            — 8,09 kg, pliable (vérifier l&apos;adaptateur MC4 en cas de raccord
            sur un régulateur MPPT fixe).
          </li>
          <li>
            <AmazonLink
              asin="B075NQQRPD"
              label="Victron Energy SmartSolar MPPT 75/15 (Bluetooth)"
            />{" "}
            — régulateur MPPT 12/24 V 15 A (jusqu&apos;à ~220 Wc en 12 V).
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
              asin="B086Q8YNJZ"
              label="Victron Energy Orion-Tr Smart 12/12 V 30 A (Non Isolé)"
            />{" "}
            — chargeur DC-DC Bluetooth adapté aux alternateurs récents Euro 6
            (compatibilité véhicule et section de câbles à vérifier).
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

        <h2>5. Bivouac d&apos;hiver, chauffage et sécurité</h2>
        <p>
          Le{" "}
          <Link href="/guides/simulateurs/chauffage">simulateur Chauffage</Link>{" "}
          rappelle qu&apos;un détecteur de CO et une aération sont indispensables
          avec le gaz ou le diesel.
        </p>
        <ul className={styles.list}>
          <li>
            <AmazonLink
              asin="B0FDL31LVR"
              label="FireAngel FA6812-EUX10 — Détecteur de CO LCD (EN 50291-1 & EN 50291-2)"
            />{" "}
            — capteur 10 ans certifié pour les véhicules de loisirs.
          </li>
          <li>
            <AmazonLink
              asin="B0DVCDCX1D"
              label="Smartwares FEX-18116 — Extincteur poudre 1 kg ABC + support véhicule"
            />{" "}
            (vérifier la norme EN 3 sur la fiche avant achat).
          </li>
          <li>
            <AmazonLink
              asin="B01N7RVVEE"
              label="Pingi 350 g (Lot de 2) — Déshumidificateurs réutilisables anti-condensation"
            />{" "}
            — 100 % passif, 0 Wh sur la batterie auxiliaire.
          </li>
          <li>
            <AmazonLink
              query="Armaflex AF 19mm autocollant rouleau"
              label="Isolant Armaflex autocollant"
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
            Les références listées sont des pistes d&apos;équipement sobres
            vérifiées, sans prix figés. Vérifiez toujours la compatibilité avec
            votre véhicule et votre installation avant d&apos;acheter.
          </em>
        </p>
      </div>
    </>
  );
}
