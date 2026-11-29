import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/ui";

export const metadata: Metadata = {
  title: "Mentions légales",
  alternates: { canonical: "/mentions-legales" },
  robots: { index: false, follow: true },
};

export default function MentionsLegalesPage() {
  return (
    <>
      <PageIntro
        eyebrow="INFORMATIONS DU SITE"
        title="Mentions légales"
        description="Informations générales sur le fonctionnement actuel d’ecovanlife.fr."
        showDemoNote={false}
      />
      <div className="article-body">
        <h2>Présentation du site</h2>
        <p>
          Le site <strong>ecovanlife.fr</strong> est un site éditorial personnel
          consacré aux voyages, à la photographie, aux simulateurs gratuits
          d’autonomie et à la présentation de guides pratiques.
        </p>

        <h2>Hébergement</h2>
        <p>
          Le site est hébergé sur une offre Node.js fournie par{" "}
          <strong>Hostinger International Ltd.</strong>, 61 Lordou Vironos
          Street, 6023 Larnaca, Chypre (
          <a
            href="https://www.hostinger.fr"
            target="_blank"
            rel="noopener noreferrer"
          >
            hostinger.fr
          </a>
          ).
        </p>

        <h2>Boutique et guides payants</h2>
        <p>
          Dans la version actuellement publiée, <strong>ecovanlife.fr</strong>{" "}
          n’encaisse aucun paiement en direct. Les guides payants présentés sur{" "}
          <Link href="/boutique">/boutique</Link> redirigent vers les fiches
          produits d’<strong>Economade</strong> (economade.net), qui assure la
          commande, la facturation et le téléchargement des PDF selon ses
          propres conditions de vente.
        </p>

        <h2>Propriété intellectuelle</h2>
        <p>
          Les photographies, récits de voyage, textes, simulateurs et éléments
          originaux du site sont protégés par le droit d’auteur. Les crédits des
          photographies d’illustration externes figurent dans le fichier{" "}
          <code>public/images/CREDITS.md</code> du projet.
        </p>

        <h2>Données personnelles</h2>
        <p>
          Les informations relatives aux données techniques et à la vie privée
          sont précisées sur la page{" "}
          <Link href="/confidentialite">Confidentialité</Link>.
        </p>
      </div>
    </>
  );
}
