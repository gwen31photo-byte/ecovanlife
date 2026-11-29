import type { SimulatorSlug } from "@/app/guides/simulators";

export type PaidEbook = {
  kind: "ebook";
  slug: EbookSlug;
  sku: string;
  title: string;
  subtitle: string;
  price: string;
  priceCents: number;
  description: string;
  lead: string;
  chapters: readonly string[];
  format: string;
  image: string;
  alt: string;
  pdfFileName: string;
  /** Lien Economade conservé tant que STRIPE_CHECKOUT_ENABLED n’est pas actif. */
  href: string;
  economadeHref: string;
  relatedSimulators: readonly SimulatorSlug[];
};

export type EbookPack = {
  kind: "pack";
  slug: PackSlug;
  sku: string;
  title: string;
  subtitle: string;
  badge: string;
  price: string;
  priceCents: number;
  regularPrice: string;
  regularPriceCents: number;
  savingsLabel: string;
  discountPercent: number;
  description: string;
  lead: string;
  format: string;
  includedSlugs: readonly EbookSlug[];
  /** Image principale pour les partages sociaux (Open Graph / Twitter). */
  image: string;
  alt: string;
  /** Lien Economade conservé tant que STRIPE_CHECKOUT_ENABLED n’est pas actif. */
  href: string;
  economadeHref: string;
  relatedSimulators: readonly SimulatorSlug[];
};

export type EbookSlug =
  | "voyager-sobrement"
  | "gerer-chaque-goutte"
  | "produire-son-energie"
  | "camp-de-base-nomade";

export type PackSlug = "pack-autonomie-complete" | "integrale-ecovanlife";

export type ShopProductSlug = EbookSlug | PackSlug;

export type ShopProduct = PaidEbook | EbookPack;

export const paidEbooks: readonly PaidEbook[] = [
  {
    kind: "ebook",
    slug: "voyager-sobrement",
    sku: "ECO-017",
    title: "Voyager sobrement",
    subtitle: "Sobriété, masse, PTAC et budget réel sur la route",
    price: "19 €",
    priceCents: 1900,
    description:
      "Manuel illustré pour baisser les kilomètres, les litres et les kilos : mesurer, alléger, stationner, manger, tenir un carnet.",
    lead: "La sobriété n’est pas une esthétique de fourgon vide. C’est un écart mesurable entre ce que le véhicule brûle, ce que vous achetez, et ce dont vous avez besoin pour tenir une saison.",
    chapters: [
      "Mesurer consommation, kilomètres et budget réel pendant 30 jours.",
      "Masse, PTAC et aérodynamique : ce que 100 kg et un coffre de toit coûtent vraiment.",
      "Conduire moins, stationner plus longtemps, finir à vélo.",
      "Cuisine, marché, chauffage 16 °C : le quotidien invisible.",
      "Carnet dimanche, entretien moteur, pièges de saison.",
    ],
    format: "PDF illustré sans DRM · téléchargement immédiat",
    image: "/images/ebooks/voyager-sobrement.jpg",
    alt: "Fourgon blanc garé au bord d’un champ au coucher du soleil, couverture de Voyager sobrement",
    pdfFileName: "voyager-sobrement.pdf",
    href: "https://economade.net/product/voyager-sobrement/",
    economadeHref: "https://economade.net/product/voyager-sobrement/",
    relatedSimulators: ["carburant", "poids", "chauffage"],
  },
  {
    kind: "ebook",
    slug: "gerer-chaque-goutte",
    sku: "ECO-018",
    title: "Gérer chaque goutte",
    subtitle: "Autonomie en eau potable, filtration et étapes isolées",
    price: "19 €",
    priceCents: 1900,
    description:
      "Manuel illustré pour tenir 12 à 25 L par personne et par jour : stock propre, filtration, eaux grises, toilettes, gel et canicule.",
    lead: "En fourgon, l’eau pèse 1 kg par litre et raconte si vous pourrez revenir. Ce manuel dimensionne le stock sur trois jours, pas sur la peur.",
    chapters: [
      "Usages réels : boisson, vaisselle, douche, ce qui n’a pas besoin d’être potable.",
      "Réservoir 80–120 L, hygiène du bac, remplissage en village.",
      "Filtre charbon, pluie technique, ébullition en secours — sans laboratoire fantaisiste.",
      "Eaux grises aux bornes, toilettes cassette ou sèches, zéro filet dans le fossé.",
      "Gel, canicule, étapes isolées, 20 L de secours.",
    ],
    format: "PDF illustré sans DRM · téléchargement immédiat",
    image: "/images/ebooks/gerer-chaque-goutte.jpg",
    alt: "Couverture du guide Gérer chaque goutte",
    pdfFileName: "gerer-chaque-goutte.pdf",
    href: "https://economade.net/product/gerer-chaque-goutte/",
    economadeHref: "https://economade.net/product/gerer-chaque-goutte/",
    relatedSimulators: ["eau", "poids"],
  },
  {
    kind: "ebook",
    slug: "produire-son-energie",
    sku: "ECO-019",
    title: "Produire son énergie",
    subtitle: "Bilan Wh/jour, solaire 200–400 Wc, LiFePO4 et 12 V propre",
    price: "19 €",
    priceCents: 1900,
    description:
      "Manuel illustré : bilan en wattheures par jour, 400 Wc, batterie LiFePO4, installation 12 V, hiver et budget sobre.",
    lead: "On n’achète pas 800 W « pour être tranquille ». On additionne les wattheures, puis on pose le toit, la batterie et les fusibles.",
    chapters: [
      "Bilan 800–1 200 Wh/jour, frigo, talon d’onduleur, ce que l’alternateur donne vraiment.",
      "Capteurs 200–400 Wc, MPPT, ombre d’hiver.",
      "LiFePO4 100–200 Ah, shunt, charge sous 0 °C.",
      "Distribution 12 V, petit onduleur éteint, interdits (bouilloire, soufflant).",
      "Stratégie novembre–février, sécurité incendie, kit 1 170–2 180 € TTC.",
    ],
    format: "PDF illustré sans DRM · téléchargement immédiat",
    image: "/images/ebooks/produire-son-energie.jpg",
    alt: "Couverture du guide Produire son énergie",
    pdfFileName: "produire-son-energie.pdf",
    href: "https://economade.net/product/produire-son-energie/",
    economadeHref: "https://economade.net/product/produire-son-energie/",
    relatedSimulators: ["electricite", "solaire", "chauffage"],
  },
  {
    kind: "ebook",
    slug: "camp-de-base-nomade",
    sku: "EBOOK-CAMP-BASE",
    title: "Camp de base nomade",
    subtitle: "Terrain, module bois < 20 m², habitat réversible et hangar partagé",
    price: "29 €",
    priceCents: 2900,
    description:
      "Manuel illustré pour ancrer un camp de base nomade en France : terrain, module bois, habitat réversible et hangar partagé.",
    lead: "Un ancrage n’est pas un parking. Ce manuel décrit comment choisir un terrain tenable en France, poser un module bois de moins de 20 m², et s’appuyer sur un hangar ou un local partagé sans figer le sol.",
    chapters: [
      "Diagnostic urbanistique (PLU, STECAL, CUb), accès fourgon, soleil d’hiver, voisinage.",
      "Auto-construction d’un bloc ossature bois 19,49 m², de l’implantation au hors d’eau.",
      "Habitat réversible : tiny house, yourte, vis de fondation, eau et énergie autonomes.",
      "Hangar rural, frange de bourg ou zone d’activité — surfaces et modèles économiques.",
      "Local collectif : statuts, zones d’atelier, charte, hivernage.",
    ],
    format: "PDF illustré sans DRM · téléchargement immédiat",
    image: "/images/ebooks/camp-de-base-nomade.jpg",
    alt: "Module bois, fourgon et hangar : camp de base nomade",
    pdfFileName: "camp-de-base-nomade.pdf",
    href: "https://economade.net/product/camp-de-base-nomade/",
    economadeHref: "https://economade.net/product/camp-de-base-nomade/",
    relatedSimulators: ["solaire", "eau", "electricite"],
  },
] as const;

export const ebookPacks: readonly EbookPack[] = [
  {
    kind: "pack",
    slug: "pack-autonomie-complete",
    sku: "PACK-AUTONOMIE-3",
    title: "Pack Autonomie Complète",
    subtitle: "3 ebooks essentiels · Énergie, eau et sobriété",
    badge: "−21 % · 12 € d’économie",
    price: "45 €",
    priceCents: 4500,
    regularPrice: "57 €",
    regularPriceCents: 5700,
    savingsLabel: "Vous économisez 12 €",
    discountPercent: 21,
    description:
      "Les 3 manuels essentiels pour voyager autonome : énergie 12 V & solaire, gestion de l’eau et sobriété sur la route. 45 € au lieu de 57 € (−21 %), téléchargement PDF immédiat.",
    lead: "Trois guides concrets, zéro remplissage. Ce pack réunit nos 3 manuels d’autonomie terrain en PDF téléchargeables immédiatement après commande.",
    format: "3 fichiers PDF illustrés sans DRM · téléchargement immédiat",
    includedSlugs: [
      "produire-son-energie",
      "gerer-chaque-goutte",
      "voyager-sobrement",
    ],
    image: "/images/social/boutique-ecovanlife.jpg",
    alt: "Pack Autonomie Complète : Produire son énergie, Gérer chaque goutte et Voyager sobrement",
    href: "https://economade.net/product/pack-autonomie-complete-ebooks/",
    economadeHref: "https://economade.net/product/pack-autonomie-complete-ebooks/",
    relatedSimulators: ["electricite", "solaire", "eau", "carburant", "poids"],
  },
  {
    kind: "pack",
    slug: "integrale-ecovanlife",
    sku: "PACK-INTEGRALE-4",
    title: "L’Intégrale EcoVanLife",
    subtitle: "4 ebooks complets · De la route au camp de base",
    badge: "Meilleure offre · −24 %",
    price: "65 €",
    priceCents: 6500,
    regularPrice: "86 €",
    regularPriceCents: 8600,
    savingsLabel: "Vous économisez 21 €",
    discountPercent: 24,
    description:
      "Toute la bibliothèque payante : Camp de base nomade + Produire son énergie + Gérer chaque goutte + Voyager sobrement. 65 € au lieu de 86 € (−24 %), 4 PDF immédiats.",
    lead: "De la route au point d’appui. L’Intégrale réunit nos 4 manuels complets en PDF, téléchargeables immédiatement après achat.",
    format: "4 fichiers PDF illustrés sans DRM · téléchargement immédiat",
    includedSlugs: [
      "camp-de-base-nomade",
      "produire-son-energie",
      "gerer-chaque-goutte",
      "voyager-sobrement",
    ],
    image: "/images/social/boutique-ecovanlife.jpg",
    alt: "L’Intégrale EcoVanLife : les 4 guides illustrés complets",
    href: "https://economade.net/product/integrale-economade-4-ebooks/",
    economadeHref: "https://economade.net/product/integrale-economade-4-ebooks/",
    relatedSimulators: ["electricite", "solaire", "eau", "carburant", "poids", "chauffage"],
  },
] as const;

export const shopProducts: readonly ShopProduct[] = [
  ...paidEbooks,
  ...ebookPacks,
];

export function getPaidEbookBySlug(slug: string): PaidEbook | undefined {
  return paidEbooks.find((ebook) => ebook.slug === slug);
}

export function getPackBySlug(slug: string): EbookPack | undefined {
  return ebookPacks.find((pack) => pack.slug === slug);
}

export function getShopProductBySlug(slug: string): ShopProduct | undefined {
  return shopProducts.find((product) => product.slug === slug);
}

export function getIncludedEbooks(product: ShopProduct): PaidEbook[] {
  if (product.kind === "ebook") {
    return [product];
  }
  return product.includedSlugs
    .map((slug) => getPaidEbookBySlug(slug))
    .filter((ebook): ebook is PaidEbook => Boolean(ebook));
}

export function formatEuroFromCents(amountCents: number): string {
  const euros = amountCents / 100;
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: amountCents % 100 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(euros);
}
