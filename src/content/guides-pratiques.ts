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
    title: "Calculateur Budget Vanlife : voyager à deux pour moins de 40 €/jour",
    description:
      "Chiffres réels d’un VW T4 aménagé à deux, repères datés poste par poste (carburant, nuits, repas, entretien).",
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
];
