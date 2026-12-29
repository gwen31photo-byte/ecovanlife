import { shopUrl } from "@/content/ebooks";
import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/ui";
import { getSupportEmail } from "@/lib/legal-info";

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
        description="Comment ecovanlife.fr traite le strict minimum de données nécessaires à la navigation."
        showDemoNote={false}
      />
      <div className="article-body">
        <h2>Navigation, cookies et mesure d’audience</h2>
        <p>
          Le site <strong>ecovanlife.fr</strong> n’intègre aucun outil
          publicitaire. Il utilise Umami, un outil de mesure d’audience anonyme
          sans cookies, hébergé dans l’Union européenne, qui ne collecte aucune
          donnée personnelle et ne nécessite pas de consentement. Umami compte
          aussi, de façon anonyme, les clics vers nos liens partenaires, en
          enregistrant la page et le produit concernés. Les polices et
          photographies sont servies directement depuis le site. Les simulateurs
          de la page <Link href="/guides">/guides</Link> fonctionnent
          entièrement dans votre navigateur sans transmettre vos saisies.
        </p>

        <h2>Boutique EcoVanLife</h2>
        <p>
          La boutique EcoVanLife est accessible sur <Link href={shopUrl}>boutique.ecovanlife.fr</Link>.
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
