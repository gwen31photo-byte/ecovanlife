import type { Metadata } from "next";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { PageIntro } from "@/components/ui";
import { partenaires } from "@/content/partenaires";
import styles from "./page.module.css";

const title = "Nos partenaires — Sites de voyage en van et camping-car | EcoVanLife";
const description =
  "Découvrez les sites partenaires d’EcoVanLife, à commencer par Carnet de bord – Roadtrip, consacré aux voyages en camping-car, aux destinations et aux récits de voyage.";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: "/partenaires" },
  openGraph: {
    title,
    description,
    url: "/partenaires",
    type: "website",
    locale: "fr_FR",
    siteName: "EcoVanLife",
    // image OpenGraph par défaut du layout (/images/social/accueil-ecovanlife.png, 1200 × 630)
  },
  twitter: { card: "summary_large_image", title, description },
};

export default function Page() {
  return (
    <>
      <PageIntro
        eyebrow="PARTENAIRES"
        title="Nos partenaires"
        description="Des sites de voyage en van et en camping-car que nous avons plaisir à vous faire découvrir, parce qu’ils partagent notre goût de la route et des découvertes."
        showDemoNote={false}
      />
      <section className={styles.partenaires} aria-label="Sites partenaires">
        <ul className={styles.grid}>
          {partenaires.map((p) => (
            <li key={p.slug}>
              <article className={styles.card}>
                <a
                  className={styles.visual}
                  href={p.url}
                  target="_blank"
                  rel="noopener"
                  tabIndex={-1}
                  aria-hidden="true"
                >
                  <Image
                    src={p.image}
                    alt={p.imageAlt}
                    width={p.imageWidth}
                    height={p.imageHeight}
                    sizes="(max-width: 700px) calc(100vw - 40px), 520px"
                  />
                </a>
                <p className={styles.credit}>{p.credit}</p>
                <div className={styles.body}>
                  <p className="eyebrow">{p.categorie.toUpperCase()}</p>
                  <h2>{p.nom}</h2>
                  <p className={styles.description}>{p.description}</p>
                  <a className="text-link" href={p.url} target="_blank" rel="noopener">
                    Visiter le site
                    <ArrowUpRight size={18} aria-hidden="true" />
                    <span className={styles.srOnly}> (nouvelle fenêtre)</span>
                  </a>
                  <p className={styles.url}>{p.urlAffichee}</p>
                </div>
              </article>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
