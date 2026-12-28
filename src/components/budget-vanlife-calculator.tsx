"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

type VehicleKey = "van-compact" | "fourgon" | "camping-car" | "location";
type SleepKey = "un-sur-trois" | "gratuit-aires" | "camping-basse" | "camping-haute";
type FoodKey = "sobre" | "equilibre" | "confort";
type HighwayShare = 0 | 0.5 | 1;

interface VehiclePreset {
  label: string;
  short: string;
  litersPer100: number;
  dailyInsurance: number;
  isRental?: boolean;
}

const VEHICLES: Record<VehicleKey, VehiclePreset> = {
  "van-compact": {
    label: "Van compact payé (type VW T4/T5)",
    short: "Van compact",
    litersPer100: 7.5,
    dailyInsurance: 1.5,
  },
  fourgon: {
    label: "Fourgon aménagé H2L2",
    short: "Fourgon H2L2",
    litersPer100: 9.5,
    dailyInsurance: 2.1,
  },
  "camping-car": {
    label: "Camping-car / profilé",
    short: "Camping-car",
    litersPer100: 11,
    dailyInsurance: 2.6,
  },
  location: {
    label: "Van loué (tarif journalier)",
    short: "Location",
    litersPer100: 8.5,
    dailyInsurance: 0,
    isRental: true,
  },
};

const SLEEP_PRESETS: Record<SleepKey, { label: string; perNight: number; note: string }> = {
  "un-sur-trois": {
    label: "1 camping simple / 3 nuits (recommandé)",
    perNight: 7.2, // ~21,58 € / 3 nuits (repère camping basse saison nov. 2026)
    note: "2 nuits stationnement gratuit autorisé + 1 camping simple (~21,58 €) pour eau, vidange et douches.",
  },
  "gratuit-aires": {
    label: "Gratuit autorisé + aires de services",
    perNight: 3.4, // ~13,62 € / 4 nuits (repère aire nov. 2026)
    note: "Stationnement gratuit autorisé et 1 aire de services (~13,62 €) tous les 4 jours.",
  },
  "camping-basse": {
    label: "Campings basse saison",
    perNight: 21.58,
    note: "Repère moyen camping basse saison (paramètre 19 nov. 2026).",
  },
  "camping-haute": {
    label: "Campings haute saison",
    perNight: 38,
    note: "Repère moyen camping haute saison (paramètre 19 nov. 2026).",
  },
};

const FOOD_PRESETS: Record<FoodKey, { label: string; perPersonPerDay: number; note: string }> = {
  sobre: {
    label: "Cuisine au van sobre (~5 €/j/pers.)",
    perPersonPerDay: 5,
    note: "Courses locales, repas simples au réchaud (~10 €/jour à deux).",
  },
  equilibre: {
    label: "Cuisine au van + 1 à 2 sorties (~12 €/j/pers.)",
    perPersonPerDay: 12,
    note: "Majorité des repas au van avec quelques cafés ou restaurants.",
  },
  confort: {
    label: "Restaurants réguliers (~24 €/j/pers.)",
    perPersonPerDay: 24,
    note: "Au moins un repas pris à l'extérieur chaque jour.",
  },
};

const HIGHWAY_EXTRA_FUEL_EUR_PER_L = 0.073; // +7,3 c€/L sur autoroute (repère 2026)
const HIGHWAY_TOLL_EUR_PER_KM = 0.12; // ~0,12 €/km péage classe 1 (repère 2026)
const WEAR_EUR_PER_KM = 0.04; // ~0,04 €/km provision kilométrique (repère 2026)
const DEFAULT_FUEL_PRICE = 2.12; // Paramètre calculateur du 19 nov. 2026

function formatEur(value: number): string {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: value >= 100 ? 0 : 1,
  }).format(value);
}

export function BudgetVanlifeCalculator() {
  const [vehicle, setVehicle] = useState<VehicleKey>("van-compact");
  const [travelers, setTravelers] = useState<number>(2);
  const [days, setDays] = useState<number>(7);
  const [kmPerDay, setKmPerDay] = useState<number>(100);
  const [highwayShare, setHighwayShare] = useState<HighwayShare>(0);
  const [sleep, setSleep] = useState<SleepKey>("un-sur-trois");
  const [food, setFood] = useState<FoodKey>("sobre");

  // Paramètres avancés modifiables
  const [fuelPrice, setFuelPrice] = useState<number>(DEFAULT_FUEL_PRICE);
  const [litersPer100, setLitersPer100] = useState<number>(VEHICLES["van-compact"].litersPer100);
  const [dailyInsurance, setDailyInsurance] = useState<number>(VEHICLES["van-compact"].dailyInsurance);
  const [rentalPerDay, setRentalPerDay] = useState<number>(95);
  const [includeWear, setIncludeWear] = useState<boolean>(false);
  const [copyStatus, setCopyStatus] = useState<string>("");

  // Restaure un lien partagé si présent dans l'URL (100 % local, rien n'est envoyé)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const frame = window.requestAnimationFrame(() => {
      const params = new URLSearchParams(window.location.search);
      const v = params.get("v") as VehicleKey | null;
      if (v && v in VEHICLES) {
        setVehicle(v);
        setLitersPer100(VEHICLES[v].litersPer100);
        setDailyInsurance(VEHICLES[v].dailyInsurance);
      }
      const p = Number(params.get("p"));
      if (p >= 1 && p <= 5) setTravelers(Math.round(p));
      const d = Number(params.get("d"));
      if (d >= 1 && d <= 365) setDays(Math.round(d));
      const km = Number(params.get("km"));
      if (km >= 20 && km <= 400) setKmPerDay(Math.round(km));
      const hw = Number(params.get("hw"));
      if (hw === 0 || hw === 0.5 || hw === 1) setHighwayShare(hw);
      const s = params.get("s") as SleepKey | null;
      if (s && s in SLEEP_PRESETS) setSleep(s);
      const f = params.get("f") as FoodKey | null;
      if (f && f in FOOD_PRESETS) setFood(f);
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  function selectVehicle(next: VehicleKey) {
    setVehicle(next);
    setLitersPer100(VEHICLES[next].litersPer100);
    setDailyInsurance(VEHICLES[next].dailyInsurance);
  }

  function loadVwT4Profile() {
    setVehicle("van-compact");
    setTravelers(2);
    setDays(7);
    setKmPerDay(100);
    setHighwayShare(0);
    setSleep("un-sur-trois");
    setFood("sobre");
    setFuelPrice(DEFAULT_FUEL_PRICE);
    setLitersPer100(7.5);
    setDailyInsurance(1.5);
    setIncludeWear(false);
    setCopyStatus("");
  }

  const breakdown = useMemo(() => {
    const effectiveFuelPrice = fuelPrice + highwayShare * HIGHWAY_EXTRA_FUEL_EUR_PER_L;
    const fuelPerDay = (kmPerDay / 100) * litersPer100 * effectiveFuelPrice;
    const tollsPerDay = kmPerDay * highwayShare * HIGHWAY_TOLL_EUR_PER_KM;
    const sleepPerDay = SLEEP_PRESETS[sleep].perNight;
    const foodPerDay = FOOD_PRESETS[food].perPersonPerDay * travelers;
    const insurancePerDay = VEHICLES[vehicle].isRental ? 0 : dailyInsurance;
    const rentalDaily = VEHICLES[vehicle].isRental ? rentalPerDay : 0;
    const wearPerDay = includeWear && !VEHICLES[vehicle].isRental ? kmPerDay * WEAR_EUR_PER_KM : 0;

    const totalPerDay =
      fuelPerDay + tollsPerDay + sleepPerDay + foodPerDay + insurancePerDay + rentalDaily + wearPerDay;

    const items = [
      { label: "Carburant", perDay: fuelPerDay },
      ...(tollsPerDay > 0 ? [{ label: "Péages autoroute", perDay: tollsPerDay }] : []),
      { label: "Nuits & services", perDay: sleepPerDay },
      { label: `Alimentation (${travelers} pers.)`, perDay: foodPerDay },
      ...(insurancePerDay > 0 ? [{ label: "Assurance lissée", perDay: insurancePerDay }] : []),
      ...(rentalDaily > 0 ? [{ label: "Location du van", perDay: rentalDaily }] : []),
      ...(wearPerDay > 0 ? [{ label: "Provision usure (0,04 €/km)", perDay: wearPerDay }] : []),
    ];

    return {
      totalPerDay,
      perPersonPerDay: totalPerDay / Math.max(1, travelers),
      perWeek: totalPerDay * 7,
      perTrip: totalPerDay * days,
      items,
    };
  }, [
    vehicle,
    travelers,
    days,
    kmPerDay,
    highwayShare,
    sleep,
    food,
    fuelPrice,
    litersPer100,
    dailyInsurance,
    rentalPerDay,
    includeWear,
  ]);

  async function handleCopyShareLink() {
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    url.searchParams.set("v", vehicle);
    url.searchParams.set("p", String(travelers));
    url.searchParams.set("d", String(days));
    url.searchParams.set("km", String(kmPerDay));
    url.searchParams.set("hw", String(highwayShare));
    url.searchParams.set("s", sleep);
    url.searchParams.set("f", food);
    try {
      await navigator.clipboard.writeText(url.toString());
      setCopyStatus("Lien copié : vos 5 réponses s'ouvriront telles quelles.");
    } catch {
      setCopyStatus("Copiez l'URL de la barre d'adresse pour garder vos paramètres.");
    }
  }

  return (
    <section className="tool-card" id="calculateur-budget" aria-labelledby="calc-budget-title">
      <p className="eyebrow">CALCULATEUR INTERACTIF · 5 QUESTIONS · 100 % LOCAL</p>
      <h2 id="calc-budget-title">Estimez votre vrai budget vanlife</h2>
      <p>
        Un ordre de grandeur concret en cinq questions, sans compte ni envoi de données. Les repères par
        défaut s&apos;appuient sur les relevés 2026 (gazole 2,12 €/L au 19 nov. 2026, camping basse saison
        21,58 €, aire de services 13,62 €).
      </p>

      {/* Question 1 */}
      <p className="tool-sub">1. Quel véhicule utilisez-vous ?</p>
      <div className="tool-chips" role="group" aria-label="Type de véhicule">
        {(Object.keys(VEHICLES) as VehicleKey[]).map((key) => (
          <button
            key={key}
            type="button"
            className={vehicle === key ? "is-on" : undefined}
            aria-pressed={vehicle === key}
            onClick={() => selectVehicle(key)}
          >
            {VEHICLES[key].short}
          </button>
        ))}
      </div>

      {/* Question 2 */}
      <p className="tool-sub">2. Combien de voyageurs et combien de jours ?</p>
      <div className="tool-fields">
        <label className="tool-field">
          <span>Voyageurs : {travelers}</span>
          <input
            type="range"
            min={1}
            max={5}
            step={1}
            value={travelers}
            onChange={(e) => setTravelers(Number(e.target.value))}
          />
        </label>
        <label className="tool-field">
          <span>Durée du voyage (jours)</span>
          <input
            type="number"
            min={1}
            max={365}
            value={days}
            onChange={(e) => setDays(Math.max(1, Math.min(365, Number(e.target.value) || 1)))}
          />
        </label>
      </div>
      <div className="tool-chips" role="group" aria-label="Durées rapides">
        {[
          { label: "Week-end (3 j)", val: 3 },
          { label: "1 semaine (7 j)", val: 7 },
          { label: "2 semaines (14 j)", val: 14 },
          { label: "1 mois (30 j)", val: 30 },
        ].map((preset) => (
          <button
            key={preset.val}
            type="button"
            className={days === preset.val ? "is-on" : undefined}
            aria-pressed={days === preset.val}
            onClick={() => setDays(preset.val)}
          >
            {preset.label}
          </button>
        ))}
      </div>

      {/* Question 3 */}
      <p className="tool-sub">3. Votre rythme de route (km / jour) et autoroute</p>
      <div className="tool-fields">
        <label className="tool-field">
          <span>Distance moyenne : {kmPerDay} km / jour</span>
          <input
            type="range"
            min={20}
            max={400}
            step={10}
            value={kmPerDay}
            onChange={(e) => setKmPerDay(Number(e.target.value))}
          />
        </label>
        <div className="tool-field">
          <span>Part d&apos;autoroute</span>
          <div className="tool-chips" style={{ marginBottom: 0 }}>
            {[
              { label: "0 % (hors autoroute)", val: 0 as HighwayShare },
              { label: "50 % mixte", val: 0.5 as HighwayShare },
              { label: "100 % autoroute", val: 1 as HighwayShare },
            ].map((opt) => (
              <button
                key={opt.val}
                type="button"
                className={highwayShare === opt.val ? "is-on" : undefined}
                aria-pressed={highwayShare === opt.val}
                onClick={() => setHighwayShare(opt.val)}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Question 4 */}
      <p className="tool-sub">4. Où dormez-vous le plus souvent ?</p>
      <div className="tool-chips" role="group" aria-label="Mode de nuitée">
        {(Object.keys(SLEEP_PRESETS) as SleepKey[]).map((key) => (
          <button
            key={key}
            type="button"
            className={sleep === key ? "is-on" : undefined}
            aria-pressed={sleep === key}
            onClick={() => setSleep(key)}
          >
            {SLEEP_PRESETS[key].label}
          </button>
        ))}
      </div>
      <p className="tool-aside" style={{ marginBottom: 14 }}>
        {SLEEP_PRESETS[sleep].note}
      </p>

      {/* Question 5 */}
      <p className="tool-sub">5. Votre rythme de repas</p>
      <div className="tool-chips" role="group" aria-label="Style d'alimentation">
        {(Object.keys(FOOD_PRESETS) as FoodKey[]).map((key) => (
          <button
            key={key}
            type="button"
            className={food === key ? "is-on" : undefined}
            aria-pressed={food === key}
            onClick={() => setFood(key)}
          >
            {FOOD_PRESETS[key].label}
          </button>
        ))}
      </div>

      {/* Paramètres avancés */}
      <details className="tool-extra">
        <summary>Affiner mes chiffres (gazole, conso, assurance, usure)</summary>
        <div className="tool-fields">
          <label className="tool-field">
            <span>Prix du carburant (€/L)</span>
            <input
              type="number"
              step={0.01}
              min={1}
              max={4}
              value={fuelPrice}
              onChange={(e) => setFuelPrice(Math.max(1, Number(e.target.value) || DEFAULT_FUEL_PRICE))}
            />
          </label>
          <label className="tool-field">
            <span>Consommation (L / 100 km)</span>
            <input
              type="number"
              step={0.5}
              min={4}
              max={20}
              value={litersPer100}
              onChange={(e) => setLitersPer100(Math.max(4, Number(e.target.value) || 7.5))}
            />
          </label>
          {VEHICLES[vehicle].isRental ? (
            <label className="tool-field">
              <span>Tarif de location (€ / jour)</span>
              <input
                type="number"
                step={5}
                min={30}
                max={300}
                value={rentalPerDay}
                onChange={(e) => setRentalPerDay(Math.max(0, Number(e.target.value) || 0))}
              />
            </label>
          ) : (
            <label className="tool-field">
              <span>Assurance lissée (€ / jour)</span>
              <input
                type="number"
                step={0.1}
                min={0}
                max={15}
                value={dailyInsurance}
                onChange={(e) => setDailyInsurance(Math.max(0, Number(e.target.value) || 0))}
              />
            </label>
          )}
          {!VEHICLES[vehicle].isRental && (
            <label className="tool-field" style={{ justifyContent: "center" }}>
              <span>
                <input
                  type="checkbox"
                  checked={includeWear}
                  onChange={(e) => setIncludeWear(e.target.checked)}
                  style={{ width: "auto", marginRight: 8 }}
                />
                Ajouter la provision kilométrique d&apos;usure (0,04 €/km)
              </span>
            </label>
          )}
        </div>
      </details>

      {/* Résultats */}
      <dl className="tool-results" aria-live="polite">
        <div>
          <dt>Budget estimé / jour</dt>
          <dd>{formatEur(breakdown.totalPerDay)}</dd>
          <small style={{ color: "var(--muted)", fontSize: 12 }}>
            soit {formatEur(breakdown.perPersonPerDay)} / pers.
          </small>
        </div>
        <div>
          <dt>Pour 1 semaine (7 j)</dt>
          <dd>{formatEur(breakdown.perWeek)}</dd>
          <small style={{ color: "var(--muted)", fontSize: 12 }}>ordre de grandeur</small>
        </div>
        <div>
          <dt>Pour votre voyage ({days} j)</dt>
          <dd>{formatEur(breakdown.perTrip)}</dd>
          <small style={{ color: "var(--muted)", fontSize: 12 }}>
            {kmPerDay * days} km estimés
          </small>
        </div>
      </dl>

      {/* Répartition poste par poste */}
      <div style={{ background: "white", padding: "14px 16px", marginBottom: 14 }}>
        <p className="tool-sub" style={{ marginTop: 0 }}>
          Où part l&apos;argent (par jour)
        </p>
        {breakdown.items.map((item) => {
          const pct = breakdown.totalPerDay > 0 ? Math.round((item.perDay / breakdown.totalPerDay) * 100) : 0;
          return (
            <div key={item.label} style={{ marginBottom: 8 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13 }}>
                <span>{item.label}</span>
                <strong>
                  {formatEur(item.perDay)} ({pct} %)
                </strong>
              </div>
              <div style={{ height: 6, background: "#eeece5", marginTop: 4 }}>
                <div
                  style={{
                    height: "100%",
                    width: `${Math.min(100, pct)}%`,
                    background: "var(--ink)",
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Encart retour réel VW T4 */}
      <div
        style={{
          background: "#e3e7dd",
          borderLeft: "3px solid var(--ink)",
          padding: "14px 16px",
          marginBottom: 16,
        }}
      >
        <p className="tool-sub" style={{ marginTop: 0 }}>
          Repère réel vécu en VW T4 compact à deux : moins de 40 €/jour
        </p>
        <p className="tool-note" style={{ marginBottom: 8 }}>
          Sur un van compact déjà payé (sans crédit ni location), en roulant hors autoroute :{" "}
          <strong>15 à 20 €/j</strong> de carburant, <strong>~10 €/j</strong> d&apos;alimentation à deux,{" "}
          <strong>~1,50 €/j</strong> d&apos;assurance et un camping simple <strong>1 jour sur 3</strong>{" "}
          (stationnement gratuit autorisé les autres nuits). L&apos;entretien annuel du véhicule (
          <strong>600 à 1 000 €/an</strong>) est compté à part, hors budget de route quotidien.
        </p>
        <div className="tool-actions">
          <button type="button" onClick={loadVwT4Profile}>
            Charger le profil réel VW T4 (&lt; 40 €/j)
          </button>
          <button type="button" onClick={handleCopyShareLink}>
            Copier le lien de mon estimation
          </button>
        </div>
        {copyStatus && (
          <p className="tool-aside" style={{ marginTop: 8 }}>
            {copyStatus}
          </p>
        )}
      </div>

      {/* CTAs Newsletter + Maillage */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: "12px 20px", alignItems: "center" }}>
        <a className="free-guide-download" href="#newsletter">
          Recevoir nos guides &amp; checklists par e-mail (Brevo)
        </a>
      </div>

      <p className="tool-links" aria-label="Autres simulateurs gratuits">
        <Link href="/guides/simulateurs/carburant">Carburant</Link>
        <Link href="/guides/simulateurs/eau">Autonomie Eau</Link>
        <Link href="/guides/simulateurs/electricite">Électricité 12 V</Link>
        <Link href="/guides/simulateurs/solaire">Solaire</Link>
        <Link href="/guides/simulateurs/poids">Poids &amp; PTAC</Link>
        <Link href="/guides/simulateurs/chauffage">Chauffage</Link>
        <Link href="/guides/simulateurs/nuit">Arrivée avant la nuit</Link>
        <Link href="/equipement">Équipement sobre</Link>
      </p>

      <p className="tool-aside">
        Estimation indicative, pas un conseil financier. Vos réponses restent dans votre navigateur.
      </p>
    </section>
  );
}
