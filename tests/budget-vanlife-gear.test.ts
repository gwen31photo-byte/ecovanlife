import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { budgetVanlifeGear } from "../src/content/budget-vanlife-gear";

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
  assert.ok(page.indexOf("<BudgetVanlifeApp />") < page.indexOf("<BudgetVanlifeGear />"));
  assert.match(page, /Combien coûte vraiment votre vanlife \?/);
  assert.equal(markup.includes("Camp'Bistro"), false);
  assert.equal(ui.includes("Camp'Bistro"), false);

  assert.equal(
    budgetVanlifeGear.title,
    "Du matériel simple pour garder un petit budget",
  );
  assert.match(
    budgetVanlifeGear.items[0].body,
    /uniquement à l'extérieur et jamais dans le véhicule/,
  );
  assert.equal(budgetVanlifeGear.moreHref, "/equipement");
  assert.equal(
    budgetVanlifeGear.disclosure,
    "Liens affiliés. En tant que Partenaire Amazon, EcoVanLife réalise un bénéfice sur les achats remplissant les conditions requises.",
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
  assert.match(sw, /ecovanlife-vlt-20261229b/);
  assert.equal(sw.includes("ecovanlife-vlt-20261229\""), false);
});

test("la page /guides propose un accès discret vers /equipement", () => {
  const guides = readFileSync("src/app/guides/page.tsx", "utf8");
  const matches = guides.match(/href="\/equipement"/g) ?? [];
  assert.equal(matches.length, 1);
  assert.match(guides, /équipement recommandé/);
});
