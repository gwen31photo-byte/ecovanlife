import { paphosPosition } from "./cyprus-map-geography";

// Ajouter ici les étapes suivantes uniquement une fois leurs souvenirs racontés.
// Coordonnées Mercator précalculées : conserver les mêmes valeurs sur le serveur et
// dans le navigateur. Math.log/Math.tan peuvent varier aux derniers bits selon le moteur.
export const stops = [
  { key: "toulouse", name: "Toulouse-Blagnac · départ", longitude: 1.3678, latitude: 43.6293, x: 577.356, y: 537.4592161972568, chapter: "01", anchor: "toulouse-title" },
  { key: "manchester-airport", name: "Aéroport de Manchester · arrivée et nuit", longitude: -2.2749, latitude: 53.3537, x: 504.502, y: 242.7329041740271, chapter: "01", anchor: "aeroport-title" },
  { key: "manchester", name: "Manchester · promenade en soirée", longitude: -2.2309, latitude: 53.4774, x: 505.382, y: 238.58194226949675, chapter: "01", anchor: "manchester-title" },
  // Paphos : Natural Earth, ne_10m_populated_places_simple (coordonnées projetées hors exécution).
  { key: "paphos", name: "Manchester → Paphos · début de l’étape 02", longitude: 32.422457, latitude: 34.755915, x: 1198.4491400000002, y: 766.9775737516975, chapter: "02", anchor: "etape-2-title" },
];
export const regions = [
  { name: "Toulouse", point: "toulouse", keys: ["toulouse"], side: "right" },
  { name: "Manchester", point: "manchester", keys: ["manchester-airport", "manchester"], side: "right" },
  { name: "Paphos", point: "paphos", keys: ["paphos"], side: "left" },
];
export const points = stops;

// Chaînes SVG fixes : aucun recalcul de projection à l’hydratation.
// Les traits indiquent les liaisons aériennes, sans itinéraire routier local.
export const routeSegments = [
  { key: "vol-toulouse-manchester", path: "M577.356,537.4592161972568L504.502,242.7329041740271", arrow: "M577.356,537.4592161972568L540.929,390.09606018564197" },
  { key: "vol-manchester-paphos", path: "M504.502,242.7329041740271L1198.4491400000002,766.9775737516975", arrow: "M504.502,242.7329041740271L851.4755700000001,504.8552389628623" },
];

// Étapes publiées, dans l’ordre du récit. Plusieurs étapes peuvent partager un lieu.
// Ajouter ici chaque nouvelle étape avec sa date et l’ancre de son chapitre.
export type CyprusStep = {
  key: string;
  chapter: string;
  date: string;
  dateLabel: string;
  placeKey: string;
  additionalPlaceKeys?: string[];
  title: string;
  anchor: string;
};
export const cyprusSteps: CyprusStep[] = [{
  key: "etape-02",
  chapter: "02",
  date: "2026-04-23",
  dateLabel: "23 avril 2026",
  placeKey: "paphos",
  title: "Notre arrivée à Chypre et nos premières découvertes de Paphos",
  anchor: "etape-2-title",
}, {
  key: "etape-03",
  chapter: "03",
  date: "2026-04-24",
  dateLabel: "24 avril 2026",
  placeKey: "paphos",
  additionalPlaceKeys: ["cape-aspro"],
  title: "Des mosaïques de Paphos aux falaises de Cape Aspro",
  anchor: "etape-3-title",
}, {
  key: "etape-04",
  chapter: "04",
  date: "2026-04-25",
  dateLabel: "25 avril 2026",
  placeKey: "kykkos",
  additionalPlaceKeys: ["throni"],
  title: "Kykkos, un monastère aux mille couleurs",
  anchor: "etape-4-title",
}, {
  key: "etape-05",
  chapter: "05",
  date: "2026-04-26",
  dateLabel: "26 avril 2026",
  placeKey: "carina-hotel",
  additionalPlaceKeys: ["paphos", "saint-nicolas-des-chats", "my-mall"],
  title: "Des petits chats aux lumières d’Ayia Napa",
  anchor: "etape-5-header",
}, {
  key: "etape-06",
  chapter: "06",
  date: "2026-04-27",
  dateLabel: "27 avril 2026",
  placeKey: "carina-hotel",
  additionalPlaceKeys: ["deryneia", "famagouste-varosha"],
  title: "De la ville fantôme aux eaux turquoise de Nissi Beach",
  anchor: "etape-6-header",
}, {
  key: "etape-07",
  chapter: "07",
  date: "2026-04-28",
  dateLabel: "28 avril 2026",
  placeKey: "carina-hotel",
  additionalPlaceKeys: ["protaras", "lefkara", "cape-greco"],
  title: "Des grottes marines aux ruelles de Lefkara",
  anchor: "etape-7-header",
}, {
  key: "etape-08",
  chapter: "08",
  date: "2026-04-29",
  dateLabel: "29 avril 2026",
  placeKey: "nicosie",
  additionalPlaceKeys: ["carina-hotel"],
  title: "Nicosie, une ville, deux mondes",
  anchor: "etape-8-header",
}];
// Aucun trajet routier ou sentier précis représenté sans tracé documenté.

// Repères géographiques fixes ; plusieurs étapes peuvent référencer un même lieu.
export const cyprusPlaces = [
  { key: "paphos", name: "Paphos", position: paphosPosition, description: "Le château, le parc archéologique de Nea Paphos et les Tombeaux des Rois sont regroupés sous ce repère à l’échelle de l’île." },
  // Repère du secteur côtier, arrondi au centième : ni plage exacte, ni départ de randonnée.
  // Cape Aspro : https://www.wikidata.org/wiki/Q22991976 (GNS), recoupé avec la
  // carte de la Blue Route du conseil de Pissouri : https://www.pissouri.org.cy/en/visitors/10/touristguide_items?cat=12
  // Projection fixe de cyprus-map-geography.ts ; aucune projection à l’hydratation.
  { key: "cape-aspro", name: "Cape Aspro", longitude: 32.72, latitude: 34.64, position: { x: 201.5, y: 469.744 }, description: "Repère général du secteur côtier de Cape Aspro, près de Pissouri. Il ne désigne ni notre plage exacte ni un départ de randonnée." },
  { key: "kykkos", name: "Monastère de Kykkos", longitude: 32.741299, latitude: 34.98334, position: { x: 208.422, y: 333.834 } },
  { key: "throni", name: "Throni", longitude: 32.73117, latitude: 34.98248, position: { x: 205.130, y: 334.176 } },
  { key: "saint-nicolas-des-chats", name: "Monastère Saint-Nicolas-des-Chats", longitude: 32.987017, latitude: 34.599653, position: { x: 288.281, y: 485.678 }, source: "https://www.visitcyprus.com/discover-cyprus/rural/sites-monuments/agios-nikolaos-ton-gaton-convent-st-nicholas-of-the-cats-convent-2/" },
  { key: "my-mall", name: "MY MALL de Limassol", longitude: 32.99703, latitude: 34.65274, position: { x: 291.535, y: 464.711 }, source: "https://mapcarta.com/W24158409" },
  { key: "carina-hotel", name: "Carina Hotel Apartment", longitude: 33.982628, latitude: 34.988705, position: { x: 611.854, y: 331.706 }, source: "https://hotelcarinaapartmentsayianapa.cy-hotels.net/en/" },
  { key: "nissi-beach", name: "Nissi Beach", longitude: 33.9712, latitude: 34.98829, position: { x: 608.140, y: 331.871 }, source: "https://www.visitcyprus.com/discover-cyprus/sun-sea/beaches/nissi-beach-blue-flag/" },
  { key: "deryneia", name: "Deryneia", longitude: 33.96037, latitude: 35.07207, position: { x: 604.620, y: 298.619 }, source: "https://mapcarta.com/N11533577126" },
  // Repère entre Varosha et la vieille ville, regroupées à cette échelle.
  { key: "famagouste-varosha", name: "Famagouste – Varosha", longitude: 33.95, latitude: 35.118, position: { x: 601.250, y: 280.375 } },
  { key: "protaras", name: "Protaras", longitude: 34.057, latitude: 35.019, position: { x: 636.025, y: 319.686 } },
  { key: "lefkara", name: "Lefkara", longitude: 33.306, latitude: 34.868, position: { x: 391.950, y: 379.554 } },
  { key: "cape-greco", name: "Cape Greco", longitude: 34.07315, latitude: 34.96357, position: { x: 641.274, y: 341.676 }, source: "https://www.visitcyprus.com/discover-cyprus/sports-training/sports-diving/caves/" },
  { key: "nicosie", name: "Nicosie", longitude: 33.36, latitude: 35.17, position: { x: 409.5, y: 259.707 } },
];

// Visites regroupées dans les panneaux : les trois sites de Paphos ne sont séparés
// que de quelques pixels à cette échelle. Les coordonnées identifient les lieux,
// sans déplacer leurs marqueurs pour fabriquer de l’espace ou tracer un trajet.
export const cyprusVisits = [
  {
    key: "paphos-castle", name: "Château de Paphos", stepKey: "etape-03", placeKey: "paphos", anchor: "paphos-chateau-title",
    mapLabel: "Château de Paphos",
    order: 1, period: "Le matin",
    latitude: 34.753619, longitude: 32.406937,
    source: "https://www.visitcyprus.com/discover-cyprus/culture/sites-and-monuments/pafos-paphos-castle/",
  },
  {
    key: "nea-paphos", name: "Parc archéologique de Nea Paphos", stepKey: "etape-03", placeKey: "paphos", anchor: "nea-paphos-title",
    mapLabel: "Parc archéologique",
    order: 2, period: "Le matin",
    latitude: 34.75658, longitude: 32.40478,
    source: "https://www.geonames.org/414543/nea-pafos.html",
  },
  {
    key: "tombs-of-kings", name: "Tombeaux des Rois", stepKey: "etape-03", placeKey: "paphos", anchor: "tombeaux-rois-title",
    mapLabel: "Tombeaux des Rois",
    order: 3, period: "Le matin",
    latitude: 34.775461, longitude: 32.405828,
    source: "https://apsida.cut.ac.cy/items/show/19532",
  },
  {
    key: "cape-aspro-coast", name: "Cape Aspro · secteur côtier", stepKey: "etape-03", placeKey: "cape-aspro", anchor: "cape-aspro-title",
    mapLabel: "Falaises et randonnée",
    order: 4, period: "L’après-midi",
    latitude: 34.64, longitude: 32.72,
    source: "https://www.wikidata.org/wiki/Q22991976",
  },
  {
    key: "kykkos-monastery", name: "Monastère de Kykkos", stepKey: "etape-04", placeKey: "kykkos", anchor: "etape-4-header",
    mapLabel: "Monastère de Kykkos",
    order: 1, period: "Le matin",
    latitude: 34.98334, longitude: 32.741299,
    source: "https://www.visitcyprus.com/discover-cyprus/rural/museums-galleries-rural/museum-of-kykkos-monastery-2/",
  },
  {
    key: "throni-church", name: "Église de Throni", stepKey: "etape-04", placeKey: "throni", anchor: "throni-title",
    mapLabel: "L’église de Throni",
    order: 2, period: "Après le monastère",
    latitude: 34.98248, longitude: 32.73117,
    source: "https://www.openstreetmap.org/way/587513903",
  },
];

// Liaison entre les repères généraux existants : jamais un itinéraire GPS.
// Les deux vues utilisent les mêmes extrémités et la même légende.
type CyprusTransfer = {
  key: string;
  stepKey: string;
  from: string;
  to: string;
  label: string;
  note: string;
  walking?: boolean;
  boating?: boolean;
  roundTrip?: boolean;
};

export const cyprusTransfers: CyprusTransfer[] = [{
  key: "paphos-cape-aspro", stepKey: "etape-03", from: "paphos", to: "cape-aspro",
  label: "Paphos → Cape Aspro · l’après-midi",
  note: "Liaison schématique entre les secteurs, sans tracé routier ni itinéraire de randonnée.",
}, {
  key: "paphos-kykkos", stepKey: "etape-04", from: "paphos", to: "kykkos",
  label: "Paphos → Kykkos · étape 04",
  note: "Liaison schématique entre Paphos et le secteur de Kykkos et Throni.",
}, {
  key: "paphos-saint-nicolas-des-chats", stepKey: "etape-05", from: "paphos", to: "saint-nicolas-des-chats",
  label: "Paphos → Monastère Saint-Nicolas-des-Chats", note: "Liaison automobile schématique.",
}, {
  key: "saint-nicolas-des-chats-my-mall", stepKey: "etape-05", from: "saint-nicolas-des-chats", to: "my-mall",
  label: "Monastère Saint-Nicolas-des-Chats → MY MALL", note: "Liaison automobile schématique.",
}, {
  key: "my-mall-carina-hotel", stepKey: "etape-05", from: "my-mall", to: "carina-hotel",
  label: "MY MALL → Carina Hotel Apartment", note: "Liaison automobile schématique.",
}, {
  key: "carina-hotel-nissi-beach", stepKey: "etape-05", from: "carina-hotel", to: "nissi-beach",
  label: "Carina Hotel Apartment → Nissi Beach", note: "Liaison piétonne schématique.", walking: true,
}, {
  key: "ayia-napa-deryneia", stepKey: "etape-06", from: "carina-hotel", to: "deryneia",
  label: "Ayia Napa ↔ Deryneia", note: "Aller-retour schématique.", roundTrip: true,
}, {
  key: "deryneia-famagouste-varosha", stepKey: "etape-06", from: "deryneia", to: "famagouste-varosha",
  label: "Deryneia ↔ Famagouste – Varosha", note: "Aller-retour schématique.", roundTrip: true,
}, {
  key: "ayia-napa-protaras", stepKey: "etape-07", from: "carina-hotel", to: "protaras",
  label: "Ayia Napa → Protaras", note: "Liaison automobile schématique.",
}, {
  key: "protaras-sea-caves", stepKey: "etape-07", from: "protaras", to: "cape-greco",
  label: "Protaras ↔ secteur des Sea Caves", note: "Sortie en bateau, tracé schématique.", boating: true, roundTrip: true,
}, {
  key: "protaras-lefkara", stepKey: "etape-07", from: "protaras", to: "lefkara",
  label: "Protaras → Lefkara", note: "Liaison automobile schématique.",
}, {
  key: "lefkara-ayia-napa", stepKey: "etape-07", from: "lefkara", to: "carina-hotel",
  label: "Lefkara → Ayia Napa", note: "Liaison automobile schématique.",
}, {
  key: "ayia-napa-nicosie", stepKey: "etape-08", from: "carina-hotel", to: "nicosie",
  label: "Ayia Napa → Nicosie", note: "Liaison automobile schématique.",
}];

// Libellés compacts communs aux encadrés de l’île et aux rubriques mobiles.
// Réutiliser les ancres du récit et les numéros d’étapes existants.
export const cyprusPanelLinks = [
  { key: "paphos-arrival", placeKey: "paphos", label: "02 · Arrivée à Paphos", anchor: cyprusSteps.find((step) => step.key === "etape-02")!.anchor },
  { key: "etape-05-depart", placeKey: "paphos", label: "05 · Des petits chats aux lumières d’Ayia Napa", anchor: "etape-5-header" },
  { key: "etape-05-monastere", placeKey: "saint-nicolas-des-chats", label: "05 · Le monastère Saint-Nicolas-des-Chats", anchor: "saint-nicolas-des-chats-title" },
  { key: "etape-05-limassol", placeKey: "my-mall", label: "05 · Le MY MALL de Limassol", anchor: "my-mall-title" },
  { key: "etape-05-littoral", placeKey: "carina-hotel", label: "05 · Nos premiers pas à Ayia Napa", anchor: "littoral-ayia-napa-title" },
  { key: "etape-05-nissi", placeKey: "carina-hotel", label: "05 · La promenade à pied jusqu’à Nissi Beach", anchor: "nissi-beach" },
  { key: "etape-06", placeKey: "carina-hotel", label: "06 · De la ville fantôme aux eaux turquoise de Nissi Beach", anchor: "etape-6-header" },
  { key: "etape-06-nissi", placeKey: "carina-hotel", label: "06 · Une baignade à Nissi Beach", anchor: "nissi-beach-etape-6-title" },
  { key: "etape-06-ayia-napa", placeKey: "carina-hotel", label: "06 · Une dernière balade dans les rues d’Ayia Napa", anchor: "ayia-napa-etape-6-title" },
  { key: "etape-06-carina", placeKey: "carina-hotel", label: "06 · Deuxième nuit au Carina Hotel Apartment", anchor: "carina-etape-6" },
  { key: "etape-06-deryneia", placeKey: "deryneia", label: "06 · Le point de passage de Deryneia", anchor: "deryneia-title" },
  { key: "etape-06-varosha", placeKey: "famagouste-varosha", label: "06 · Varosha, une ville où le temps s’est arrêté", anchor: "varosha-title" },
  { key: "etape-06-famagouste", placeKey: "famagouste-varosha", label: "06 · Une promenade dans les rues de Famagouste", anchor: "famagouste-title" },
  { key: "etape-07", placeKey: "carina-hotel", label: "07 · Des grottes marines aux ruelles de Lefkara", anchor: "etape-7-header" },
  { key: "etape-07-carina", placeKey: "carina-hotel", label: "07 · Une dernière nuit à Ayia Napa", anchor: "ayia-napa-etape-7-title" },
  { key: "etape-07-protaras", placeKey: "protaras", label: "07 · Une sortie en mer à Protaras", anchor: "protaras-title" },
  { key: "etape-07-sea-caves", placeKey: "cape-greco", label: "07 · Les Sea Caves vues du bateau", anchor: "protaras-title" },
  { key: "etape-07-lefkara", placeKey: "lefkara", label: "07 · Lefkara, le plaisir de retrouver un village authentique", anchor: "lefkara-title" },
  { key: "etape-08", placeKey: "nicosie", label: "08 · Nicosie, une ville, deux mondes", anchor: "etape-8-header" },
  ...cyprusVisits.map((visit) => {
    const step = cyprusSteps.find((item) => item.key === visit.stepKey)!;
    return { key: visit.key, placeKey: visit.placeKey, label: `${step.chapter} · ${visit.mapLabel}`, anchor: visit.anchor };
  }),
];
// Keep the navigation panels at both main stops of stage 07.
export function opensPlacePanel(placeKey: string, linkCount: number) {
  return linkCount !== 1 || placeKey === "protaras" || placeKey === "lefkara";
}

export const mobileRegions = [
  ...regions.filter((region) => region.point !== "paphos").map((region) => ({
    key: region.point,
    name: region.name,
    links: stops.filter((stop) => region.keys.includes(stop.key)).map((stop) => ({ key: stop.key, label: `${stop.chapter} · ${stop.name}`, anchor: stop.anchor })),
  })),
  ...cyprusPlaces.filter((place) => place.key !== "nissi-beach").map((place) => ({ key: place.key, name: place.name, links: cyprusPanelLinks.filter((link) => link.placeKey === place.key) })),
];
