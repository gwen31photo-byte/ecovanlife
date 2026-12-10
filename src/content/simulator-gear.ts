import type { SimulatorSlug } from "@/app/guides/simulators";

export type GearLink = {
  /** Requête de recherche Amazon.fr (catégorie générique, pas un produit précis). */
  query: string;
  label: string;
};

export type SimulatorGear = {
  title: string;
  intro: string;
  items: GearLink[];
};

/**
 * Encadrés « Passer du calcul au matériel » sous les simulateurs.
 * Volontairement absents pour Carburant et Nuit (peu de lien avec du matériel).
 */
export const simulatorGear: Partial<Record<SimulatorSlug, SimulatorGear>> = {
  electricite: {
    title: "Passer du calcul au matériel",
    intro:
      "Votre bilan est fait : voici les grandes familles de matériel pour l’installation 12 V.",
    items: [
      { query: "batterie LiFePO4 12V 100Ah", label: "Batterie LiFePO4 12 V 100 Ah" },
      { query: "boite fusible 12V 12 voies", label: "Boîte à fusibles 12 V" },
      { query: "porte fusible MIDI ANL 12V", label: "Porte-fusible ANL" },
      { query: "cable electrique 12V souple van amenage", label: "Câbles électriques 12 V" },
    ],
  },
  solaire: {
    title: "Passer du calcul au matériel",
    intro:
      "Le simulateur donne la production réelle : voici le matériel qui la produit et la régule.",
    items: [
      { query: "panneau solaire pliable 200W ETFE", label: "Panneau solaire pliable 100 à 200 W" },
      { query: "regulateur MPPT 75 15 100 20", label: "Régulateur MPPT" },
      { query: "cable solaire MC4 6mm2", label: "Câbles solaires MC4 4 à 6 mm²" },
    ],
  },
  eau: {
    title: "Passer du calcul au matériel",
    intro: "Pour stocker votre réserve d’eau et la filtrer en route.",
    items: [
      { query: "filtre eau randonnee", label: "Filtre à eau de randonnée" },
      { query: "jerrican eau alimentaire 20L robinet", label: "Jerrican alimentaire avec robinet" },
    ],
  },
  poids: {
    title: "Passer du calcul au matériel",
    intro:
      "La marge avant le PTAC est précieuse : privilégiez le matériel léger et pesez ce que vous chargez.",
    items: [
      { query: "balance pese charge voiture", label: "Balance de bagages / pèse-charge" },
      { query: "equipement leger van amenage", label: "Matériel léger pour van aménagé" },
    ],
  },
  chauffage: {
    title: "Passer du calcul au matériel",
    intro:
      "Un détecteur de monoxyde de carbone et une bonne isolation vont de pair avec le chauffage au gaz ou au diesel.",
    items: [
      {
        query: "detecteur monoxyde de carbone EN 50291 camping car",
        label: "Détecteur de monoxyde de carbone (norme EN 50291)",
      },
      { query: "Armaflex AF 19mm autocollant rouleau", label: "Isolant Armaflex autocollant" },
    ],
  },
};
