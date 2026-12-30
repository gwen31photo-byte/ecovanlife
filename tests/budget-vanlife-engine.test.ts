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
      ) => {
        x: { fuelPrice: number; fuelPriceDefault: boolean; km: number };
        lines: Array<{ id: string; link?: string; real: number; f?: string; fd?: string }>;
        tot: { cash: number; real: number };
      };
      encode: (state: Record<string, unknown>) => string;
      decode: (value: string) => Record<string, unknown> | null;
      resolve: (
        state: Record<string, unknown>,
        data: unknown,
      ) => { fuelPrice: number; fuelPriceDefault: boolean };
    };
    VLC_D: {
      params: { fuelDiesel: { v: number }; fuelE10: { v: number } };
    };
    VLC_CFG: { base: string; sw: string; fuel: { diesel: number; e10: number } };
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

function fuelLine(result: {
  lines: Array<{ id: string; real: number; f?: string; fd?: string }>;
}) {
  return result.lines.find((line) => line.id === "fuel");
}

test("le prix du carburant par défaut reste 2,12 €/L et un prix saisi change le poste", () => {
  const ctx = loadEngine();
  const diesel = ctx.VLC_CFG.fuel.diesel;
  assert.equal(diesel, 2.12);
  assert.equal(ctx.VLC_D.params.fuelDiesel.v, 2.12);

  const base = ctx.VLC.defaultState();
  assert.equal(base.fuelPrice, null);
  const def = ctx.VLC.compute(base, ctx.VLC_D);
  assert.equal(def.x.fuelPrice, 2.12);
  assert.equal(def.x.fuelPriceDefault, true);
  assert.match(fuelLine(def)?.f ?? "", /2,12 €\/L/);
  assert.equal((fuelLine(def)?.f ?? "").includes("prix saisi"), false);

  const custom = ctx.VLC.compute({ ...base, fuelPrice: 1.8 }, ctx.VLC_D);
  assert.equal(custom.x.fuelPrice, 1.8);
  assert.equal(custom.x.fuelPriceDefault, false);
  assert.ok((fuelLine(custom)?.real ?? 0) < (fuelLine(def)?.real ?? 0));
  assert.ok(custom.tot.real < def.tot.real);
  assert.match(fuelLine(custom)?.f ?? "", /1,8 €\/L \(prix saisi\)/);
  assert.match(fuelLine(custom)?.fd ?? "", /1,8/);

  const e10 = ctx.VLC.compute({ ...base, fuel: "e10" }, ctx.VLC_D);
  assert.equal(e10.x.fuelPrice, ctx.VLC_CFG.fuel.e10);

  const clamped = ctx.VLC.resolve({ ...base, fuelPrice: 9 }, ctx.VLC_D);
  assert.equal(clamped.fuelPrice, 4);
  const low = ctx.VLC.resolve({ ...base, fuelPrice: 0.4 }, ctx.VLC_D);
  assert.equal(low.fuelPrice, 1);
});

test("un lien partagé conserve le prix saisi et un ancien lien garde 2,12 €/L", () => {
  const ctx = loadEngine();
  const custom = { ...ctx.VLC.defaultState(), fuelPrice: 1.8 };
  const encoded = ctx.VLC.encode(custom);
  const decoded = ctx.VLC.decode(encoded);
  assert.equal(decoded?.fuelPrice, 1.8);
  assert.equal(ctx.VLC.compute(decoded ?? {}, ctx.VLC_D).x.fuelPrice, 1.8);

  const legacy = Buffer.from(JSON.stringify({ veh: "fourgon", fuel: "diesel" }), "utf8")
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
  const old = ctx.VLC.decode(legacy);
  assert.equal(old?.fuelPrice, null);
  assert.equal(ctx.VLC.compute(old ?? {}, ctx.VLC_D).x.fuelPrice, 2.12);

  const ui = readFileSync("public/guides/budget-vanlife/vlc-ui.js", "utf8");
  assert.match(ui, /Prix du carburant \(€\/L\)/);
  assert.match(ui, /\['fuelPrice'/);
  assert.match(ui, /entre 1 et 4/);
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
