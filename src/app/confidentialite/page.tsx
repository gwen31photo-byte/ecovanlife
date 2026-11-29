import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/ui";
import { getSupportEmail } from "@/lib/shop-config";

export const metadata: Metadata = {
  title: "Confidentialité",
  alternates: { canonical: "/confidentialite" },
  robots: { index: false, follow: true },
};

export default function ConfidentialitePage() {
  const supportEmail = getSupportEmail();

  return (
    <>
      <PageIntro
        eyebrow="VOS DONNÉES"
        title="Politique de confidentialité"
        description="Comment ecovanlife.fr traite le strict minimum de données nécessaires à la navigation et à la livraison des ebooks."
        showDemoNote={false}
      />
      <div className="article-body">
        <h2>Navigation, cookies et mesure d’audience</h2>
        <p>
          Le site <strong>ecovanlife.fr</strong> n’intègre aucun outil
          publicitaire ni traceur de mesure d’audience. Les polices et
          photographies sont servies directement depuis le site. Les simulateurs
          de la page <Link href="/guides">/guides</Link> fonctionnent
          entièrement dans votre navigateur sans transmettre vos saisies.
        </p>

        <h2>Commandes, paiements CB / PayPal et livraison PDF</h2>
        <p>
          Lors d’un achat sur <Link href="/boutique">/boutique</Link>, le
          paiement par carte bancaire ou PayPal est traité par{" "}
          <strong>Stripe Payments Europe Ltd.</strong> EcoVanLife ne stocke
          aucune donnée bancaire.
        </p>
        <p>
          Un cookie technique strictement nécessaire (<code>HttpOnly</code>,
          valable 1 heure) protège l’accès à la page de confirmation{" "}
          <code>/boutique/merci</code>. Votre adresse e-mail sert uniquement à
          vous transmettre vos liens personnels de téléchargement PDF (valables
          30 jours) et à assurer le suivi après-vente.
        </p>

        <h2>Journaux techniques d’hébergement</h2>
        <p>
          L’hébergeur (Hostinger International Ltd.) peut traiter des journaux
          techniques serveur strictement nécessaires à la sécurité et à la
          disponibilité du service.
        </p>

        <h2>Vos droits (RGPD)</h2>
        <p>
          Conformément au RGPD, vous pouvez demander l’accès, la rectification
          ou l’effacement de vos données en écrivant à{" "}
          <a href={`mailto:${supportEmail}`}>{supportEmail}</a>.
        </p>
      </div>
    </>
  );
}
