import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { practicalGuides } from "../src/content/guides-pratiques";
import {
  amazonPartnerNote,
  paidLinksLabel,
} from "../src/content/amazon-disclosure";

const newGuideFiles = [
  "src/app/guides/bivouac-hors-camping/page.tsx",
  "src/app/guides/solaire-van-production-reelle/page.tsx",
];

test("les nouveaux guides pratiques sont listés pour /guides et le sitemap", () => {
  const hrefs = practicalGuides.map((guide) => guide.href);
  assert.ok(hrefs.includes("/guides/bivouac-hors-camping"));
  assert.ok(hrefs.includes("/guides/solaire-van-production-reelle"));
});

test("les nouveaux guides reprennent les blocs d’affiliation sans prix Amazon", () => {
  const bivouac = readFileSync(newGuideFiles[0], "utf8");
  const solaire = readFileSync(newGuideFiles[1], "utf8");

  for (const asin of ["B0CPWJ32YB", "B0DT99W4MK", "B0FDL31LVR"]) {
    assert.match(bivouac, new RegExp(`amazon\\.fr/dp/${asin}\\?tag=gwen02a-21`));
  }
  for (const asin of ["B0F8B8YPJ2", "B075NQQRPD", "B086Q8YNJZ"]) {
    assert.match(solaire, new RegExp(`amazon\\.fr/dp/${asin}\\?tag=gwen02a-21`));
  }

  for (const file of newGuideFiles) {
    const text = readFileSync(file, "utf8");
    assert.match(text, /rel="sponsored nofollow noopener"/);
    assert.match(text, /paidLinksLabel/);
    assert.match(text, /<AmazonPartnerNote \/>/);
    assert.equal(text.includes("Mention transparence"), false, file);
    assert.equal(text.includes("Liens affiliés Amazon"), false, file);
    assert.equal(/\d+[,.]?\d*\s*€/.test(text), false, file);
  }

  assert.equal(paidLinksLabel, "Liens rémunérés");
  assert.equal(
    amazonPartnerNote,
    "En tant que Partenaire Amazon, je réalise un bénéfice sur les achats remplissant les conditions requises.",
  );
});

test("Budget Vanlife utilise l’image de partage dédiée et un cache SW incrémenté", () => {
  const page = readFileSync("src/app/guides/budget-vanlife/page.tsx", "utf8");
  const sw = readFileSync("public/guides/budget-vanlife-sw.js", "utf8");
  assert.match(page, /\/images\/social\/budget-vanlife\.png/);
  assert.match(
    page,
    /Budget Vanlife : combien coûte vraiment votre vanlife \? Van rouge et blanc garé dans un paysage verdoyant\./,
  );
  assert.match(page, /Combien coûte vraiment votre vanlife \?/);
  assert.equal(page.includes("/images/social/accueil-ecovanlife.png"), false);
  assert.match(sw, /ecovanlife-vlt-20261230a/);
  assert.equal(sw.includes("ecovanlife-vlt-20261228"), false);
  assert.equal(sw.includes("ecovanlife-vlt-20261229c"), false);
  assert.equal(sw.includes("ecovanlife-vlt-20261229d"), false);
});
