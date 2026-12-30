import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { budgetVanlifeGear } from "../src/content/budget-vanlife-gear";
import {
  amazonPartnerNote,
  paidLinksLabel,
} from "../src/content/amazon-disclosure";

test("l’encart Budget Vanlife reprend le texte d’affiliation sans prix ni note", () => {
  const page = readFileSync("src/app/guides/budget-vanlife/page.tsx", "utf8");
  const gear = readFileSync(
    "src/components/budget-vanlife/budget-vanlife-gear.tsx",
    "utf8",
  );
  const markup = readFileSync("src/components/budget-vanlife/markup.ts", "utf8");
  const ui = readFileSync("public/guides/budget-vanlife/vlc-ui.js", "utf8");
  const sw = readFileSync("public/guides/budget-vanlife-sw.js", "utf8");

  assert.match(page, /<BudgetVanlifeApp \/>/);
  assert.match(page, /<BudgetVanlifeGear \/>/);
  assert.match(page, /BudgetVanlifeGearPlacement/);
  assert.match(page, /budget-vanlife-gear-slot/);
  assert.ok(page.indexOf("<BudgetVanlifeApp />") < page.indexOf("<BudgetVanlifeGear />"));
  assert.match(page, /Combien coûte vraiment votre vanlife \?/);
  assert.equal(markup.includes("Camp'Bistro"), false);
  assert.equal(ui.includes("Camp'Bistro"), false);
  assert.match(markup, /Les autres outils gratuits EcoVanLife/);
  assert.match(markup, /Sources et méthode/);
  assert.ok(
    markup.indexOf("Les autres outils gratuits EcoVanLife") <
      markup.indexOf("Sources et méthode"),
  );

  assert.equal(
    budgetVanlifeGear.title,
    "Du matériel simple pour garder un petit budget",
  );
  assert.match(
    budgetVanlifeGear.items[0].body,
    /uniquement à l'extérieur et jamais dans le véhicule/,
  );
  assert.equal(
    budgetVanlifeGear.items[0].heading,
    "Cuisiner soi-même : réchaud Campingaz Camp'Bistro 3",
  );
  assert.equal(
    budgetVanlifeGear.items[1].heading,
    "Garder de l'eau à bord : bidon Tayg 10 L avec robinet",
  );
  assert.match(
    budgetVanlifeGear.items[1].body,
    /apte au contact alimentaire selon le fabricant/,
  );
  assert.equal(
    budgetVanlifeGear.items[2].heading,
    "Recharger son téléphone : batterie externe Anker Zolo 20 000 mAh",
  );
  assert.equal(/^\d+\./.test(budgetVanlifeGear.items[0].heading), false);
  assert.equal(budgetVanlifeGear.moreHref, "/equipement");
  assert.equal(budgetVanlifeGear.disclosure, "Liens rémunérés");
  assert.equal(budgetVanlifeGear.disclosure, paidLinksLabel);
  assert.equal(
    amazonPartnerNote,
    "En tant que Partenaire Amazon, je réalise un bénéfice sur les achats remplissant les conditions requises.",
  );
  assert.match(page, /<AmazonPartnerNote \/>/);
  assert.equal(page.includes("Liens affiliés"), false);
  assert.equal(
    JSON.stringify(budgetVanlifeGear).includes("Partenaire Amazon"),
    false,
  );

  for (const item of budgetVanlifeGear.items) {
    assert.match(item.href, /^https:\/\/www\.amazon\.fr\/dp\/[A-Z0-9]{10}\?tag=gwen02a-21$/);
    assert.equal(item.button, "Voir le prix actuel sur Amazon");
  }
  assert.equal(budgetVanlifeGear.items[0].productId, "rechaud-camp-bistro-3");
  assert.equal(budgetVanlifeGear.items[1].productId, "bidon-tayg-10l");
  assert.equal(budgetVanlifeGear.items[2].productId, "batterie-anker-zolo-20000");

  assert.match(gear, /rel="sponsored nofollow noopener"/);
  assert.equal(/\d+[,.]?\d*\s*€/.test(gear + JSON.stringify(budgetVanlifeGear)), false);
  assert.equal(/\/5|avis|étoiles/i.test(JSON.stringify(budgetVanlifeGear)), false);
  assert.match(sw, /ecovanlife-vlt-20261230a/);
  assert.equal(sw.includes("ecovanlife-vlt-20261229d"), false);
  assert.equal(sw.includes("ecovanlife-vlt-20261229c"), false);
  assert.equal(sw.includes("ecovanlife-vlt-20261228"), false);
});

test("la page /guides propose un accès discret vers /equipement", () => {
  const guides = readFileSync("src/app/guides/page.tsx", "utf8");
  const matches = guides.match(/href="\/equipement"/g) ?? [];
  assert.equal(matches.length, 1);
  assert.match(guides, /Vous cherchez du matériel \?/);
  assert.match(guides, /sélection d&apos;équipement/);
});

test("la confidentialité mentionne le suivi anonyme des clics partenaires", () => {
  const privacy = readFileSync("src/app/confidentialite/page.tsx", "utf8");
  const layout = readFileSync("src/app/layout.tsx", "utf8");
  assert.match(
    privacy,
    /Umami compte\s+aussi, de façon anonyme, les clics vers nos liens partenaires, en\s+enregistrant la page et le produit concernés\./,
  );
  assert.match(layout, /data-exclude-hash="true"/);
  assert.equal(layout.includes("data-exclude-search"), false);
});
