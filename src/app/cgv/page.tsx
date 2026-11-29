import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageIntro } from "@/components/ui";
import { getSupportEmail, isStripeCheckoutEnabled } from "@/lib/shop-config";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Brouillon CGV (mode test interne)",
  description:
    "Document interne de test pour le parcours Stripe TEST. Non contractuel avant validation juridique et immatriculation.",
  robots: { index: false, follow: false },
};

export default function CgvTestDraftPage() {
  // Ne jamais publier de page CGV incomplète tant que Stripe Checkout n’est pas actif en mode TEST.
  if (!isStripeCheckoutEnabled()) {
    notFound();
  }

  const supportEmail = getSupportEmail();

  return (
    <>
      <PageIntro
        eyebrow="BROUILLON INTERNE · MODE TEST STRIPE"
        title="Projet de CGV (non contractuel)"
        description="Cette page n’est accessible qu’en mode test interne. Le projet complet à relire et à compléter après obtention du SIREN/SIRET se trouve dans docs/PROJET-CGV-A-VALIDER.md."
        showDemoNote={false}
      />

      <div className="article-body">
        <h2>Statut de ce document</h2>
        <p>
          La boutique directe est actuellement en phase de{" "}
          <strong>test technique uniquement (Stripe mode TEST)</strong>. Aucun
          paiement réel n’est encaissé. Les informations d’immatriculation
          légale (statut, SIREN/SIRET, adresse, régime de TVA et médiateur de la
          consommation) seront ajoutées et validées juridiquement avant toute
          ouverture commerciale.
        </p>

        <h2>Parcours testé</h2>
        <ul>
          <li>
            Produits numériques PDF sans DRM (4 manuels à l’unité et 2 packs).
          </li>
          <li>
            Recueil du consentement préalable exprès à l’exécution immédiate et
            au renoncement au droit de rétractation de 14 jours (art. L221-28,
            13° du Code de la consommation), avec confirmation envoyée par
            e-mail sur support durable (art. L221-13).
          </li>
          <li>
            Liens de téléchargement personnels valables 30 jours à compter de la
            date de commande (sans reconduction automatique) et révocables en
            cas de remboursement ou de contestation.
          </li>
        </ul>

        <h2>Contact de test</h2>
        <p>
          Pour toute question technique durant la phase de validation :{" "}
          <a href={`mailto:${supportEmail}`}>{supportEmail}</a> ·{" "}
          <Link href="/boutique">Retour à la boutique</Link>.
        </p>
      </div>
    </>
  );
}
