export type PracticalGuide = {
  slug: string;
  href: string;
  eyebrow: string;
  title: string;
  description: string;
  readingTime: string;
};

export const practicalGuides: PracticalGuide[] = [
  {
    slug: "budget-vanlife",
    href: "/guides/budget-vanlife",
    eyebrow: "CALCULATEUR INTERACTIF · BUDGET",
    title: "Budget Vanlife : combien coûte vraiment votre van, fourgon ou profilé ?",
    description:
      "Cinq questions, vos chiffres, sources datées. Comparez le coût réel d’une vie en van à un logement, poste par poste.",
    readingTime: "6 min",
  },
  {
    slug: "equiper-son-van-budget",
    href: "/guides/equiper-son-van-budget",
    eyebrow: "GUIDE PRATIQUE · ÉQUIPEMENT",
    title: "3 setups van chiffrés : budget, poids (PTAC) et autonomie réelle",
    description:
      "Comparez 3 configurations sobres — du week-end amovible au fourgon 4 saisons — en ordres de grandeur budget, kilos et wattheures.",
    readingTime: "7 min",
  },
  {
    slug: "bivouac-hors-camping",
    href: "/guides/bivouac-hors-camping",
    eyebrow: "GUIDE PRATIQUE · NUIT & STATIONNEMENT",
    title: "Dormir hors camping : autonomie et stationnement responsable",
    description:
      "Stationner n’est pas camper. Lieux de nuit possibles, eau potable, électricité, monoxyde de carbone et check-list avant de partir en van.",
    readingTime: "8 min",
  },
  {
    slug: "solaire-van-production-reelle",
    href: "/guides/solaire-van-production-reelle",
    eyebrow: "GUIDE PRATIQUE · SOLAIRE",
    title: "Solaire en van : la production réelle, été comme hiver",
    description:
      "Pourquoi 100 W donnent rarement 100 W, un tableau théorique par saison, panneau fixe sur le toit ou panneau mobile, et la recharge en roulant l’hiver.",
    readingTime: "6 min",
  },
];
