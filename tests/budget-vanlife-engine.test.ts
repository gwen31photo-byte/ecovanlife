import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { createContext, runInContext } from "node:vm";
import config from "../next.config";

function loadEngine() {
  const context = createContext({
    console,
    Buffer,
    window: {} as Record<string, unknown>,
  });
  context.window = context;
  runInContext(readFileSync("public/guides/budget-vanlife/vlc-data.js", "utf8"), context);
  runInContext(readFileSync("public/guides/budget-vanlife/vlc-engine.js", "utf8"), context);
  return context as typeof context & {
    VLC: {
      defaultState: () => Record<string, unknown>;
      compute: (
        state: Record<string, unknown>,
        data: unknown,
      ) => { lines: Array<{ id: string; link?: string }>; tot: { cash: number; real: number } };
      encode: (state: Record<string, unknown>) => string;
      decode: (value: string) => Record<string, unknown> | null;
    };
    VLC_D: unknown;
    VLC_CFG: { base: string; sw: string };
  };
}

test("le moteur Budget Vanlife calcule un total et relie les simulateurs EcoVanLife", () => {
  const ctx = loadEngine();
  const state = ctx.VLC.defaultState();
  const result = ctx.VLC.compute(state, ctx.VLC_D);
  assert.ok(result.lines.length > 5);
  assert.ok(result.tot.real > 0);
  assert.equal(result.lines.find((line) => line.id === "fuel")?.link, "/guides/simulateurs/carburant");
  const encoded = ctx.VLC.encode(state);
  assert.deepEqual(ctx.VLC.decode(encoded)?.veh, state.veh);
  assert.equal(ctx.VLC_CFG.base, "/guides/budget-vanlife");
  assert.equal(ctx.VLC_CFG.sw, "/guides/budget-vanlife-sw.js");
});

test("les fichiers Budget Vanlife ne mentionnent plus Economade ni Avant la Nuit", () => {
  const files = [
    "public/guides/budget-vanlife/vlc-data.js",
    "public/guides/budget-vanlife/vlc-engine.js",
    "public/guides/budget-vanlife/vlc-ui.js",
    "src/components/budget-vanlife/markup.ts",
    "src/app/guides/budget-vanlife/page.tsx",
    "src/app/guides/budget-vanlife/manifest.webmanifest/route.ts",
  ];
  for (const file of files) {
    const text = readFileSync(file, "utf8");
    assert.equal(/economade/i.test(text), false, file);
    assert.equal(/avant la nuit/i.test(text), false, file);
    assert.equal(/avant-la-nuit/i.test(text), false, file);
  }
});

test("la carte d’affichage explique les deux bascules sans changer les libellés", () => {
  const markup = readFileSync("src/components/budget-vanlife/markup.ts", "utf8");
  assert.match(markup, /Véhicule à part/);
  assert.match(markup, /Véhicule réparti sur les nuits/);
  assert.match(markup, /Ce qui sort du compte/);
  assert.match(markup, /Coût réel/);
  assert.match(markup, /id=\\"viewnote\\"/);
  assert.match(markup, /id=\\"modenote\\"/);
  assert.match(markup, /nuits de voyage/);
  assert.match(markup, /assurance, entretien/);
  assert.match(markup, /ajoute la décote/);
});

test("l’URL /guides/simulateurs redirige vers l’annuaire des outils", async () => {
  const redirects = await config.redirects?.();
  assert.deepEqual(redirects?.find(({ source }) => source === "/guides/simulateurs"), {
    source: "/guides/simulateurs",
    destination: "/guides",
    permanent: true,
  });
});
