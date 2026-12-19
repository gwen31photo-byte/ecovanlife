import assert from "node:assert/strict";
import { test } from "node:test";
import {
  computeDay,
  dayMonths,
  dayRegionGroups,
  dayRegions,
  findDayRegion,
  formatDayMonthLabel,
} from "@/app/guides/calculators";

test("le simulateur Nuit couvre la France et les 5 pays nordiques sur 12 mois", () => {
  assert.deepEqual(
    dayRegionGroups.map((group) => group.label),
    ["France", "Pays nordiques"],
  );

  const ids = dayRegions.map((region) => region.id);
  for (const expected of [
    "france",
    "danemark",
    "norvege-sud",
    "norvege-nord",
    "suede-sud",
    "suede-nord",
    "finlande-sud",
    "finlande-nord",
    "islande",
  ]) {
    assert.ok(ids.includes(expected as (typeof ids)[number]), `Zone manquante: ${expected}`);
  }

  for (const region of dayRegions) {
    assert.equal(region.sunsets.length, 12, `${region.id} doit contenir 12 mois`);
    for (const sunset of region.sunsets) {
      assert.match(
        sunset,
        /^(midnight-sun|polar-night|[0-2]\d:[0-5]\d)$/,
        `Valeur de coucher invalide pour ${region.id}: ${sunset}`,
      );
    }
  }
});

test("France métropolitaine reste la zone par défaut avec les mêmes horaires", () => {
  const france = findDayRegion("france");
  assert.equal(france.id, "france");
  assert.equal(findDayRegion("inconnu").id, "france");
  assert.equal(dayMonths.length, 12);
  assert.equal(dayMonths[11].sunset, "16:55");
  assert.equal(dayMonths[11].label, "Décembre · ~16:55");
});

test("computeDay gère les horaires nordiques standards, le soleil de minuit et la nuit polaire", () => {
  // Norvège Nord en janvier : coucher ~12:50
  const lofotenJan = findDayRegion("norvege-nord").sunsets[0];
  assert.equal(lofotenJan, "12:50");
  const janResult = computeDay(lofotenJan, "09:00", 3.5, 45);
  assert.equal(janResult.arrival, "12:30");
  assert.equal(janResult.latest, "12:05");
  assert.equal(janResult.late, true);

  // Norvège Nord en juin : soleil de minuit
  const lofotenJune = findDayRegion("norvege-nord").sunsets[5];
  assert.equal(lofotenJune, "midnight-sun");
  assert.equal(formatDayMonthLabel(5, lofotenJune), "Juin · Soleil de minuit");
  const juneResult = computeDay(lofotenJune, "22:00", 1.5, 45);
  assert.equal(juneResult.arrival, "23:30");
  assert.equal(juneResult.latest, "Soleil de minuit");
  assert.equal(juneResult.late, false);

  // Suède Nord en décembre : nuit polaire
  const kirunaDec = findDayRegion("suede-nord").sunsets[11];
  assert.equal(kirunaDec, "polar-night");
  assert.equal(formatDayMonthLabel(11, kirunaDec), "Décembre · Nuit polaire");
  const decResult = computeDay(kirunaDec, "10:00", 2, 45);
  assert.equal(decResult.latest, "Nuit polaire");
  assert.equal(decResult.late, true);

  // Islande en juin : coucher ~23:55, départ 18:00 + 4h = 22:00 à l'heure
  const icelandJune = findDayRegion("islande").sunsets[5];
  const icelandResult = computeDay(icelandJune, "18:00", 4, 45);
  assert.equal(icelandResult.arrival, "22:00");
  assert.equal(icelandResult.latest, "23:10");
  assert.equal(icelandResult.late, false);
});

test("computeDay détecte correctement une arrivée après minuit (+1 j)", () => {
  const result = computeDay("22:55", "20:00", 5, 45);
  assert.equal(result.arrival, "01:00 (+1 j)");
  assert.equal(result.late, true);
});
