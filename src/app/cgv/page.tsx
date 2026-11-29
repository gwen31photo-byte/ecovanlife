import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageIntro } from "@/components/ui";
import {
  getLegalVendorInfo,
  getSupportEmail,
  isStripeCheckoutEnabled,
  isStripeTestMode,
} from "@/lib/shop-config";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Conditions générales de vente (CGV)",
  description:
    "Conditions générales de vente applicables aux guides PDF et packs numériques proposés sur ecovanlife.fr.",
  robots: { index: false, follow: true },
};

export default function CgvPage() {
  if (!isStripeCheckoutEnabled()) {
    notFound();
  }

  const supportEmail = getSupportEmail();
  const vendor = getLegalVendorInfo();
  const isTestMode = isStripeTestMode();

  return (
    <>
      <PageIntro
        eyebrow={
          isTestMode ? "BOUTIQUE ECOVANLIFE · MODE TEST" : "BOUTIQUE ECOVANLIFE"
        }
        title="Conditions générales de vente"
        description="Conditions applicables à l’achat et au téléchargement des guides numériques PDF et packs sur ecovanlife.fr."
        showDemoNote={false}
      />

      <div className="article-body">
        <h2>1. Vendeur et champ d’application</h2>
        <p>
          Les présentes Conditions Générales de Vente régissent les achats de
          guides numériques au format PDF et packs effectués directement sur{" "}
          <strong>ecovanlife.fr</strong>.
        </p>
        <p>
          <strong>Vendeur :</strong> {vendor.vendorName} — Contact :{" "}
          <a href={`mailto:${supportEmail}`}>{supportEmail}</a>
          {vendor.siret && (
            <>
              {" "}
              · SIRET : {vendor.siret}
            </>
          )}
          {vendor.address && (
            <>
              <br />
              Adresse : {vendor.address}
            </>
          )}
        </p>

        <h2>2. Produits numériques</h2>
        <p>
          La boutique propose quatre manuels illustrés au format PDF sans DRM (
          <em>Voyager sobrement</em>, <em>Gérer chaque goutte</em>,{" "}
          <em>Produire son énergie</em> et <em>Camp de base nomade</em>) ainsi
          que deux packs (<em>Pack Autonomie Complète</em> — 3 ebooks, et{" "}
          <em>L’Intégrale EcoVanLife</em> — 4 ebooks).
        </p>

        <h2>3. Prix et paiement sécurisé (CB et PayPal)</h2>
        <p>
          Les prix sont exprimés en euros (€).
          {vendor.vatMention ? ` ${vendor.vatMention}.` : ""} Le règlement
          s’effectue par carte bancaire ou via PayPal sur la plateforme
          sécurisée <strong>Stripe Checkout</strong> (Stripe Payments Europe
          Ltd.). Aucune coordonnée bancaire n’est conservée sur EcoVanLife.
        </p>

        <h2>4. Livraison numérique immédiate</h2>
        <p>
          Dès validation du paiement, les liens personnels de téléchargement
          sont disponibles sur la page de confirmation{" "}
          <code>/boutique/merci</code> (réservée au navigateur ayant initié la
          commande) et envoyés par e-mail sur support durable.
        </p>
        <p>
          Les liens restent valables <strong>30 jours à compter de la date de commande</strong>{" "}
          (sans reconduction automatique). En cas de remboursement ou de
          contestation bancaire, l’accès aux liens est révoqué.
        </p>

        <h2>5. Exécution immédiate et droit de rétractation (art. L221-28, 13°)</h2>
        <p>
          Conformément à l’article L221-28, 13° du Code de la consommation, le
          droit de rétractation de 14 jours ne s’applique pas aux contenus
          numériques fournis sans support matériel dont l’exécution commence
          immédiatement après accord préalable exprès du consommateur et
          renoncement exprès à son droit de rétractation. La preuve du
          consentement recueilli avant paiement est conservée et confirmée dans
          l’e-mail récapitulatif adressé sur support durable (art. L221-13).
        </p>

        <h2>6. Propriété intellectuelle et licence personnelle</h2>
        <p>
          Les guides PDF, textes, schémas et illustrations sont protégés par le
          droit d’auteur. L’achat confère une licence strictement personnelle et
          non cessible ; toute revente ou redistribution publique est interdite.
        </p>

        <h2>7. Service client et droit applicable</h2>
        <p>
          Les présentes CGV sont soumises au droit français. Pour toute
          assistance liée à une commande ou un téléchargement, écrivez à{" "}
          <a href={`mailto:${supportEmail}`}>{supportEmail}</a>.
          {vendor.mediator && (
            <>
              <br />
              <strong>Médiateur de la consommation :</strong> {vendor.mediator}
            </>
          )}
        </p>
        <p>
          <Link href="/boutique">Retour à la boutique</Link> ·{" "}
          <Link href="/confidentialite">Politique de confidentialité</Link>
        </p>
      </div>
    </>
  );
}
