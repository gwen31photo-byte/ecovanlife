import assert from "node:assert/strict";
import { test } from "node:test";
import {
  cyprusPanelLinks, mobileRegions, opensPlacePanel,
} from "../src/app/voyages/chypre-un-voyage-inattendu/itinerary-data";

test("Chypre : les étapes à un seul lien sont directes, les autres ouvrent une liste", () => {
  for (const region of mobileRegions) {
    assert.ok(region.links.length > 0, region.name);
    assert.equal(opensPlacePanel(region.links.length), region.links.length > 1, region.name);
  }
  assert.equal(opensPlacePanel(0), true);
});

test("Chypre : Protaras et Lefkara ouvrent le bon passage, les autres liens sont conservés", () => {
  for (const [placeKey, anchor] of [["protaras", "protaras-title"], ["lefkara", "lefkara-title"]]) {
    const links = cyprusPanelLinks.filter((link) => link.placeKey === placeKey);
    assert.equal(links.length, 1);
    assert.equal(links[0].anchor, anchor);
    assert.equal(opensPlacePanel(links.length), false);
  }
  for (const [placeKey, count] of [["carina-hotel", 8], ["famagouste-varosha", 2]] as const) {
    const links = cyprusPanelLinks.filter((link) => link.placeKey === placeKey);
    assert.equal(links.length, count);
    assert.equal(opensPlacePanel(links.length), true);
  }
});
