import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import {
  amazonPartnerNote,
  paidLinksLabel,
} from "../src/content/amazon-disclosure";

test("la page /equipement affiche le libellé court et la note Amazon en bas", () => {
  const page = readFileSync("src/app/equipement/page.tsx", "utf8");

  assert.match(page, /paidLinksLabel/);
  assert.match(page, /<AmazonPartnerNote \/>/);
  assert.equal(page.includes("Partenaire Amazon, EcoVanLife"), false);
  assert.equal(page.includes("petite commission"), false);
  assert.equal(paidLinksLabel, "Liens rémunérés");
  assert.equal(
    amazonPartnerNote,
    "En tant que Partenaire Amazon, je réalise un bénéfice sur les achats remplissant les conditions requises.",
  );
});

test("le guide 3 setups retire la mention longue et garde les fourchettes budget", () => {
  const page = readFileSync(
    "src/app/guides/equiper-son-van-budget/page.tsx",
    "utf8",
  );
  const labels = page.match(/\{paidLinksLabel\}/g) ?? [];

  assert.equal(page.includes("Mention transparence"), false);
  assert.equal(page.includes("Liens affiliés Amazon"), false);
  assert.equal(labels.length, 3);
  assert.match(page, /<AmazonPartnerNote \/>/);
  assert.match(page, /~580 à 760 €/);
  assert.match(page, /~1 380 à 1 680 €/);
  assert.match(page, /~2 600 à 3 150 €/);
  assert.match(page, /amazon\.fr\/dp\/B0BFQD5RMJ\?tag=gwen02a-21/);
  assert.match(page, /amazon\.fr\/dp\/B0D5GQX52F\?tag=gwen02a-21/);
  assert.match(page, /amazon\.fr\/dp\/B086Q8YNJZ\?tag=gwen02a-21/);
  assert.match(page, /amazon\.fr\/dp\/B0FDL31LVR\?tag=gwen02a-21/);
});

test("les mentions légales gardent leur texte d’affiliation", () => {
  const legal = readFileSync("src/app/mentions-legales/page.tsx", "utf8");
  assert.match(
    legal,
    /En tant que Partenaire Amazon, ecovanlife\.fr réalise un bénéfice sur/,
  );
});
