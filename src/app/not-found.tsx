import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import styles from "./not-found.module.css";

export const metadata: Metadata = {
  title: { absolute: "Page introuvable — Un petit détour | EcoVanLife" },
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <section className={styles.detour} aria-labelledby="detour-title">
      <div>
        <p className="eyebrow">404 — UN PETIT DÉTOUR</p>
        <h1 id="detour-title">Cette route s’arrête ici.</h1>
        <p className={styles.description}>
          La page que vous cherchez n’existe pas, mais d’autres aventures vous
          attendent.
        </p>
        <nav className={styles.links} aria-label="Poursuivre la navigation">
          <Link className="text-link" href="/">
            Retrouver l’accueil <ArrowRight size={17} aria-hidden="true" />
          </Link>
          <Link className="text-link" href="/voyages">
            Découvrir nos carnets de voyage <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </nav>
      </div>
      <Image
        className={styles.photo}
        src="/images/404/merlou-un-petit-detour.webp"
        alt="Merlou, notre Volkswagen T4 rouge et blanc, stationné au bord d’une route dans un virage."
        width={1600}
        height={900}
        sizes="(max-width: 700px) calc(100vw - 40px), (max-width: 1180px) 50vw, 600px"
        preload
      />
    </section>
  );
}
