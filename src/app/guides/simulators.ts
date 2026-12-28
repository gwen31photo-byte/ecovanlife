import { Droplets, Flame, Fuel, Moon, Scale, Sun, Zap } from "lucide-react";

export type SimulatorFaqItem = {
  question: string;
  answer: string;
};

export const simulators = {
  electricite: {
    name: "Électricité",
    anchor: "eco-watts",
    href: "/guides/simulateurs/electricite",
    description: "Estimez votre consommation et dimensionnez votre batterie.",
    seoTitle: "Simulateur électricité van & batterie 12V gratuit",
    seoDescription:
      "Calculez votre consommation en Wh/jour et dimensionnez votre batterie auxiliaire de van aménagé (marge × 1,3 incluse). Outil gratuit sans inscription.",
    ogImage: "/images/social/simulateur-electricite.png",
    ogAlt: "Simulateur gratuit d'électricité et batterie 12 V pour van aménagé EcoVanLife.",
    related: ["solaire", "chauffage", "poids"] as const,
    faq: [
      {
        question: "Comment dimensionner la batterie auxiliaire d'un van aménagé ?",
        answer:
          "Additionnez la consommation journalière de chaque appareil en Wh, puis appliquez une marge de sécurité (× 1,3 dans la méthode EcoVanLife) pour tenir compte des pertes et des jours sans soleil.",
      },
      {
        question: "Le simulateur électrique EcoVanLife est-il gratuit ?",
        answer:
          "Oui, le calcul est entièrement gratuit, immédiat et sans création de compte.",
      },
    ] as readonly SimulatorFaqItem[],
    icon: Zap,
  },
  solaire: {
    name: "Solaire",
    anchor: "eco-solaire",
    href: "/guides/simulateurs/solaire",
    description: "Estimez la production d’un panneau selon le lieu et le mois.",
    seoTitle: "Simulateur panneau solaire van (France, mois par mois)",
    seoDescription:
      "Estimez la production réelle d'un panneau solaire de van selon votre région et le mois grâce aux tables d'ensoleillement France. Gratuit, sans inscription.",
    ogImage: "/images/social/simulateur-solaire.png",
    ogAlt: "Simulateur gratuit de production de panneau solaire en van aménagé EcoVanLife.",
    related: ["electricite", "chauffage", "eau"] as const,
    faq: [
      {
        question: "Pourquoi la production d'un panneau solaire varie-t-elle autant en hiver ?",
        answer:
          "L'ensoleillement journalier et la hauteur du soleil diminuent fortement entre novembre et février en France : le simulateur utilise les tables d'ensoleillement France par mois pour éviter le surdimensionnement ou les mauvaises surprises.",
      },
      {
        question: "Quelle puissance de panneau solaire choisir pour un van ?",
        answer:
          "Comparez votre besoin journalier calculé sur le simulateur Électricité à la production estimée sur votre mois de voyage le plus exigeant.",
      },
    ] as readonly SimulatorFaqItem[],
    icon: Sun,
  },
  eau: {
    name: "Eau",
    anchor: "eco-eau",
    href: "/guides/simulateurs/eau",
    description: "Calculez votre réserve d’eau et votre autonomie.",
    seoTitle: "Simulateur autonomie eau en van aménagé gratuit",
    seoDescription:
      "Calculez votre consommation d'eau potable et le nombre de jours d'autonomie selon vos réservoirs et le nombre de voyageurs en van.",
    ogImage: "/images/social/simulateur-eau.png",
    ogAlt: "Simulateur gratuit d'autonomie en eau potable pour van aménagé EcoVanLife.",
    related: ["poids", "electricite", "nuit"] as const,
    faq: [
      {
        question: "Combien de litres d'eau prévoir par jour en van aménagé ?",
        answer:
          "La consommation varie selon le nombre de voyageurs, la cuisine et les douches. Le simulateur estime votre autonomie en jours à partir du volume de votre réserve.",
      },
      {
        question: "Quel impact a le réservoir d'eau sur le poids du van ?",
        answer:
          "Chaque litre d'eau représente 1 kg supplémentaire : vérifiez votre marge de chargement avec le simulateur Poids & PTAC.",
      },
    ] as readonly SimulatorFaqItem[],
    icon: Droplets,
  },
  carburant: {
    name: "Carburant",
    anchor: "eco-carburant",
    href: "/guides/simulateurs/carburant",
    description: "Estimez le coût du trajet, carburant et frais annexes compris.",
    seoTitle: "Simulateur budget carburant van & road-trip gratuit",
    seoDescription:
      "Estimez le coût réel de votre trajet en van ou fourgon (carburant, péages et frais annexes) avant de partir. Outil gratuit sans inscription.",
    ogImage: "/images/social/simulateur-carburant.png",
    ogAlt: "Simulateur gratuit de budget carburant et trajet en van EcoVanLife.",
    related: ["poids", "nuit", "eau"] as const,
    faq: [
      {
        question: "Que prend en compte le simulateur de trajet en van ?",
        answer:
          "Il estime le budget carburant selon la distance, la consommation de votre véhicule et les frais annexes de route pour préparer votre road-trip sans mauvaise surprise.",
      },
      {
        question: "Comment réduire sa consommation de carburant en van ?",
        answer:
          "Limiter le poids embarqué, vérifier la pression des pneus et adopter une conduite souple hors autoroute réduisent sensiblement la consommation.",
      },
    ] as readonly SimulatorFaqItem[],
    icon: Fuel,
  },
  poids: {
    name: "Poids",
    anchor: "eco-poids",
    href: "/guides/simulateurs/poids",
    description: "Vérifiez la marge de chargement avant d’atteindre le PTAC.",
    seoTitle: "Simulateur poids & PTAC van aménagé (marge 3,5 t)",
    seoDescription:
      "Vérifiez la charge utile restante de votre van ou fourgon aménagé avant d'atteindre le PTAC. Calcul rapide et gratuit, sans inscription.",
    ogImage: "/images/social/simulateur-poids.png",
    ogAlt: "Simulateur gratuit de poids et marge PTAC pour van aménagé EcoVanLife.",
    related: ["eau", "electricite", "carburant"] as const,
    faq: [
      {
        question: "Pourquoi surveiller le PTAC de son van aménagé ?",
        answer:
          "Dépasser le Poids Total Autorisé en Charge (souvent 3,5 t pour un permis B) présente un risque sécurité, assurance et verbalisation, surtout une fois l'eau, les batteries et les passagers à bord.",
      },
      {
        question: "Quels postes pèsent le plus vite dans un van ?",
        answer:
          "L'eau propre (1 kg par litre), les batteries auxiliaires, l'aménagement bois et l'équipement de sport ou de bivouac réduisent rapidement la charge utile restante.",
      },
    ] as readonly SimulatorFaqItem[],
    icon: Scale,
  },
  nuit: {
    name: "Nuit",
    anchor: "eco-jour",
    href: "/guides/simulateurs/nuit",
    description: "Trouvez l’heure de départ pour arriver avant la nuit.",
    seoTitle: "Calculer son heure de départ pour arriver avant la nuit",
    seoDescription:
      "Trouvez l'heure limite de départ pour rejoindre votre bivouac en van avant le coucher du soleil selon la saison et la durée du trajet.",
    ogImage: "/images/social/simulateur-nuit.png",
    ogAlt: "Simulateur gratuit d'heure de départ pour arriver avant la nuit en van EcoVanLife.",
    related: ["chauffage", "carburant", "eau"] as const,
    faq: [
      {
        question: "Pourquoi arriver au bivouac avant la tombée de la nuit ?",
        answer:
          "Arriver de jour facilite le repérage d'un stationnement plat, discret et respectueux du lieu, tout en évitant les manœuvres délicates dans l'obscurité.",
      },
      {
        question: "Le calcul tient-il compte de la saison ?",
        answer:
          "Oui, l'heure du coucher du soleil varie fortement entre l'hiver et l'été : ajustez votre heure limite de départ avant chaque étape.",
      },
    ] as readonly SimulatorFaqItem[],
    icon: Moon,
  },
  chauffage: {
    name: "Chauffage",
    anchor: "eco-chauffage",
    href: "/guides/simulateurs/chauffage",
    description: "Estimez vos besoins de chauffe et votre autonomie pour les nuits froides.",
    seoTitle: "Simulateur chauffage van hiver & autonomie nuit froide",
    seoDescription:
      "Estimez vos besoins de chauffe et votre autonomie batterie/carburant pour dormir au chaud en van l'hiver. Outil gratuit sans inscription.",
    ogImage: "/images/social/simulateur-chauffage.png",
    ogAlt: "Simulateur gratuit de chauffage hiver et autonomie en van EcoVanLife.",
    related: ["electricite", "solaire", "nuit"] as const,
    faq: [
      {
        question: "Pourquoi vérifier son autonomie batterie avant une nuit froide en van ?",
        answer:
          "Un chauffage stationnaire consomme aussi de l'électricité (démarrage et ventilation) : estimer ce besoin évite de vider la batterie auxiliaire en plein bivouac d'hiver.",
      },
      {
        question: "Quels autres outils utiliser pour préparer un bivouac d'hiver ?",
        answer:
          "Combinez ce calcul avec le simulateur Électricité pour votre batterie et le simulateur Solaire pour connaître la recharge réelle en hiver.",
      },
    ] as readonly SimulatorFaqItem[],
    icon: Flame,
  },
} as const;

export type SimulatorSlug = keyof typeof simulators;
