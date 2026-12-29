import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import {
  AMAZON_CLICK_EVENT,
  amazonClickPayload,
  amazonProductId,
  trackAmazonClick,
} from "../src/lib/amazon-click";

test("l’identifiant produit préfère data-product, puis l’ASIN, puis la recherche", () => {
  assert.equal(
    amazonProductId(
      "https://www.amazon.fr/dp/B09KNQL782?tag=gwen02a-21",
      "rechaud-camp-bistro-3",
    ),
    "rechaud-camp-bistro-3",
  );
  assert.equal(
    amazonProductId("https://www.amazon.fr/dp/B0D5GQX52F?tag=gwen02a-21"),
    "B0D5GQX52F",
  );
  assert.equal(
    amazonProductId(
      "https://www.amazon.fr/s?k=batterie+LiFePO4+12V+100Ah&tag=gwen02a-21",
    ),
    "search:batterie-lifepo4-12v-100ah",
  );
  assert.equal(amazonProductId("https://ecovanlife.fr/equipement"), null);
});

test("le suivi n’envoie que la page et le produit, sans paramètres de requête", () => {
  const payload = amazonClickPayload(
    "/guides/budget-vanlife",
    "https://www.amazon.fr/dp/B00CFNKX6G?tag=gwen02a-21&ref_=something",
    "bidon-tayg-10l",
  );
  assert.deepEqual(payload, {
    page: "/guides/budget-vanlife",
    product: "bidon-tayg-10l",
  });
  assert.equal(
    amazonClickPayload(
      "/guides/budget-vanlife?foo=1#b=secret",
      "https://www.amazon.fr/dp/B0CZ9LH53B?tag=gwen02a-21",
    )?.page,
    "/guides/budget-vanlife",
  );
});

test("le suivi reste silencieux si Umami est absent ou en erreur", () => {
  const payload = { page: "/equipement", product: "B0BFQD5RMJ" };
  assert.doesNotThrow(() => trackAmazonClick(payload, undefined));
  assert.doesNotThrow(() =>
    trackAmazonClick(payload, {
      track() {
        throw new Error("blocked");
      },
    }),
  );

  const calls: Array<{ event: string; data?: Record<string, string> }> = [];
  trackAmazonClick(payload, {
    track(event, data) {
      calls.push({ event, data });
    },
  });
  assert.deepEqual(calls, [{ event: AMAZON_CLICK_EVENT, data: payload }]);
});

test("aucun suivi de clic Amazon n’existait avant, hors chargement Umami", () => {
  const layout = readFileSync("src/app/layout.tsx", "utf8");
  const analytics = readFileSync("src/content/analytics.ts", "utf8");
  assert.match(layout, /AmazonClickTracker/);
  assert.match(layout, /umamiScriptSrc/);
  assert.equal(analytics.includes("amazon-click"), false);
});
