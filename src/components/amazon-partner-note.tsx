import { amazonPartnerNote } from "@/content/amazon-disclosure";
import styles from "./amazon-partner-note.module.css";

export function AmazonPartnerNote() {
  return (
    <p className={styles.note}>
      {amazonPartnerNote}
    </p>
  );
}
