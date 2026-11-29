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
          Le site <strong>ecovanlife.fr</strong> n’intègre aucun traceur
          publicitaire ni outil de mesure d’audience intrusif. Les polices et
          photographies sont servies directement depuis le site. Les simulateurs
          de la page <Link href="/guides">/guides</Link> fonctionnent
          entièrement dans votre navigateur sans transmettre vos saisies.
        </p>

        <h2>Commandes sur la boutique et paiement Stripe</h2>
        <p>
          Tant que la boutique redirige vers <strong>Economade</strong>, aucune
          donnée de commande n’est traitée par EcoVanLife.
        </p>
        <p>
          Lorsque le paiement direct par <strong>Stripe Checkout</strong> est
          activé sur EcoVanLife, les données strictement nécessaires à la
          transaction (adresse e-mail, nom et informations de paiement) sont
          traitées par <strong>Stripe Payments Europe Ltd.</strong> en qualité
          de prestataire de paiement sécurisé. EcoVanLife ne stocke aucune
          donnée bancaire.
        </p>
        <p>
          À réception de la confirmation de paiement (webhook Stripe), votre
          adresse e-mail est utilisée uniquement pour vous envoyer vos liens
          personnels et temporaires de téléchargement PDF (via notre prestataire
          d’envoi transactionnel SMTP Hostinger ou Resend) et pour assurer le
          support après-vente.
        </p>

        <h2>Hébergement et journaux techniques</h2>
        <p>
          L’hébergeur (Hostinger International Ltd.) peut conserver des journaux
          techniques serveur nécessaires à la sécurité et à la continuité du
          service.
        </p>

        <h2>Vos droits (RGPD)</h2>
        <p>
          Conformément au Règlement Général sur la Protection des Données
          (RGPD), vous disposez d’un droit d’accès, de rectification, de
          limitation et d’effacement de vos données. Pour exercer vos droits,
          écrivez à <a href={`mailto:${supportEmail}`}>{supportEmail}</a>.
        </p>
      </div>
    </>
  );
}
