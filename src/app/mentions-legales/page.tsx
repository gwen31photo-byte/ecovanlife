import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/ui";
import { getLegalVendorInfo, getSupportEmail } from "@/lib/shop-config";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Mentions légales",
  alternates: { canonical: "/mentions-legales" },
  robots: { index: false, follow: true },
};

export default function MentionsLegalesPage() {
  const supportEmail = getSupportEmail();
  const vendor = getLegalVendorInfo();

  return (
    <>
      <PageIntro
        eyebrow="INFORMATIONS DU SITE"
        title="Mentions légales"
        description="Informations relatives à l’édition, l’hébergement et la boutique d’ecovanlife.fr."
        showDemoNote={false}
      />
      <div className="article-body">
        <h2>Éditeur du site</h2>
        <p>
          Le site <strong>ecovanlife.fr</strong> est consacré aux voyages, à la
          photographie, aux simulateurs gratuits d’autonomie et aux guides
          pratiques numériques EcoVanLife.
        </p>
        <p>
          <strong>Éditeur :</strong> {vendor.vendorName}
          <br />
          <strong>Contact :</strong>{" "}
          <a href={`mailto:${supportEmail}`}>{supportEmail}</a>
          {vendor.siret && (
            <>
              <br />
              <strong>SIRET :</strong> {vendor.siret}
            </>
          )}
          {vendor.address && (
            <>
              <br />
              <strong>Adresse :</strong> {vendor.address}
            </>
          )}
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

        <h2>Boutique et paiement sécurisé</h2>
        <p>
          Les guides illustrés au format PDF et packs présentés sur{" "}
          <Link href="/boutique">/boutique</Link> sont proposés directement sur{" "}
          <strong>ecovanlife.fr</strong>. Les paiements par carte bancaire et
          PayPal sont traités de manière sécurisée par{" "}
          <strong>Stripe Payments Europe Ltd.</strong> Aucune coordonnée
          bancaire n’est conservée sur EcoVanLife.
        </p>

        <h2>Propriété intellectuelle</h2>
        <p>
          Les photographies, récits de voyage, textes, simulateurs et guides PDF
          sont protégés par le droit d’auteur. Les crédits des photographies
          d’illustration externes figurent dans le fichier{" "}
          <code>public/images/CREDITS.md</code> du projet.
        </p>

        <h2>Données personnelles</h2>
        <p>
          Les informations relatives aux données techniques et aux commandes
          sont précisées sur la page{" "}
          <Link href="/confidentialite">Confidentialité</Link>.
        </p>
      </div>
    </>
  );
}
