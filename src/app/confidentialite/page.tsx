import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/ui";

export const metadata: Metadata = {
  title: "Confidentialité",
  alternates: { canonical: "/confidentialite" },
  robots: { index: false, follow: true },
};

export default function ConfidentialitePage() {
  return (
    <>
      <PageIntro
        eyebrow="VOS DONNÉES"
        title="Politique de confidentialité"
        description="Le fonctionnement actuel d’ecovanlife.fr, dans le respect de votre vie privée."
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

        <h2>Liens vers la boutique Economade</h2>
        <p>
          Dans la version actuellement publiée, <strong>ecovanlife.fr</strong>{" "}
          ne collecte aucune donnée de paiement ni de commande : les achats
          d’ebooks redirigent vers les fiches produits d’
          <strong>Economade</strong> (economade.net), soumises à la politique
          de confidentialité d’Economade.
        </p>

        <h2>Journaux techniques d’hébergement</h2>
        <p>
          L’hébergeur (Hostinger International Ltd.) peut traiter des journaux
          techniques serveur strictement nécessaires à la sécurité et à la
          disponibilité du service. Cette page sera mise à jour avant toute
          activation de paiements directs ou de newsletter sur ecovanlife.fr.
        </p>
      </div>
    </>
  );
}
