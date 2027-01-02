import Image from "next/image";
import type { ReactNode } from "react";
import styles from "./guide-figures.module.css";

export function GuideFigure({
  src,
  alt,
  caption,
  width,
  height,
  priority = false,
}: {
  src: string;
  alt: string;
  caption?: ReactNode;
  width: number;
  height: number;
  priority?: boolean;
}) {
  return (
    <figure className={styles.figure}>
      <Image
        src={src}
        alt={alt}
        width={width}
        height={height}
        sizes="(max-width: 820px) 92vw, 790px"
        priority={priority}
      />
      {caption ? <figcaption>{caption}</figcaption> : null}
    </figure>
  );
}

export function GuideSchema({
  src,
  alt,
  caption,
  width,
  height,
}: {
  src: string;
  alt: string;
  caption?: ReactNode;
  width: number;
  height: number;
}) {
  return (
    <figure className={styles.figure}>
      {/* SVG plans stay vector files; next/image is reserved for photos. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        className={styles.schema}
        src={src}
        alt={alt}
        width={width}
        height={height}
      />
      {caption ? <figcaption>{caption}</figcaption> : null}
    </figure>
  );
}

export function AmazonLink({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <a href={href} rel="sponsored nofollow noopener">
      {children}
    </a>
  );
}
