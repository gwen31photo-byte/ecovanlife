import Image from "next/image";
import chapter from "./la-grande-boucle-de-l-ouest/premiers-kilometres-chapter.module.css";
import type { CSSProperties, ReactNode } from "react";
import styles from "./photo-compositions.module.css";

type StoryProps = {
  photo: ReactNode;
  side: "left" | "right";
  children: ReactNode;
};

export function PhotoStory({ photo, side, children }: StoryProps) {
  return (
    <div className={side === "right" ? `${styles.story} ${styles.right}` : styles.story}>
      {side === "left" && photo}
      {children}
      {side === "right" && photo}
    </div>
  );
}

type Dimensions = { width: number; height: number };

type PairProps = {
  dimensions: [Dimensions, Dimensions];
  children: [ReactNode, ReactNode];
};

export function CompactPair(props: PairProps) {
  return <PhotoPair {...props} compact />;
}

export function PhotoPair({ dimensions, children, compact = false }: PairProps & { compact?: boolean }) {
  // At equal height, the column widths are proportional to the image ratios.
  const columns = dimensions.map(({ width, height }) => `minmax(0, ${width / height}fr)`);
  return <div className={compact ? styles.compact : styles.pair} style={{ "--columns": columns.join(" ") } as CSSProperties}>
    {children}
  </div>;
}

type JournalPhoto = Dimensions & { src: string; alt: string; caption: string };

export function PhotoFigure({ number, photo, sizes }: { number: string; photo: JournalPhoto; sizes?: string }) {
  const { src, width, height, alt, caption } = photo;
  const wide = width > height;
  const single = wide ? "(max-width: 1118px) 88vw, 950px" : "(max-width: 700px) 80vw, 420px";
  return (
    <figure data-photo-number={number} className={`${chapter.photo} ${wide ? chapter.landscape : chapter.portrait}`}>
      <Image src={src} width={width} height={height} alt={alt} loading="lazy" sizes={sizes ?? single} />
      <figcaption>{caption}</figcaption>
    </figure>
  );
}
