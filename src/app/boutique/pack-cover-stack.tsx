import Image from "next/image";
import { getIncludedEbooks, type EbookPack } from "@/content/ebooks";
import styles from "./boutique.module.css";

export function PackCoverStack({ pack }: { pack: EbookPack }) {
  const included = getIncludedEbooks(pack);
  const gridClass =
    included.length === 4 ? styles.packCoversFour : styles.packCoversThree;

  return (
    <div
      className={`${styles.packCovers} ${gridClass}`}
      aria-label={`Couvertures incluses dans ${pack.title}`}
    >
      {included.map((ebook) => (
        <div className={styles.packCoverItem} key={ebook.slug}>
          <Image
            src={ebook.image}
            alt={ebook.alt}
            fill
            sizes="(max-width: 600px) 42vw, (max-width: 1100px) 22vw, 14vw"
          />
        </div>
      ))}
    </div>
  );
}
