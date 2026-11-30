import assert from "node:assert/strict";
import { test } from "node:test";
import config from "../next.config";
import { navigation } from "@/content/site";

const shop = "https://boutique.ecovanlife.fr/";

test("les anciennes URL de la boutique redirigent chacune vers leur page WordPress", async () => {
  const redirects = await config.redirects?.();

  assert.deepEqual(
    redirects?.filter(({ source }) => source === "/boutique" || source.startsWith("/boutique/")),
    [
      { source: "/boutique", destination: shop, permanent: true },
      ...[
        "voyager-sobrement",
        "gerer-chaque-goutte",
        "produire-son-energie",
        "camp-de-base-nomade",
        "pack-autonomie-complete",
        "integrale-ecovanlife",
      ].map((slug) => ({
        source: `/boutique/${slug}`,
        destination: `${shop}product/${slug}/`,
        permanent: true,
      })),
    ],
  );
});

test("le menu pointe directement vers la boutique et conserve les destinations éditoriales", () => {
  assert.deepEqual(navigation.map(({ href }) => href), [
    "/", "/voyages", "/photos", "/guides", shop, "/a-propos",
  ]);
});
