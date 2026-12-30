import type { ReactNode } from "react";
import { amazonPartnerNote } from "@/content/amazon-disclosure";
import journal from "./la-grande-boucle-de-l-ouest/page.module.css";
import styles from "./travel-gear.module.css";

type Props = {
  id: string;
  photo: ReactNode;
  title: string;
  children: ReactNode;
  amazonUrl: string;
  linkLabel: string;
};

export function TravelGear({ id, photo, title, children, amazonUrl, linkLabel }: Props) {
  return (
    <aside id={id} aria-labelledby={id + "-title"} className={styles.gear}>
      <p className={journal.dateline}>NOTRE MATÉRIEL DE VOYAGE · LIEN AFFILIÉ AMAZON</p>
      <h4 id={id + "-title"}>{title}</h4>
      <div className={styles.content}>
        {photo}
        <div className={styles.story}>
          {children}
          <a href={amazonUrl} target="_blank" rel="sponsored noopener noreferrer"
            aria-describedby={id + "-notice"}>
            {linkLabel} <span aria-hidden="true">↗</span>
            <span className={styles.hidden}> (nouvel onglet)</span>
          </a>
        </div>
      </div>
      <p id={id + "-notice"} className={styles.notice}>
        Lien affilié : je peux percevoir une commission si vous effectuez un achat via ce lien, sans coût supplémentaire pour vous.
        {" "}{amazonPartnerNote}
      </p>
    </aside>
  );
}
