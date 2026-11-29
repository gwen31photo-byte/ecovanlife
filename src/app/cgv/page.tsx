import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/ui";
import { getSupportEmail } from "@/lib/shop-config";

export const metadata: Metadata = {
  title: "Conditions générales de vente (CGV)",
  description:
    "Conditions générales de vente applicables aux guides numériques PDF et packs proposés sur la boutique EcoVanLife.",
  alternates: { canonical: "/cgv" },
  robots: { index: false, follow: true },
};

export default function CgvPage() {
  const supportEmail = getSupportEmail();

  return (
    <>
      <PageIntro
        eyebrow="BOUTIQUE ECOVANLIFE"
        title="Conditions générales de vente"
        description="Règles applicables à l’achat et au téléchargement des ebooks et packs numériques sur ecovanlife.fr. Les mentions d’immatriculation (SIREN/SIRET) seront complétées avant l’activation du paiement direct en production."
        showDemoNote={false}
      />

      <div className="article-body">
        <h2>1. Champ d’application et identité du vendeur</h2>
        <p>
          Les présentes Conditions Générales de Vente (CGV) régissent les ventes
          de contenus numériques (guides illustrés au format PDF et packs
          d’ebooks) proposées directement sur le site{" "}
          <strong>ecovanlife.fr</strong>.
        </p>
        <p>
          <strong>Phase transitoire :</strong> tant que le paiement direct sur
          EcoVanLife n’est pas activé, les boutons d’achat de la boutique
          redirigent vers les fiches produits d’<strong>Economade</strong>{" "}
          (economade.net). Dans ce cas, la commande, la facturation et la
          livraison sont régies par les conditions générales de vente
          d’Economade.
        </p>
        <p>
          <strong>Vendeur (à compter de l’activation du paiement direct) :</strong>{" "}
          EcoVanLife — Gwenaëlle Merlé,{" "}
          <em>
            [à compléter avant passage en mode LIVE : statut juridique /
            entrepreneur individuel, numéro SIREN/SIRET, adresse postale du
            siège]
          </em>
          . Contact :{" "}
          <a href={`mailto:${supportEmail}`}>{supportEmail}</a>.
        </p>

        <h2>2. Produits numériques proposés</h2>
        <p>
          La boutique propose quatre manuels illustrés au format PDF sans DRM (
          <em>Voyager sobrement</em>, <em>Gérer chaque goutte</em>,{" "}
          <em>Produire son énergie</em> et <em>Camp de base nomade</em>) ainsi
          que deux packs à tarif groupé (<em>Pack Autonomie Complète</em> — 3
          ebooks, et <em>L’Intégrale EcoVanLife</em> — 4 ebooks).
        </p>
        <p>
          Chaque fiche produit détaille le sommaire, le nombre de fichiers
          inclus et le prix. Les fichiers PDF sont consultables sur ordinateur,
          tablette et smartphone au moyen de tout lecteur PDF standard, y
          compris hors connexion internet.
        </p>

        <h2>3. Prix et paiement sécurisé</h2>
        <p>
          Les prix sont indiqués en euros (€) toutes taxes comprises (TTC).{" "}
          <em>
            [Mention à confirmer selon le régime fiscal retenu lors de
            l’immatriculation : « TVA non applicable, art. 293 B du CGI » en cas
            de franchise en base de TVA.]
          </em>{" "}
          Le vendeur se réserve le droit de modifier ses tarifs à tout moment ;
          le tarif facturé est celui affiché au moment de la validation de la
          commande.
        </p>
        <p>
          Lorsque le paiement direct est activé, le règlement s’effectue par
          carte bancaire via la plateforme sécurisée{" "}
          <strong>Stripe Checkout</strong> (Stripe Payments Europe Ltd.). Aucune
          donnée bancaire ne transite ni n’est enregistrée sur les serveurs
          d’EcoVanLife.
        </p>

        <h2>4. Livraison numérique immédiate</h2>
        <p>
          Dès confirmation du paiement par Stripe, l’acheteur accède
          immédiatement à la page de téléchargement sécurisée (
          <code>/boutique/merci</code>) et reçoit un e-mail récapitulatif
          contenant ses liens personnels de téléchargement pour chaque PDF
          inclus dans la commande.
        </p>
        <p>
          Les liens sécurisés restent actifs pendant <strong>30 jours</strong>{" "}
          suivant l’achat. Il appartient à l’acheteur de télécharger et de
          sauvegarder ses fichiers sur ses appareils. En cas de perte d’un lien
          ou d’expiration, une nouvelle génération peut être demandée
          gratuitement sur présentation de la référence de commande à{" "}
          <a href={`mailto:${supportEmail}`}>{supportEmail}</a>.
        </p>

        <h2>5. Renoncement au droit de rétractation (contenu numérique)</h2>
        <p>
          Conformément à l’<strong>article L221-28, 13° du Code de la consommation</strong>,
          le droit de rétractation ne peut être exercé pour les contrats de
          fourniture d’un contenu numérique sans support matériel dont
          l’exécution a commencé avant la fin du délai de rétractation après
          accord préalable exprès du consommateur et renoncement exprès à son
          droit de rétractation.
        </p>
        <p>
          En validant sa commande pour un téléchargement immédiat, l’acheteur
          reconnaît demander l’exécution immédiate de la livraison numérique et
          renoncer expressément à son droit de rétractation.
        </p>

        <h2>6. Propriété intellectuelle et licence d’utilisation</h2>
        <p>
          Tous les guides PDF, textes, schémas, illustrations et photographies
          sont protégés par le droit d’auteur. L’achat confère une licence
          d’utilisation strictement personnelle, non exclusive et non cessible.
          Toute revente, redistribution gratuite ou payante, partage public ou
          mise en ligne des fichiers est interdite.
        </p>

        <h2>7. Garanties légales et limites de responsabilité</h2>
        <p>
          Les contenus numériques bénéficient de la garantie légale de
          conformité prévue aux articles L224-25-12 et suivants du Code de la
          consommation. En cas de fichier corrompu ou illisible, contactez{" "}
          <a href={`mailto:${supportEmail}`}>{supportEmail}</a> pour obtenir un
          remplacement immédiat.
        </p>
        <p>
          Les guides proposent des méthodes pratiques, ordres de grandeur et
          retours d’expérience terrain. Ils ne se substituent pas à une étude
          technique certifiée, à l’intervention d’un professionnel qualifié
          (électricité, gaz, charpente, urbanisme) ni aux vérifications
          réglementaires locales (PLU, VASP, code de la route).
        </p>

        <h2>8. Données personnelles</h2>
        <p>
          Les données collectées lors d’une commande (nom, adresse e-mail,
          référence de paiement Stripe) sont utilisées uniquement pour livrer
          les fichiers achetés, assurer le support client et respecter les
          obligations comptables. Pour en savoir plus, consultez notre{" "}
          <Link href="/confidentialite">politique de confidentialité</Link>.
        </p>

        <h2>9. Service client, médiation et droit applicable</h2>
        <p>
          Les présentes CGV sont soumises au droit français. Pour toute question
          ou réclamation, contactez d’abord le service client à{" "}
          <a href={`mailto:${supportEmail}`}>{supportEmail}</a>.
        </p>
        <p>
          Conformément aux articles L612-1 et suivants du Code de la
          consommation, tout consommateur peut recourir gratuitement à un
          médiateur de la consommation en vue de la résolution amiable d’un
          litige non résolu par réclamation préalable.{" "}
          <em>
            [Coordonnées du médiateur de la consommation agréé à renseigner
            avant l’ouverture commerciale directe.]
          </em>
        </p>
      </div>
    </>
  );
}
