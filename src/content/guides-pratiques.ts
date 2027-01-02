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
  {
    slug: "kit-amenagement-fourgon-modulaire",
    href: "/guides/kit-amenagement-fourgon-modulaire",
    eyebrow: "GUIDE PRATIQUE · AMÉNAGEMENT",
    title: "Kit d'aménagement modulaire fourgon : un plancher, cinq caissons",
    description:
      "Un plancher débité à votre fourgon et cinq caissons à cotes fixes (cuisine, 12 V, toilettes sèches, rangement, lit peigne), boulonnés et sanglés sans percer le châssis.",
    readingTime: "12 min",
  },
  {
    slug: "prix-gasoil-cout-voyage-van",
    href: "/guides/prix-gasoil-cout-voyage-van",
    eyebrow: "GUIDE PRATIQUE · BUDGET",
    title: "Prix du gasoil : combien coûte un voyage en van ?",
    description:
      "Ce que coûte le carburant pour 100 km, 3 000 km ou 20 000 km par an, avec des sources datées et les leviers pour payer moins.",
    readingTime: "9 min",
  },
  {
    slug: "chargeur-dc-dc-van-euro-6",
    href: "/guides/chargeur-dc-dc-van-euro-6",
    eyebrow: "GUIDE PRATIQUE · ÉLECTRICITÉ 12 V",
    title: "Chargeur DC-DC en van Euro 6 : recharger sans fatiguer l'alternateur",
    description:
      "Pourquoi le coupleur ne suffit plus, comment choisir un DC-DC 30 ou 50 A, et où placer fusibles et sections de câble.",
    readingTime: "7 min",
  },
  {
    slug: "lit-peigne-coulissant-120x190",
    href: "/guides/lit-peigne-coulissant-120x190",
    eyebrow: "GUIDE PRATIQUE · AMÉNAGEMENT",
    title: "Lit peigne coulissant 120 × 190 : plan de débit et montage",
    description:
      "Banquette de 65 cm le jour, lit double de 120 × 190 cm la nuit : débit en peuplier 15 mm, quincaillerie et montage sans percer le châssis.",
    readingTime: "6 min",
  },
];
