import Link from "next/link";
import { AmazonLink } from "@/components/amazon-link";
import { simulatorGear } from "@/content/simulator-gear";
import type { SimulatorSlug } from "@/app/guides/simulators";
import styles from "./simulator-gear.module.css";

export function SimulatorGearBox({ slug }: { slug: SimulatorSlug }) {
  const gear = simulatorGear[slug];
  if (!gear) return null;

  const titleId = `simulator-gear-${slug}`;

  return (
    <aside className={styles.box} aria-labelledby={titleId}>
      <h2 id={titleId} className={styles.title}>
        {gear.title}
      </h2>
      <p className={styles.intro}>{gear.intro}</p>
      <ul className={styles.list}>
        {gear.items.map((item) => (
          <li key={item.query}>
            <AmazonLink query={item.query} label={item.label} />
          </li>
        ))}
      </ul>
      <p className={styles.footer}>
        <Link href="/equipement">Voir tout l’équipement recommandé</Link>
        <span className={styles.notice}>
          Liens partenaires Amazon : le prix reste le même pour vous.
        </span>
      </p>
    </aside>
  );
}
