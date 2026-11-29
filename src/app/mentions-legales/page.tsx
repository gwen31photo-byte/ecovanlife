import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/ui";
import { getSupportEmail } from "@/lib/shop-config";

export const metadata: Metadata = {
  title: "Mentions légales",
  alternates: { canonical: "/mentions-legales" },
  robots: { index: false, follow: true },
};

export default function MentionsLegalesPage() {
  const supportEmail = getSupportEmail();

  return (
    <>
      <PageIntro
        eyebrow="INFORMATIONS LÉGALES"
        title="Mentions légales"
        description="Conformément à la loi n° 2004-575 du 21 juin 2004 pour la confiance dans l’économie numérique (LCEN)."
        showDemoNote={false}
      />
      <div className="article-body">
        <h2>Éditeur du site</h2>
        <p>
          Le site <strong>ecovanlife.fr</strong> est un espace consacré aux
          voyages, à la photographie, aux simulateurs d’autonomie et aux guides
          pratiques de vie nomade sobre.
        </p>
        <p>
          <strong>Responsable de publication et photographies :</strong>{" "}
          Gwenaëlle Merlé.
          <br />
          <strong>Outils, simulateurs et boutique :</strong> Bernard Merlé.
          <br />
          <strong>Contact :</strong>{" "}
          <a href={`mailto:${supportEmail}`}>{supportEmail}</a>
          <br />
          <strong>Immatriculation commerciale :</strong>{" "}
          <em>
            [À compléter avant l’activation du paiement direct en mode LIVE :
            statut juridique / entrepreneur individuel, numéro SIREN/SIRET,
            adresse postale complète.]
          </em>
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

        <h2>Boutique et conditions de vente</h2>
        <p>
          Les quatre guides illustrés et les deux packs présentés sur{" "}
          <Link href="/boutique">/boutique</Link> sont proposés :
        </p>
        <ul>
          <li>
            soit via redirection vers les fiches produits d’
            <strong>Economade</strong> (economade.net) tant que le paiement
            direct EcoVanLife n’est pas activé ;
          </li>
          <li>
            soit directement sur <strong>ecovanlife.fr</strong> via paiement
            sécurisé <strong>Stripe</strong> (en mode TEST pendant la phase de
            validation, puis en mode LIVE après immatriculation).
          </li>
        </ul>
        <p>
          Les modalités de commande, de livraison PDF et de renoncement au droit
          de rétractation pour contenu numérique figurent dans nos{" "}
          <Link href="/cgv">Conditions générales de vente (CGV)</Link>.
        </p>

        <h2>Propriété intellectuelle</h2>
        <p>
          Les photographies publiées dans les galeries et carnets de voyage, les
          textes, les simulateurs interactifs, la structure du site et les
          guides PDF sont protégés par le droit d’auteur. Toute reproduction,
          diffusion ou exploitation sans autorisation préalable écrite est
          interdite. Les crédits des photographies d’illustration externes
          éventuelles sont documentés dans le fichier{" "}
          <code>public/images/CREDITS.md</code>.
        </p>

        <h2>Données personnelles</h2>
        <p>
          Pour connaître la gestion des données techniques, des paiements et des
          e-mails de livraison de commande, consultez la page{" "}
          <Link href="/confidentialite">Confidentialité</Link>.
        </p>
      </div>
    </>
  );
}
