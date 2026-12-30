export type Partenaire = {
  slug: string;
  nom: string;
  categorie: string;
  url: string;
  urlAffichee: string;
  description: string;
  image: string;
  imageAlt: string;
  imageWidth: number;
  imageHeight: number;
  credit: string;
};

export const partenaires: Partenaire[] = [
  {
    slug: "carnet-de-bord-roadtrip",
    nom: "Carnet de bord – Roadtrip",
    categorie: "Camping-car, voyages et découvertes",
    url: "https://carnet-de-bord-roadtrip.pages-perso.free.fr/",
    urlAffichee: "carnet-de-bord-roadtrip.pages-perso.free.fr",
    description:
      "Carnet de bord – Roadtrip vous accompagne au fil des kilomètres à la découverte de destinations, d’étapes et de lieux à explorer en camping-car. Vous y trouverez également des récits de voyages vécus, des informations pratiques, des outils pour préparer vos sorties et quelques idées pour agrémenter vos moments sur la route.",
    image: "/images/partenaires/carnet-de-bord-roadtrip.webp",
    imageAlt:
      "Vue depuis le tableau de bord d’un véhicule : une route descend vers un lac entre des collines verdoyantes, avec au premier plan un ordinateur portable affichant un camping-car",
    imageWidth: 1022,
    imageHeight: 630,
    credit: "Image : Carnet de bord – Roadtrip",
  },
];
