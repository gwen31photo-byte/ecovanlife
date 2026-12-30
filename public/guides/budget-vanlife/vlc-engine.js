/* EcoVanLife — moteur « Combien coûte vraiment votre vanlife ? »
 * Fonctions pures, sans DOM. Données : defaults.json (sources citées).
 * Utilisable dans le navigateur (window.VLC) et sous Node (module.exports). */
(function (root) {
  'use strict';
  var YEAR = 2026;

  function P(D, k) { return D.params[k].v; }
  function num(x, d) { x = parseFloat(x); return isFinite(x) ? x : d; }
  function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
  var FUEL_PRICE_MIN = 1, FUEL_PRICE_MAX = 4;
  function defaultFuelPrice(s, D) { return s.fuel === 'e10' ? P(D, 'fuelE10') : P(D, 'fuelDiesel'); }
  /** Prix saisi : vide ou invalide = défaut ; sinon borné à 1–4 €/L. */
  function ownFuelPrice(v) {
    if (v == null || v === '') return null;
    var n = parseFloat(v);
    return isFinite(n) ? clamp(n, FUEL_PRICE_MIN, FUEL_PRICE_MAX) : null;
  }

  function defaultState() {
    return {
      acq: 'paid',      // paid | cash | loan | rent
      veh: 'fourgon',   // van | fourgon | profile | capucine | integral
      rhy: 'm13',       // we | m13 | m46 | full
      pers: 2,
      days: null,       // jours sur la route / an (null = selon rythme)
      kmYear: null,     // km / an (null = selon rythme)
      age: 5,           // âge du véhicule (ans)
      keep: null,       // années de détention prévues (null = 5)
      value: null,      // valeur actuelle (null = prix neuf médian × décote)
      price: null,      // prix d’achat (achat comptant / crédit)
      loanAmt: null, loanRate: null, loanMonths: null,
      fuel: 'diesel',
      fuelPrice: null,  // €/L saisi (null = prix sourcé du carburant choisi)
      free: null, aire: null,          // parts de nuits (camping = reste)
      high: null, winter: null,        // part haute saison, part hiver
      storage: 'none', storeMonths: 0,
      food: true, foodDay: null, leisure: null,
      mobile: null, domic: null, mutuelle: null, ageP: 40,
      dog: 0, cat: 0,
      ferry: 0, ch: false, at: 0,      // at : 0 aucune, 10 = 10 jours, 1 = annuelle
      fines: 0, conv: 0, convYears: 10, battery: false,
      tollShare: null, insurance: null, l100: null,
      pace: null,          // pose | itin | long (null = selon la durée)
      style: 'eco',        // niveau de vie : eco | moy | conf (courses, loisirs, nuits payantes, km/jour, péages)
      foodLevel: null,     // eco | moy | conf (null = selon le niveau de vie)
      campPrice: null, maint: null,      // prix d’une nuit de camping ; entretien tout compris (€/an)
      loanMonthly: null, loanLeft: null,  // crédit en cours : mensualité saisie, mois restants
      rentPrice: null, rentUnit: 'day',   // location : prix saisi par jour ou par semaine
      incDepr: null, incLoan: true, incLeisure: null, incReserve: null, incReplace: false, incMutuelle: false,   // « Ce qui est compté »
      knFuel: null, knFood: null, knEvery: null, knPrice: null, knMisc: null, knIns: null, knMaint: null,   // « Je connais mes chiffres » : seules les cases remplies remplacent la ligne
      savings: 0, income: 0,
      homeCars: null,   // null = 1 si 1 pers., 2 si couple
      homeRent: null, homeCharges: null, homeElec: null, homeHeat: null, homeWater: null, homeBox: null, homeCar: null, homeUpkeep: null
    };
  }

  function rhythmOf(s, D) { return D.rhythms[s.rhy] || D.rhythms.m13; }
  function vehOf(s, D) { return D.vehicles[s.veh] || D.vehicles.fourgon; }

  function deprRate(age, D) {
    var c = P(D, 'deprCurve'), a = Math.max(0, Math.floor(age));
    return a < c.length ? c[a] : P(D, 'deprAfter10');
  }
  function valueAtAge(newPrice, age, D) {
    var v = newPrice, c = P(D, 'deprCurve');
    for (var i = 0; i < Math.floor(age); i++) v *= 1 - (i < c.length ? c[i] : P(D, 'deprAfter10'));
    return v;
  }
  function loan(amount, ratePct, months) {
    var n = Math.max(1, Math.round(months)), i = ratePct / 100 / 12;
    var m = i > 0 ? amount * i / (1 - Math.pow(1 + i, -n)) : amount / n;
    var bal = function (k) { k = Math.min(n, Math.max(0, k)); return i > 0 ? amount * Math.pow(1 + i, k) - m * (Math.pow(1 + i, k) - 1) / i : amount - m * k; };
    return { monthly: m, total: m * n, interest: m * n - amount, years: n / 12, months: n, balanceAt: bal };
  }
  function reserveMult(age, D) {
    var m = P(D, 'reserveAgeMult');
    return age < 5 ? m[0] : age < 10 ? m[1] : age < 20 ? m[2] : m[3];
  }
  function mutuelleFor(age, D) {
    var rows = D.mutuelleByAge.rows;
    for (var i = 0; i < rows.length; i++) if (age <= rows[i][0]) return rows[i][1];
    return rows[rows.length - 1][1];
  }

  /** Km/an : rythme choisi × jours, ou par défaut « itinérant » (≈ 100 km/j, sondage LMDCC) jusqu’à 63 jours,
   *  puis interpolation linéaire vers « posé » à l’année (1 600 km/mois, Vanzon) : les longs séjours roulent moins chaque jour. */
  function styleOf(st, D) { var S = P(D, 'styles'); return S[st] || S.moy; }
  function kmForDays(days, D, pace, style) {
    var K = P(D, 'paceKmDay'), a = P(D, 'kmAnchorDays');
    if (pace && K[pace]) return days * K[pace];
    K = styleOf(style || 'moy', D).km;
    if (days <= a) return days * K.itin;
    return a * K.itin + (Math.min(365, days) - a) * (K.pose * 365 - a * K.itin) / (365 - a);
  }
  function kmPerDayFor(days, D, pace, style) { return kmForDays(days, D, pace, style) / Math.max(1, days); }
  function ageTxt(a) { return a < 1 ? 'neuf' : Math.round(a) + (Math.round(a) > 1 ? ' ans' : ' an'); }
  /** Assurance par défaut selon l’âge (Giva 2026). */
  function insFor(v, age, D, o) {
    var r = insFor0(v, age, D, o), m = v.insMult || 1;
    if (m !== 1) { r.v = Math.round(r.v * m / 5) * 5; r.f += ' × ' + String(m).replace('.', ',') + ' (taille du véhicule, estimation)'; r.est = true; }
    return r;
  }
  function insFor0(v, age, D, o) {
    o = o || {};
    if (o.loan || age < 8) {
      if (o.full) return { v: Math.max(v.insurance, P(D, 'insFullTime')), f: 'Tous risques à l’année (repère Vanzon : 65 €/mois)', src: 'vanzon' };
      return { v: v.insurance, f: o.loan && age >= 8 ? 'Tous risques, souvent exigée par l’organisme de crédit (Giva)' : 'Tous risques, véhicule de 7 ans (' + v.label.toLowerCase() + ')' };
    }
    if (age > 15) return { v: Math.min(v.insurance, P(D, 'insTiers')), f: 'Au tiers, véhicule de plus de 15 ans (Giva : 200–300 €)' };
    if (age >= 8) return { v: Math.min(v.insurance, P(D, 'insTiersPlus')), f: 'Tiers + vol/incendie, véhicule de 8 à 15 ans (Giva : 280–420 €)' };
    return { v: v.insurance, f: 'Tous risques, véhicule de 7 ans (' + v.label.toLowerCase() + ')' };
  }
  /** Valeur d’un véhicule ancien : plafond au-delà de 20 ans (milieu « bon état » Danago) et fourchette 10–20 ans à vérifier. */
  function v10(vehKey, D) { var v = D.vehicles[vehKey] || D.vehicles.fourgon; return Math.round(valueAtAge(v.newPrice, 10, D) / 500) * 500; }
  function v20(vehKey, D) { var g = P(D, 'value20')[vehKey] || P(D, 'value20').fourgon; return Math.round((g[1] + g[2]) / 2); }
  /** Fourchette affichée : à vérifier entre 10 et 20 ans (bas « état moyen » Danago → V10), selon l’état au-delà. */
  function valueInfo(vehKey, age, D) {
    var g = P(D, 'value20')[vehKey] || P(D, 'value20').fourgon;
    if (age > 20) return { cap: v20(vehKey, D), lo: g[0], hi: g[2], src: 'danago', txt: 'Danago, véhicule de 20 ans, état moyen à bon' };
    if (age >= 10) return { cap: null, lo: g[0], hi: v10(vehKey, D), src: 'of_occasion', txt: 'bas : Danago, 20 ans en état moyen ; haut : courbe de décote à 10 ans, ≈ la moitié du neuf selon Ouest-France' };
    return null;
  }
  /** Valeur par défaut : courbe de décote jusqu’à 10 ans, interpolation linéaire V10 → V20 (Danago « bon état »), puis constante. */
  function defaultValue(vehKey, age, D) {
    var v = D.vehicles[vehKey] || D.vehicles.fourgon;
    if (age < 10) return Math.round(valueAtAge(v.newPrice, age, D));
    if (age >= 20) return v20(vehKey, D);
    var a = v10(vehKey, D), b = v20(vehKey, D);
    return Math.round(a + (age - 10) / 10 * (b - a));
  }

  /** Décote moyenne par an sur la durée de détention, et valeur de revente au bout de cette durée. */
  function avgDepr(value, age, keep, D, vehKey) {
    var k = D.vehicles[vehKey] ? vehKey : 'fourgon', n = Math.max(1, Math.round(keep));
    var ratio = value / Math.max(1, defaultValue(k, age, D)), resale = defaultValue(k, age + n, D) * ratio;
    return { perYear: (value - resale) / n, resale: resale, years: n };
  }

  /** Crédit : moins de 3 ans = taux neuf BdF ; ensuite occasion 7–8 % (Arkéa), 138 mois, âge + durée ≤ 25 ans. */
  function loanTerms(age, D) {
    if (age < 3) return { rate: P(D, 'loanRate'), months: P(D, 'loanMonths'), src: 'bdf_credit', used: false };
    var max = (P(D, 'loanMaxAgePlusYears') - age) * 12;
    return { rate: P(D, 'loanRateUsed'), months: Math.max(12, Math.min(P(D, 'loanMonthsUsed'), Math.floor(max / 12) * 12)), src: 'of_occasion', used: true, blocked: max < 12 };
  }

  /** Résout les valeurs effectives (état + défauts). */
  function resolve(s, D) {
    var r = rhythmOf(s, D), v = vehOf(s, D), full = s.rhy === 'full', st = styleOf(s.style || 'eco', D), stKey = P(D, 'styles')[s.style] ? s.style : 'eco';
    var days = clamp(num(s.days, r.days), 1, 365);
    var km = s.kmYear != null ? num(s.kmYear, 0) : kmForDays(days, D, s.pace, stKey);
    var FS = P(D, 'freeBySize'), AP = P(D, 'aireOfPaid'), sz = v.size || 'M', apS = typeof AP[stKey] === 'object' ? AP[stKey][sz] : AP[stKey];
    var free = s.free != null ? clamp(num(s.free, 0), 0, 1) : FS[stKey][sz];
    var aire = s.aire != null ? clamp(num(s.aire, 0), 0, 1 - free) : (1 - free) * apS;
    var age = Math.max(0, num(s.age, 5));
    var buy = s.acq === 'cash' || s.acq === 'loan';
    var fuelOwn = ownFuelPrice(s.fuelPrice);
    var value = s.value != null ? num(s.value, 0)
      : buy && s.price != null ? num(s.price, 0) : defaultValue(s.veh in D.vehicles ? s.veh : 'fourgon', age, D);
    if (buy && s.price != null) value = num(s.price, value);
    return {
      r: r, v: v, full: full, days: days, nights: days, km: Math.max(0, km),
      free: free, aire: aire, camp: Math.max(0, 1 - free - aire),
      high: s.high != null ? clamp(num(s.high, 0), 0, 1) : r.highShare,
      winter: s.winter != null ? clamp(num(s.winter, 0), 0, 1) : r.winterShare,
      age: age, value: value, pers: Math.max(1, Math.round(num(s.pers, 2))),
      fuelPrice: fuelOwn != null ? fuelOwn : defaultFuelPrice(s, D),
      fuelPriceDefault: fuelOwn == null,
      l100: s.l100 != null ? num(s.l100, v.l100) : v.l100,
      rent: s.acq === 'rent', buy: buy, kmDefault: s.kmYear == null, valueDefault: s.value == null && !(buy && s.price != null),
      needPrice: buy && s.price == null && age >= 10,
      keep: s.keep != null ? clamp(num(s.keep, 5), 1, 30) : P(D, 'keepYears'),
      style: stKey, st: st,
      foodLevel: s.foodLevel || st.food
    };
  }

  function line(id, label, group, cash, real, extra) {
    var o = { id: id, label: label, group: group, cash: cash, real: real };
    for (var k in extra) o[k] = extra[k];
    return o;
  }
  function fr(n, d) { return (Math.round(n * Math.pow(10, d || 0)) / Math.pow(10, d || 0)).toLocaleString('fr-FR'); }

  var KNK = ['knFuel', 'knFood', 'knEvery', 'knPrice', 'knMisc', 'knIns', 'knMaint'];
  function knVal(s, k) { var n = s[k]; return n != null && n !== '' && isFinite(+n) && +n >= 0 ? +n : null; }
  function knownOn(s) { return KNK.some(function (k) { return knVal(s, k) != null; }); }
  /** « Je connais mes chiffres » : seules les cases REMPLIES remplacent la ligne correspondante.
   *  Case vide = le scénario guidé. Nuits saisies : gaz / eau / douches sont recalculés sur ce mix. */
  function applyKnown(s, D, x, L, v) {
    var g = function (ids) { return L.filter(function (l) { return ids.indexOf(l.id) >= 0; }).reduce(function (a, l) { return a + l.real; }, 0); };
    var paid = x.aire + x.camp, nightsG = g(['nights']);
    var def = {
      fuel: g(['fuel']) / x.days, food: g(['food']) / x.days,
      every: paid > 0 ? Math.max(1, Math.round(1 / paid)) : 0, price: paid > 0 ? nightsG / (x.nights * paid) : 0,
      misc: g(['gas', 'services', 'hygiene']) / x.days,
      ins: g(['insurance']), maint: g(['service', 'tyres', 'ct', 'reserve'])
    };
    var on = knownOn(s), k = {}, typed = {};
    [['fuel', 'knFuel'], ['food', 'knFood'], ['every', 'knEvery'], ['price', 'knPrice'], ['misc', 'knMisc'], ['ins', 'knIns'], ['maint', 'knMaint']].forEach(function (p) { var n = knVal(s, p[1]); typed[p[0]] = n != null; k[p[0]] = n != null ? n : def[p[0]]; });
    if (k.every > 0) k.every = Math.max(1, k.every);
    var out = { on: on, def: def, k: k, typed: typed, days: x.days };
    var nightDay = k.every > 0 ? k.price / k.every : 0;
    out.nightPerDay = nightDay;
    if (!on) { out.lines = L; return out; }
    var e2 = function (n) { return (Math.round(n * 100) / 100).toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '\u00a0€'; }, sv = function (t) { return t ? ' (votre chiffre)' : ' (chiffre du scénario)'; };
    var R = [], days = x.days;
    var mk = function (id, label, group, val, extra) { var o = line(id, label, group, val, val, extra); o.kn = true; return o; };
    L.forEach(function (l) {
      if (l.id === 'fuel' && typed.fuel) {
        var fv = k.fuel * days;
        out.liters = x.fuelPrice > 0 ? fv / x.fuelPrice : 0;
        R.push(mk('fuel', 'Carburant (votre chiffre)', 'variable', fv, { src: 'saisi',
          f: e2(k.fuel) + ' par jour × ' + days + ' jours', fd: 'Carburant' + sv(true) + '\u00a0: ' + e2(k.fuel) + '/j = ' + e2(k.fuel) + '/j', tip: l.tip, link: l.link }));
      } else if (l.id === 'food' && typed.food) {
        R.push(mk('food', 'Courses alimentaires (votre chiffre)', 'variable', k.food * days, { src: 'saisi',
          f: e2(k.food) + ' par jour pour le groupe × ' + days + ' jours', fd: 'Nourriture pour le groupe' + sv(true) + '\u00a0: ' + e2(k.food) + '/j = ' + e2(k.food) + '/j', tip: l.tip }));
      } else if (l.id === 'nights' && (typed.every || typed.price)) {
        var nv = nightDay * days;
        R.push(mk('nights', 'Nuits payantes (votre chiffre)', 'variable', nv, { src: 'saisi',
          f: k.every > 0 ? days + ' nuits ÷ ' + fr(k.every, 2) + ' = ' + fr(days / k.every, 1) + ' nuits payantes × ' + e2(k.price) + (typed.every && typed.price ? '' : ' (en partie chiffres du scénario)') : 'aucune nuit payante',
          fd: k.every > 0 ? 'Nuits (votre chiffre)\u00a0: 1 nuit sur ' + fr(k.every, 2) + ' à ' + e2(k.price) + ' = ' + e2(nightDay) + '/j' : 'Nuits\u00a0: toutes gratuites = 0\u00a0€/j', tip: l.tip, link: l.link }));
      } else if ((l.id === 'gas' || l.id === 'services' || l.id === 'hygiene') && typed.misc) {
        if (R.some(function (r) { return r.id === 'misc'; })) return;
        R.push(mk('misc', 'Divers (gaz, eau, laverie) (votre chiffre)', 'variable', k.misc * days, { src: 'saisi',
          f: e2(k.misc) + ' par jour × ' + days + ' jours', fd: 'Divers (gaz, eau, laverie, votre chiffre)\u00a0: ' + e2(k.misc) + '/j = ' + e2(k.misc) + '/j', tip: 'Mettez 0 si ces frais sont déjà dans vos autres chiffres.' }));
      } else if (l.id === 'insurance' && typed.ins) {
        R.push(mk('insurance', 'Assurance (votre chiffre)', 'fixed', k.ins, { src: 'saisi', f: 'Montant saisi : ' + fr(k.ins) + ' €/an', tip: l.tip }));
      } else if ((l.id === 'service' || l.id === 'tyres' || l.id === 'ct' || l.id === 'reserve') && typed.maint) {
        if (R.some(function (r) { return r.id === 'service'; })) return;
        R.push(mk('service', 'Entretien, réparations, pneus et CT (votre chiffre)', 'fixed', k.maint, { src: 'saisi', f: 'Montant saisi : ' + fr(k.maint) + ' €/an (remplace révision, pneus, contrôle technique et réserve pannes)' }));
      } else R.push(l);
    });
    R.forEach(function (l) { if (l.kn) l.fy = l.f + ' = ' + fr(l.real) + '\u00a0€/an'; });
    if (typed.fuel && out.liters != null && x.km > 0) {
      var kmN = x.l100 > 0 ? out.liters * 100 / x.l100 : x.km, ratio = kmN / x.km;
      out.kmDeduced = kmN; out.kmRatio = ratio;
      R.forEach(function (l) {
        if (l.id === 'toll' && l.real > 0.005) {
          var vg = l.vig || 0, tv = (l.real - vg) * ratio + vg; l.real = l.cash = tv; l.kmScaled = true;
          l.f += ' ; sur ≈ ' + fr(kmN) + '\u00a0km déduits de votre carburant';
          l.fd = 'Péages et vignettes (km déduits de votre carburant)\u00a0: ' + e2(tv / days) + '/j';
        } else if (l.id === 'reserve') {
          var rv = l.real * ratio; l.real = l.cash = rv; l.kmScaled = true;
          l.f = l.f.replace(/^[\d\s\u00a0\u202f]+\u00a0km( \(estimés\))?/, fr(kmN) + '\u00a0km (déduits de votre carburant)');
          l.fy = l.f + ' = ' + fr(rv) + '\u00a0€/an';
        }
      });
      x.km = x.l100 > 0 ? out.liters * 100 / x.l100 : x.km; x.kmDefault = false; x.kmKnown = true;
    }
    if ((typed.every || typed.price) && k.every > 0) {
      x.free = Math.max(0, 1 - 1 / k.every); x.aire = 0; x.camp = Math.min(1, 1 / k.every);
      if (!typed.misc) {
        var svc = x.nights * x.free / P(D, 'servicesEvery') * P(D, 'servicesFee');
        var hygL = Math.ceil(x.pers / 2) * P(D, 'laundryPerWeek') * P(D, 'laundryWash') * x.days / 7;
        var hygS = x.pers * P(D, 'showersPerWeek') * P(D, 'showerPrice') * x.days / 7 * (1 - x.camp);
        R.forEach(function (l) {
          if (l.id === 'services') {
            l.real = l.cash = svc; l.est = true;
            l.f = 'une borne (' + fr(P(D, 'servicesFee'), 2) + ' €) toutes les ' + fr(P(D, 'servicesEvery'), 2) + ' nuits gratuites (selon vos nuits saisies)';
            l.fd = 'Eau et vidange\u00a0: ' + e2(svc / days) + '/j';
            l.fy = l.f + ' = ' + fr(svc) + '\u00a0€/an';
          } else if (l.id === 'hygiene') {
            l.real = l.cash = hygL + hygS; l.est = true;
            l.f = 'laverie ' + fr(P(D, 'laundryWash'), 2) + ' €/sem. pour 2 + douche ' + fr(P(D, 'showerPrice'), 2) + ' €/sem./pers. hors camping (selon vos nuits)';
            l.fd = 'Laverie et douches\u00a0: ' + e2((hygL + hygS) / days) + '/j';
            l.fy = l.f + ' = ' + fr(hygL + hygS) + '\u00a0€/an';
          }
        });
      }
    }
    out.lines = R;
    return out;
  }
  /** Facteur de période, identique dans les deux vues : jour = total ÷ nuits ; semaine = jour × 7 ;
   *  mois = jour × 30,4 « sur la route » (× nombre de jours si l’on part moins d’un mois) ; an = total. */
  function monthDays(x) { return Math.min(30.4, x.nights); }
  function periodFactor(x, p) { return p === 'night' ? 1 / x.nights : p === 'week' ? 7 / x.nights : p === 'month' ? monthDays(x) / x.nights : 1; }

  /** Calcul principal : lignes annuelles, cash (« ce qui sort du compte ») et réel (avec décote). */
  function compute(s, D) {
    var x = resolve(s, D), v = x.v, L = [], oneOff = [];
    var C = {
      fuel: '/guides/simulateurs/carburant', night: '/guides/simulateurs/nuit',
      water: '/guides/simulateurs/eau', heat: '/guides/simulateurs/chauffage',
      elec: '/guides/simulateurs/electricite', solar: '/guides/simulateurs/solaire',
      weight: '/guides/simulateurs/poids'
    };
    if (!x.rent) {
      var iD = insFor(v, x.age, D, { loan: s.acq === 'loan', full: x.full }), ins = s.insurance != null ? num(s.insurance, iD.v) : iD.v;
      L.push(line('insurance', 'Assurance', 'fixed', ins, ins, { src: iD.src || v.srcIns, est: !!iD.est,
        f: s.insurance != null ? 'Montant saisi : ' + fr(ins) + ' €/an' : iD.f + ' : ' + fr(ins) + ' €/an',
        tip: x.age > 10 ? 'Au-delà de 10 ans, un tiers + vol/incendie suffit souvent.' : 'Comparez plusieurs devis ; vie à l’année : dites-le à l’assureur.',
        warn: x.full ? 'Usage à l’année : tarif à confirmer par devis (repère témoignage : ' + fr(P(D, 'insFullTime'), 2) + ' €/an, Vanzon).' : '' }));
      var ct = x.age >= 4 ? P(D, 'ctPrice') / 2 : 0;
      L.push(line('ct', 'Contrôle technique', 'fixed', ct, ct, { src: 'ct_prix',
        f: x.age >= 4 ? fr(P(D, 'ctPrice'), 2) + ' € tous les 2 ans' : 'Pas avant 4 ans', tip: 'Prix libres : l’écart entre centres dépasse 50 €.' }));
      var svY = v.service != null ? v.service : P(D, 'serviceYear'), serv = s.maint != null ? num(s.maint, 0) : svY + (v.cellule ? P(D, 'etancheite') : 0);
      if (s.maint != null) L.push(line('service', 'Entretien et réparations (montant saisi)', 'fixed', serv, serv, { src: 'est', f: 'Montant saisi : ' + fr(serv) + ' €/an, pneus compris', tip: 'Si ce montant comprend les pannes, décochez la réserve pannes dans « Ce qui est compté ».' }));
      else L.push(line('service', 'Entretien (révision' + (v.cellule ? ' + étanchéité' : '') + ')', 'fixed', serv, serv, { src: 'entretien',
        f: fr(svY) + ' € de révision (' + v.label.toLowerCase() + (v.est && v.est.indexOf('service') >= 0 ? ', estimation' : '') + ')' + (v.cellule ? ' + ' + fr(P(D, 'etancheite'), 2) + ' € de contrôle d’étanchéité' : ''),
        tip: v.cellule ? 'Le contrôle d’étanchéité annuel protège surtout la revente.' : 'Révision au kilométrage du porteur, pas au calendrier si vous roulez peu.' }));
      var tyres = s.maint != null ? 0 : v.tyreSet / P(D, 'tyreYears');
      if (tyres) L.push(line('tyres', 'Pneus (usure : ' + fr(v.tyreSet) + ' € ÷ ' + fr(P(D, 'tyreYears'), 2) + ' ans)', 'fixed', tyres, tyres, { inLabel: true, src: v.tyreSet < 500 ? 'pneus_van' : 'entretien',
        f: fr(v.tyreSet) + ' € le jeu ÷ ' + fr(P(D, 'tyreYears'), 2) + ' ans', tip: 'Des 4 saisons 3PMSF évitent les chaînes l’hiver (loi Montagne).' }));
      var resv = x.km * P(D, 'reservePerKm') * reserveMult(x.age, D);
      L.push(line('reserve', 'Réserve pannes', 'fixed', resv, resv, { src: 'vanzon', est: true, km: true,
        f: fr(x.km) + '\u00a0km' + (x.kmDefault ? ' (estimés)' : '') + ' × ' + fr(P(D, 'reservePerKm'), 2) + ' €/km × ' + fr(reserveMult(x.age, D), 2) + ' (' + ageTxt(x.age) + ')',
        tip: 'Mettez-la de côté chaque mois : la courroie ou l’embrayage tombent toujours un dimanche.' }));
      if (s.battery) {
        var bat = P(D, 'batteryPrice') / P(D, 'batteryYears');
        L.push(line('battery', 'Batterie cellule (renouvellement)', 'fixed', bat, bat, { src: 'batterie',
          f: P(D, 'batteryPrice') + ' € ÷ ' + fr(P(D, 'batteryYears'), 2) + ' ans', link: C.elec, tip: 'Dimensionnez avant d’acheter : onglet Watts.' }));
      }
      if (s.storage && s.storage !== 'none' && s.storeMonths > 0) {
        var sp = P(D, s.storage === 'out' ? 'storeOut' : s.storage === 'covered' ? 'storeCovered' : 'storeClosed');
        var st = sp * s.storeMonths;
        L.push(line('storage', 'Gardiennage / hivernage', 'fixed', st, st, { src: 'gardiennage',
          f: s.storeMonths + ' mois × ' + sp + ' €', tip: 'Chez un agriculteur, souvent moins cher mais moins protégé.' }));
      }
      var ad = avgDepr(x.value, x.age, x.keep, D, s.veh), dep = ad.perYear; x.resale = ad.resale;
      var dep0 = dep < 0.5 && x.age >= 20;
      L.push(line('depr', dep0 ? 'Décote ≈ 0 € (valeur stabilisée après 20 ans)' : 'Décote (perte de valeur)', 'fixed', 0, dep, { keep0: dep0, src: x.age >= 10 ? 'lmdcc_occasion' : 'decote',
        f: fr(x.value) + ' € (' + ageTxt(x.age) + ') → ' + fr(ad.resale) + ' € au bout de ' + ad.years + ' an' + (ad.years > 1 ? 's' : '') + ' ; moyenne ' + fr(dep) + ' €/an',
        tip: x.age < 3 ? 'Les 3 premières années coûtent le plus : une occasion de 3–5 ans évite ce choc.' : 'Passé 10 ans, la valeur dépend surtout de l’état de la cellule.',
        hidden: 'Ne sort pas du compte, mais vous la perdez à la revente.' }));
      if (s.acq === 'loan' && s.loanMonthly != null && num(s.loanMonthly, 0) > 0) {
        var lm = num(s.loanMonthly, 0), lt2 = loanTerms(x.age, D), left = s.loanLeft != null ? Math.max(0, num(s.loanLeft, 0)) : null;
        var nPay = left == null ? 12 : Math.min(12, left), i2 = lt2.rate / 100 / 12, leftE = left == null ? lt2.months / 2 : left;
        var bal2 = i2 > 0 ? lm * (1 - Math.pow(1 + i2, -leftE)) / i2 : lm * leftE, intY = leftE > 0 ? (lm * leftE - bal2) / (leftE / 12) : 0;
        L.push(line('loan', 'Crédit en cours : mensualités', 'fixed', lm * nPay, 0, { src: 'est',
          f: fr(lm) + ' €/mois × ' + nPay + ' mois' + (left == null ? ' (durée restante non saisie)' : ' (' + fr(left) + ' mois restants)'),
          hidden: 'Le capital remboursé n’est pas un coût : il devient votre véhicule.' }));
        L.push(line('interest', 'Crédit en cours : intérêts (estimation)', 'fixed', 0, Math.min(intY, lm * 12), { src: lt2.src, est: true,
          f: 'part d’intérêts estimée à ' + fr(lt2.rate, 1) + ' % sur ' + fr(leftE) + ' mois restants' + (left == null ? ' (moitié d’un crédit moyen)' : '') }));
        x.loanEntered = { monthly: lm, left: left };
      } else if (s.acq === 'loan') {
        var amt = s.loanAmt != null ? num(s.loanAmt, x.value) : x.value;
        var lt = loanTerms(x.age, D), lr = loan(amt, s.loanRate != null ? num(s.loanRate, lt.rate) : lt.rate, s.loanMonths != null ? num(s.loanMonths, lt.months) : lt.months);
        x.loanTerms = lt; x.loanTooLong = (s.loanMonths != null ? num(s.loanMonths, lt.months) : lt.months) / 12 + x.age > P(D, 'loanMaxAgePlusYears') + 1e-9;
        L.push(line('loan', 'Crédit : mensualités', 'fixed', lr.monthly * 12, 0, { src: lt.src, warn: lt.blocked || x.loanTooLong ? 'Âge du véhicule + durée du crédit au-delà de 25 ans : souvent refusé (Arkéa).' : '',
          f: fr(lr.monthly, 0) + ' €/mois pendant ' + fr(lr.years, 1) + ' ans à ' + fr(s.loanRate != null ? num(s.loanRate, lt.rate) : lt.rate, 2) + ' % (' + (lt.used ? 'occasion : 7–8 %, 138 mois en moyenne, âge + durée ≤ 25 ans' : 'neuf : taux moyen Banque de France') + ' ; capital + intérêts)', hidden: lr.months > x.keep * 12 ? 'À la revente dans ' + x.keep + ' an' + (x.keep > 1 ? 's' : '') + ', il resterait ≈ ' + fr(Math.round(lr.balanceAt(x.keep * 12) / 10) * 10) + ' € à rembourser pour une valeur estimée à ≈ ' + fr(Math.round(x.resale / 10) * 10) + ' €.' : 'Le capital remboursé n’est pas un coût : il devient votre véhicule.' }));
        L.push(line('interest', 'Crédit : intérêts', 'fixed', 0, lr.interest / lr.years, { src: lt.src,
          f: fr(lr.interest) + ' € d’intérêts ÷ ' + fr(lr.years, 1) + ' ans', tip: 'Apport plus élevé ou durée plus courte : moins d’intérêts.' }));
        x.loan = lr; x.loanRemain = lr.months > x.keep * 12 ? lr.balanceAt(x.keep * 12) : 0;
      }
      var repV = x.value, repY = Math.max(1, Math.round(x.keep));
      L.push(line('replace', 'Provision remplacement du véhicule', 'fixed', repV / repY, repV / repY, { src: 'est', est: true,
        f: '≈ ' + fr(Math.round(repV / 100) * 100) + ' € (valeur d’un ' + v.label.toLowerCase() + ' équivalent, ' + ageTxt(x.age) + ') ÷ ' + repY + ' ans',
        tip: 'De l’argent mis de côté, pas une dépense : utile si le véhicule doit être remplacé.' }));
      if (s.conv > 0) {
        var cv = s.conv / Math.max(1, s.convYears || 10);
        L.push(line('conv', 'Aménagement (amorti)', 'fixed', 0, cv, { src: 'est', est: true, f: fr(s.conv) + ' € ÷ ' + (s.convYears || 10) + ' ans' }));
      }
      if (x.buy) {
        var cg = P(D, 'cvDefault') * P(D, 'cvPrice') * (x.age > 10 ? 0.5 : 1) + 11 + 2.76;
        oneOff.push({ label: 'Carte grise (' + fr(P(D, 'cvDefault'), 2) + ' CV, Occitanie)', v: cg, src: 'sp_cv', est: true });
        oneOff.push({ label: 'Vignette Crit’Air', v: P(D, 'critair'), src: 'critair' });
        if (s.acq === 'cash') oneOff.push({ label: 'Achat comptant', v: x.value, src: v.srcPrice });
      }
    } else {
      var rp = s.rentPrice != null && num(s.rentPrice, 0) > 0 ? num(s.rentPrice, 0) / (s.rentUnit === 'week' ? 7 : 1) : v.rentDay, rd = rp * x.days;
      L.push(line('rent', 'Location (' + v.label.toLowerCase() + ')', 'variable', rd, rd, { src: 'wiki_loc',
        f: x.days + ' jours × ' + fr(rp, 2) + ' €/jour' + (s.rentPrice != null ? (s.rentUnit === 'week' ? ' (' + fr(s.rentPrice) + ' €/semaine saisis ÷ 7)' : ' (prix saisi)') : ' (prix moyen)'), tip: 'Hors juillet-août, les prix baissent nettement.' }));
      var bb = P(D, 'rentBuyback') * x.days;
      L.push(line('buyback', 'Rachat de franchise', 'variable', bb, bb, { src: 'wiki_franchise', f: x.days + ' jours × ' + fr(P(D, 'rentBuyback'), 2) + ' €', tip: 'Ramène la franchise d’environ 2 500 € à 700 €.' }));
      var extra = Math.max(0, x.km - P(D, 'rentKmIncluded') * x.days) * P(D, 'rentKmExtra');
      L.push(line('kmextra', 'Kilomètres en plus', 'variable', extra, extra, { src: 'yescapa_km',
        f: 'au-delà de ' + fr(P(D, 'rentKmIncluded'), 2) + '\u00a0km/jour × ' + fr(P(D, 'rentKmExtra'), 2) + ' €/km', tip: 'Un forfait 200 km/jour revient souvent moins cher.' }));
    }

    var liters = x.km * x.l100 / 100, fuel = liters * x.fuelPrice;
    L.push(line('fuel', 'Carburant', 'variable', fuel, fuel, { src: 'dgec',
      est: x.kmDefault, f: fr(x.km) + '\u00a0km' + (x.kmDefault ? ' (estimés selon la durée)' : '') + ' × ' + fr(x.l100, 1) + ' L/100 × ' + fr(x.fuelPrice, 2) + ' €/L' + (x.fuelPriceDefault ? '' : ' (prix saisi)'), link: C.fuel, tip: x.fuelPriceDefault ? '90 au lieu de 110 km/h : jusqu’à 15 % de carburant en moins. Vous pouvez indiquer votre prix du litre dans « Affiner mes chiffres ».' : '90 au lieu de 110 km/h : jusqu’à 15 % de carburant en moins.' }));
    var tsh = s.tollShare != null ? clamp(num(s.tollShare, 0.25), 0, 1) : (s.pace === 'long' ? P(D, 'tollShareLong') : x.st.toll);
    var TC = P(D, 'tollClassMult'), tcm = TC[String(v.tollClass || 1)] || 1, toll = x.km * tsh * P(D, 'tollPerKmC1') * tcm;
    var vig = (s.ch ? P(D, 'vignetteCH_CHF') / P(D, 'eurChf') : 0) + (s.at === 1 ? P(D, 'vignetteATyear') : s.at === 10 ? P(D, 'vignetteAT10') : 0);
    L.push(line('toll', 'Péages et vignettes', 'variable', toll + vig, toll + vig, { src: 'peage', est: s.tollShare == null,
      vig: vig, f: fr(tsh * 100) + ' % des km à péage × ' + 'classe ' + (v.tollClass || 1) + (tcm !== 1 ? ' (× ' + fr(tcm, 2) + ')' : '') + (vig ? ' + vignettes ' + fr(vig) + ' €' : ''),
      tip: 'Les nationales gratuites rallongent peu les petites étapes.' }));
    var campPrice = s.campPrice != null ? num(s.campPrice, 0) : x.st.camp === 'muni' ? P(D, 'campMuni') : P(D, 'campHigh') * x.high + P(D, 'campLow') * (1 - x.high);
    if (s.campPrice == null && x.st.camp !== 'muni') campPrice += Math.max(0, x.pers - 2) * 7;
    var nightsCost = x.nights * (x.aire * P(D, 'aireNight') + x.camp * campPrice);
    L.push(line('nights', 'Nuits (aires et campings)', 'variable', nightsCost, nightsCost, { src: 'aires',
      f: fr(x.nights) + ' nuits : ' + fr(x.free * 100) + ' % gratuites, ' + fr(x.aire * 100) + ' % aires à ' + fr(P(D, 'aireNight'), 2) + ' €, ' + fr(x.camp * 100) + ' % campings à ' + fr(campPrice, 2) + ' €',
      link: C.night, tip: '+2 nuits gratuites par semaine : voir « Et si… ».' }));
    var services = x.nights * x.free / P(D, 'servicesEvery') * P(D, 'servicesFee');
    L.push(line('services', 'Eau et vidange', 'variable', services, services, { src: 'aires', est: true,
      f: 'une borne (' + fr(P(D, 'servicesFee'), 2) + ' €) toutes les ' + fr(P(D, 'servicesEvery'), 2) + ' nuits gratuites', link: C.water, tip: 'Le calculateur Eau dit combien de jours tient votre réservoir.' }));
    var bottles = x.days * (1 - x.winter) / P(D, 'bottleDaysSummer') + x.days * x.winter / P(D, 'bottleDaysWinter');
    var gas = bottles * P(D, 'propaneBottle');
    L.push(line('gas', 'Gaz (cuisine, chauffage)', 'variable', gas, gas, { src: 'gaz',
      f: fr(bottles, 1) + ' bouteilles de 13 kg × ' + fr(P(D, 'propaneBottle'), 2) + ' €', link: C.heat, tip: 'L’hiver, une bouteille dure environ 10 jours : le calculateur Chauffage affine.' }));
    if (s.food !== false) {
      var FL = P(D, 'foodLevels'), fd = s.foodDay != null ? num(s.foodDay, 9.6) : FL[x.foodLevel] || FL.moy;
      var food = fd * x.pers * x.days, FLN = { eco: 'économe', moy: 'moyen', conf: 'confort' };
      L.push(line('food', 'Courses alimentaires', 'variable', food, food, { src: s.foodDay == null && x.foodLevel === 'eco' ? 'limouzine' : 'insee_alim', est: s.foodDay == null && x.foodLevel === 'conf',
        f: fr(fd, 2) + ' €/pers/jour' + (s.foodDay == null ? ' (niveau ' + FLN[x.foodLevel] + ')' : '') + ' × ' + x.pers + ' × ' + x.days + ' jours', tip: 'Vous mangeriez aussi à la maison : ce poste n’est pas un surcoût.' }));
    }
    var leiM = s.leisure != null ? num(s.leisure, 0) : x.st.leisure || P(D, 'leisurePerPersonMonth'), lei = leiM / 30.4 * x.pers * x.days;
    L.push(line('leisure', 'Loisirs, sorties, restaurants', 'variable', lei, lei, { src: 'vanzon', est: true,
      f: fr(leiM) + ' €/pers/mois × ' + x.pers + ' pers. × ' + x.days + ' jours ÷ 30,4', tip: 'Le poste le plus personnel : ajustez-le.' }));
    var laundry = Math.ceil(x.pers / 2) * P(D, 'laundryPerWeek') * P(D, 'laundryWash') * x.days / 7;
    var showers = x.pers * P(D, 'showersPerWeek') * P(D, 'showerPrice') * x.days / 7 * (1 - x.camp);
    L.push(line('hygiene', 'Laverie et douches', 'variable', laundry + showers, laundry + showers, { src: 'laverie', est: true,
      f: 'laverie ' + fr(P(D, 'laundryWash'), 2) + ' €/sem. pour 2 + douche ' + fr(P(D, 'showerPrice'), 2) + ' €/sem./pers. hors camping' }));
    var pets = (num(s.dog, 0) * P(D, 'dog') + num(s.cat, 0) * P(D, 'cat')) * (x.full ? 1 : x.days / 365);
    if (pets > 0) L.push(line('pets', 'Animaux (nourriture, vétérinaire)', 'variable', pets, pets, { src: 'animaux',
      f: (x.full ? 'budget annuel' : 'prorata des jours de voyage'), tip: 'Hors saison, plus d’aires et de campings acceptent les chiens.' }));
    if (s.ferry > 0) L.push(line('ferry', 'Ferries', 'variable', +s.ferry, +s.ferry, { src: 'est', est: true, f: 'montant saisi' }));
    if (s.fines > 0) L.push(line('fines', 'Amendes de stationnement', 'variable', s.fines * P(D, 'parkingFine'), s.fines * P(D, 'parkingFine'), { src: 'amende', f: s.fines + ' × ' + fr(P(D, 'parkingFine'), 2) + ' €' }));

    var mob = s.mobile != null ? num(s.mobile, 0) : (x.full ? 1 : 0);
    if (mob > 0) { var m = mob * P(D, 'mobile') * (x.full ? 12 : x.days / 30.4);
      L.push(line('mobile', 'Internet mobile (forfait data)', 'life', m, m, { src: 'mobile', f: mob + ' ligne(s) × ' + fr(P(D, 'mobile'), 2) + ' €/mois' })); }
    if (x.full) {
      if (s.domic !== false) { var dm = P(D, 'domiciliation') * 12;
        L.push(line('domic', 'Domiciliation (courrier)', 'life', dm, dm, { src: 'vanzon', f: P(D, 'domiciliation') + ' €/mois', tip: 'Ou l’adresse d’un proche, gratuite.' })); }
      if (s.mutuelle !== false) { var mu = mutuelleFor(num(s.ageP, 40), D) * 12 * x.pers;
        L.push(line('mutuelle', 'Mutuelle santé', 'life', mu, mu, { src: 'mutuelle', f: fr(mutuelleFor(num(s.ageP, 40), D), 2) + ' €/mois × ' + x.pers + ' (âge ' + s.ageP + ' ans)', hidden: 'Payée aussi en logement fixe.' })); }
    }

    // Calcul par jour, en clair, pour chaque poste du voyage (affiché sous la barre)
    var d1 = function (n) { return fr(n, 2) + '\u00a0€'; }, kd = x.km / Math.max(1, x.days);
    L.forEach(function (l) {
      if (l.group !== 'variable') { l.fy = (l.inLabel ? '' : l.f + ' ') + '= ' + fr(l.real || l.cash) + '\u00a0€/an'; return; }
      var pd = l.real / Math.max(1, x.days), t = '';
      if (l.id === 'fuel') t = fr(kd) + '\u00a0km/j × ' + fr(x.l100, 1) + '\u00a0L/100 × ' + fr(x.fuelPrice, 2) + '\u00a0€' + (x.fuelPriceDefault ? '' : ' (prix saisi)');
      else if (l.id === 'nights') t = (x.aire + x.camp > 0 ? [x.aire > 0 ? fr(x.aire * 100) + '\u00a0% × ' + fr(P(D, 'aireNight'), 2) + '\u00a0€ (aire)' : '', x.camp > 0 ? fr(x.camp * 100) + '\u00a0% × ' + fr(campPrice, 2) + '\u00a0€ (camping)' : ''].filter(Boolean).join(' + ') : '100\u00a0% × 0\u00a0€') + ', ' + fr(x.free * 100) + '\u00a0% de nuits gratuites';
      else if (l.id === 'food') t = fr(l.real / x.days / x.pers, 2) + '\u00a0€/pers. × ' + x.pers + ' pers.';
      else if (l.id === 'leisure') t = fr(leiM) + '\u00a0€/pers./mois × ' + x.pers + ' pers. ÷ 30,4\u00a0j';
      else if (l.id === 'toll') t = fr(kd) + '\u00a0km/j × ' + fr(tsh * 100) + '\u00a0% à péage × ' + fr(P(D, 'tollPerKmC1'), 2) + '\u00a0€/km' + (tcm !== 1 ? ' × ' + fr(tcm, 2) + ' (classe ' + v.tollClass + ')' : '') + (vig ? ' + vignettes' : '');
      else if (l.id === 'gas') t = fr(P(D, 'propaneBottle'), 2) + '\u00a0€ la bouteille ÷ ' + fr(x.days / Math.max(0.01, bottles), 0) + '\u00a0jours';
      else if (l.id === 'services') t = fr(P(D, 'servicesFee'), 2) + '\u00a0€ la vidange × ' + fr(x.free * 100) + '\u00a0% de nuits gratuites ÷ ' + P(D, 'servicesEvery');
      else if (l.id === 'hygiene') t = 'laverie ' + fr(P(D, 'laundryWash'), 2) + '\u00a0€/sem. + douches ' + fr(P(D, 'showerPrice')) + '\u00a0€/sem./pers. hors camping, ÷ 7';
      else if (l.id === 'rent') t = s.rentPrice != null && num(s.rentPrice, 0) > 0 ? (s.rentUnit === 'week' ? fr(s.rentPrice) + '\u00a0€/semaine ÷ 7' : fr(rp, 2) + '\u00a0€/jour (prix saisi)') : fr(rp, 2) + '\u00a0€/jour (prix moyen ' + v.label.toLowerCase() + ')';
      else if (l.id === 'buyback') t = fr(P(D, 'rentBuyback')) + '\u00a0€/jour';
      else t = fr(l.real) + '\u00a0€/an ÷ ' + x.days + '\u00a0jours';
      l.fd = l.label.replace(/ \(.*\)$/, '') + '\u00a0: ' + t + ' = ' + d1(pd) + '/j';
    });
    var deprOff = s.incDepr != null ? !s.incDepr : s.acq === 'paid';
    var EXC = { depr: deprOff, conv: deprOff, replace: !s.incReplace, mutuelle: !s.incMutuelle, loan: s.incLoan === false, interest: s.incLoan === false, leisure: s.incLeisure != null ? !s.incLeisure : !(x.st.leisure > 0), reserve: s.incReserve != null ? s.incReserve === false : s.maint != null };
    var excluded = L.filter(function (l) { return EXC[l.id] && (l.real > 0.5 || l.cash > 0.5); });
    L = L.filter(function (l) { return !EXC[l.id]; });
    var known = applyKnown(s, D, x, L, v);
    if (known.on) { L = known.lines; if (known.typed.maint) excluded = excluded.filter(function (l) { return ['service', 'tyres', 'ct', 'reserve'].indexOf(l.id) < 0; }); }
    var tot = { cash: 0, real: 0, fixedCash: 0, fixedReal: 0, varCash: 0, varReal: 0, lifeCash: 0, lifeReal: 0, idleCash: 0, idleReal: 0 };
    L.forEach(function (l) {
      if (l.group === 'fixed' && !l.km) { tot.idleCash += l.cash; tot.idleReal += l.real; }
      tot.cash += l.cash; tot.real += l.real;
      var g = l.group === 'fixed' ? 'fixed' : l.group === 'life' ? 'life' : 'var';
      tot[g + 'Cash'] += l.cash; tot[g + 'Real'] += l.real;
    });
    if (known.on && known.liters != null) liters = known.liters;
    var co2 = liters * P(D, s.fuel === 'e10' ? 'co2Petrol' : 'co2Diesel');
    var res = {
      x: x, lines: L, excluded: excluded, known: known, oneOff: oneOff, tot: tot, liters: liters, co2: co2,
      resale: x.rent ? 0 : x.resale,
      critair: !x.rent && s.fuel !== 'e10' && x.age >= 15 ? (x.age > 15 ? 'yes' : 'maybe') : ''
    };
    res.per = function (mode, period, perPerson) {
      var t = tot[mode] / (perPerson ? x.pers : 1);
      if (period === 'night') return t / x.nights;
      if (period === 'week') return x.full ? t / 52.14 : t / x.nights * 7;
      if (period === 'month') return t / 12;
      return t;
    };
    res.perKm = function (mode) { return x.km > 0 ? tot[mode] / x.km : 0; };
    res.idleMonth = function (mode) { return tot[mode === 'cash' ? 'idleCash' : 'idleReal'] / 12; };
    tot.trip = tot.varReal;   // dépenses du voyage (identiques en « compte » et en « réel »)
    res.own = function (mode) { return tot[mode === 'cash' ? 'fixedCash' : 'fixedReal'] + tot[mode === 'cash' ? 'lifeCash' : 'lifeReal']; };
    return res;
  }

  /** Frais du voyage qui n’existent pas dans un logement (nuits payantes, gaz bouteille, vidange, péages van…).
   *  Les courses, loisirs et l’animal se paient aussi à la maison : ils ne sont pas dans cet écart « route seule ». */
  function extraVsHome(res, mode) {
    var skip = { food: 1, leisure: 1, pets: 1 };
    var t = res.lines.reduce(function (a, l) { return a + (l.group === 'variable' && !skip[l.id] ? l[mode] : 0); }, 0);
    return { year: t, night: t / res.x.nights };
  }

  function homeCarCount(s) {
    if (s.homeCars != null && isFinite(+s.homeCars) && +s.homeCars >= 0) return Math.min(4, Math.round(+s.homeCars));
    return Math.max(1, Math.round(num(s.pers, 2))) >= 2 ? 2 : 1;
  }
  /** Budget d’un couple (ou d’une personne) en T2 + voitures : loyer, charges, énergie, eau, box, voitures, entretien. Sans courses (communes aux deux vies). */
  function homeNum(s, k, dft) {
    var n = s[k];
    return n != null && n !== '' && isFinite(+n) && +n >= 0 ? +n : dft;
  }
  function homeLines(s, D) {
    var H = D.home, cars = homeCarCount(s);
    var rent = homeNum(s, 'homeRent', H.rent.v), charges = homeNum(s, 'homeCharges', H.charges.v);
    var elec = homeNum(s, 'homeElec', H.elec.v), heat = homeNum(s, 'homeHeat', H.heat.v);
    var water = homeNum(s, 'homeWater', H.water.v), box = homeNum(s, 'homeBox', H.box.v);
    var car = homeNum(s, 'homeCar', H.car.v), upkeep = homeNum(s, 'homeUpkeep', H.upkeep.v);
    return [
      { id: 'rent', label: 'Loyer ou crédit immobilier', month: rent, src: H.rent.src, est: s.homeRent == null, own: s.homeRent != null },
      { id: 'charges', label: H.charges.label, month: charges, src: H.charges.src, est: s.homeCharges == null, own: s.homeCharges != null },
      { id: 'elec', label: H.elec.label, month: elec, src: H.elec.src, est: s.homeElec == null, own: s.homeElec != null },
      { id: 'heat', label: H.heat.label, month: heat, src: H.heat.src, est: s.homeHeat == null, own: s.homeHeat != null },
      { id: 'water', label: H.water.label, month: water, src: H.water.src, est: s.homeWater == null, own: s.homeWater != null },
      { id: 'box', label: H.box.label, month: box, src: H.box.src, est: s.homeBox == null, own: s.homeBox != null },
      { id: 'cars', label: cars + ' voiture' + (cars > 1 ? 's' : '') + ' (assurance, entretien, carburant, CT)', month: cars * car, src: H.car.src, est: s.homeCar == null && s.homeCars == null, own: s.homeCar != null || s.homeCars != null, cars: cars },
      { id: 'upkeep', label: H.upkeep.label, month: upkeep, src: H.upkeep.src, est: s.homeUpkeep == null, own: s.homeUpkeep != null }
    ];
  }
  function vsHome(res, s, D) {
    var lines = homeLines(s, D), homeMonth = lines.reduce(function (a, l) { return a + l.month; }, 0);
    var vanY = res.tot.real, vanM = vanY / 12, homeY = homeMonth * 12;
    var foodY = res.lines.filter(function (l) { return l.id === 'food'; }).reduce(function (a, l) { return a + l.real; }, 0);
    var homeAll = homeMonth + foodY / 12, vanAll = vanM;
    return {
      lines: lines, cars: homeCarCount(s),
      homeMonth: homeMonth, homeYear: homeY, foodMonth: foodY / 12,
      vanMonth: vanM, vanYear: vanY,
      homeAllMonth: homeAll, vanAllMonth: vanAll,
      keepMonth: homeMonth + (vanM - foodY / 12),
      diffMonth: vanAll - homeAll, diffYear: (vanAll - homeAll) * 12,
      vanCheaper: vanAll < homeAll, full: res.x.full, days: res.x.days
    };
  }
  /** Détail du surcoût par nuit : coût complet − courses − loisirs − animal − vie à l’année − part des frais fixes.
   *  Montants arrondis à l’euro (÷ div, ex. par personne) ; la part des frais fixes est le reste, pour que l’addition tombe juste
   *  (marquée ≈ si elle s’écarte d’au moins 0,5 € de sa valeur exacte). */
  function extraBreakdown(res, mode, div, view) {
    div = div || 1;
    if (view === 'trip') {
      var n0 = res.x.nights * div, ex0 = extraVsHome(res, mode), it = [], NM0 = { food: 'Courses alimentaires', leisure: 'Loisirs, sorties, restaurants', pets: 'Animal' };
      var full0 = Math.round(res.tot.trip / n0), sur0 = Math.round(ex0.night / div);
      ['food', 'leisure', 'pets'].forEach(function (id) { var l = res.lines.filter(function (l) { return l.id === id; })[0]; if (l && l[mode] > 0.5) it.push({ id: id, label: NM0[id], v: Math.round(l[mode] / n0), why: 'dépensé aussi à la maison' }); });
      var r0 = full0 - it.reduce(function (a, i) { return a + i.v; }, 0) - sur0;
      if (r0) it.push({ id: 'round', label: 'Arrondis', v: r0, approx: true, why: 'chaque montant est arrondi à l’euro' });
      var kept0 = res.lines.filter(function (l) { return l.group === 'variable' && !NM0[l.id] && l[mode] / n0 >= 0.5; }).sort(function (a, b) { return b[mode] - a[mode]; }).map(function (l) { return { id: l.id, label: l.label, v: Math.round(l[mode] / n0) }; });
      return { view: 'trip', full: full0, items: it, sur: sur0, kept: kept0, nights: res.x.nights, year: ex0.year / div, rent: res.x.rent, own: res.own(mode) / div };
    }
    var x = res.x, n = x.nights * div, g = function (f) { return res.lines.reduce(function (a, l) { return a + (f(l) ? l[mode] : 0); }, 0); };
    var full = Math.round(res.tot[mode] / n), ex = extraVsHome(res, mode), sur = Math.round(ex.night / div);
    var items = [], NM = { food: 'Courses alimentaires', leisure: 'Loisirs, sorties, restaurants', pets: 'Animal' };
    ['food', 'leisure', 'pets'].forEach(function (id) { var v = g(function (l) { return l.id === id; }); if (v > 0.5) items.push({ id: id, label: NM[id], v: Math.round(v / n), why: 'dépensé aussi à la maison' }); });
    var lifeV = g(function (l) { return l.group === 'life'; });
    if (lifeV > 0.5) items.push({ id: 'life', label: 'Vie à l’année (domiciliation, mutuelle, forfait mobile…)', v: Math.round(lifeV / n), why: 'payés aussi en logement fixe' });
    var fx = res.lines.filter(function (l) { return l.group === 'fixed' && l[mode] > 0.5; }).sort(function (a, b) { return b[mode] - a[mode]; });
    var used = items.reduce(function (a, i) { return a + i.v; }, 0), fv = full - used - sur, fexact = g(function (l) { return l.group === 'fixed'; }) / n;
    if (!fx.length && fv !== 0) items.push({ id: 'round', label: 'Arrondis', v: fv, approx: true, why: 'chaque montant est arrondi à l’euro' });
    else if (fx.length) items.push({ id: 'fixed', label: 'Part des frais fixes' + (fx.length ? ' (' + fx.slice(0, 4).map(function (l) { return l.label.replace(/ \(.*\)$/, '').replace(/^Crédit : /, 'crédit, ').toLowerCase(); }).join(', ') + (fx.length > 4 ? '…' : '') + ')' : ''), v: fv, exact: fexact, approx: Math.abs(fv - fexact) >= 0.5, why: 'payés même quand il ne roule pas' });
    var kept = res.lines.filter(function (l) { return l.group === 'variable' && !{ food: 1, leisure: 1, pets: 1 }[l.id] && l[mode] / n >= 0.5; })
      .sort(function (a, b) { return b[mode] - a[mode]; }).map(function (l) { return { id: l.id, label: l.label, v: Math.round(l[mode] / n) }; });
    return { full: full, items: items, sur: sur, kept: kept, nights: x.nights, year: ex.year / div, rent: x.rent };
  }
  /** « Je connais mes chiffres » : résumé du budget calculé (mêmes lignes que tout le reste de la page).
   *  Montants par jour arrondis au centime, total = somme des montants affichés. */
  function knownBudget(s, res) {
    var x = res.x, kn = res.known || {}, c = function (n) { return Math.round(n * 100) / 100; };
    var ORD = { fuel: 1, food: 2, nights: 3, misc: 4 }, vs = res.lines.filter(function (l) { return l.group === 'variable' && l.real > 0.005; }).sort(function (a, b) { return (ORD[a.id] || 9) - (ORD[b.id] || 9) || b.real - a.real; }).map(function (l) { return { id: l.id, label: l.label, day: c(l.real / x.days) }; });
    var day = c(vs.reduce(function (a, l) { return a + l.day; }, 0)), fixed = res.tot.fixedReal + res.tot.lifeReal;
    return { on: !!kn.on, def: kn.def, k: kn.k, typed: kn.typed, nightPerDay: kn.nightPerDay, parts: vs, day: day, days: x.days, tripYear: res.tot.trip, fixed: fixed, fixedDay365: fixed / 365,
      year: res.tot.real, fullNight: res.tot.real / x.nights, allInDay365: res.tot.trip / x.days + fixed / 365 };
  }
  /** Chiffres affichés, UN seul arrondi pour toute la page (bandeau, détail, encadré, tuiles, image) :
   *  par jour = somme des postes du voyage arrondis au centime ; par an = somme des postes du véhicule arrondis à l’euro ;
   *  voyage sur l’année = jour × jours (arrondi à l’euro) ; tout compris = jour + véhicule ÷ 365 (au centime) ; totaux = sommes des parties affichées. */
  function figures(res, d, mode) {
    d = d || 1; mode = mode || 'real';
    var x = res.x, r2 = function (n) { return Math.round(n * 100) / 100; }, ORD = { fuel: 1, food: 2, nights: 3, misc: 4 };
    var parts = res.lines.filter(function (l) { return l.group === 'variable' && l.real > 0.005; }).sort(function (a, b) { return (ORD[a.id] || 9) - (ORD[b.id] || 9) || b.real - a.real; })
      .map(function (l) { return { id: l.id, label: l.label, day: r2(l.real / x.days / d) }; });
    var tripDay = r2(parts.reduce(function (a, p) { return a + p.day; }, 0));
    var yl = function (g) { return res.lines.filter(function (l) { return l.group === g; }).reduce(function (a, l) { return a + Math.round(l[mode] / d); }, 0); };
    var fixedY = yl('fixed'), lifeY = yl('life'), ownY = fixedY + lifeY, tripY = Math.round(tripDay * x.days), totY = tripY + ownY, ownDay = r2(ownY / 365);
    return { d: d, parts: parts, tripDay: tripDay, tripY: tripY, fixedY: fixedY, lifeY: lifeY, ownY: ownY, ownDay: ownDay, ownMonth: Math.round(ownY / 12),
      tcDay: r2(tripDay + ownDay), totY: totY, totMonth: Math.round(totY / 12), tripMonth: Math.round(tripDay * Math.min(30.4, x.nights)), tripWeek: Math.round(tripDay * 7), life: lifeY >= 1 };
  }
  /** Une nuit de plus : sur place (sans courses ni loisirs), puis avec une journée de route moyenne. */
  function oneMoreNight(res, D) {
    var x = res.x, g = function (id) { var l = res.lines.filter(function (l) { return l.id === id; })[0]; return l ? l.real : 0; };
    var site = (g('nights') + g('services') + g('gas') + g('hygiene') + g('misc') + g('rent') + g('buyback')) / x.days;
    var tollKm = res.lines.filter(function (l) { return l.id === 'toll'; }).reduce(function (a, l) { return a + l.real - (l.vig || 0); }, 0);
    var kmDay = x.km / x.days, perKm = x.km > 0 ? (g('fuel') + tollKm + g('reserve')) / x.km : 0;
    var road = site + kmDay * perKm + (x.rent ? Math.max(0, kmDay - P(D, 'rentKmIncluded')) * P(D, 'rentKmExtra') : 0);
    return { site: site, road: road, kmDay: kmDay, per100: perKm * 100 + (x.rent && kmDay > P(D, 'rentKmIncluded') ? P(D, 'rentKmExtra') * 100 : 0) };
  }

  /** Autonomie financière (plein temps) : combien de mois avec une épargne et un revenu mensuel. */
  function runway(res, savings, income) {
    var monthly = res.tot.cash / 12 + (res.x.loan ? 0 : 0), gap = monthly - income;
    if (gap <= 0) return { months: Infinity, monthly: monthly, surplus: -gap };
    return { months: savings / gap, monthly: monthly, surplus: 0 };
  }

  /** Seuil posséder vs louer au tarif VACANCES (jour + franchise).
   *  Les frais du voyage (carburant, nuits, courses) se paient dans les deux cas : on compare
   *  les frais annuels du véhicule possédé au prix journalier de la location.
   *  Ce seuil est bas pour un vieux fourgon déjà payé : ce n’est pas un conseil d’achat. */
  function breakEven(s, D) {
    var ownS = Object.assign({}, s, { acq: s.acq === 'rent' ? 'paid' : s.acq });
    var a = compute(ownS, D), v = a.x.v;
    var kmDay = a.x.km / Math.max(1, a.x.days);
    var rentDay = v.rentDay + P(D, 'rentBuyback') + Math.max(0, kmDay - P(D, 'rentKmIncluded')) * P(D, 'rentKmExtra');
    var fixed = a.tot.fixedReal + a.tot.lifeReal;
    var d = rentDay > 1 ? fixed / rentDay : Infinity;
    var rentY = rentDay * a.x.days, ownY = a.tot.real;
    return { days: d, weeks: d / 7, fixed: fixed, rentDay: rentDay, ownDay: fixed / 365, ownYear: ownY, rentYear: rentY, travelDays: a.x.days };
  }

  /** Alternatives : hôtel, gîte (vacances) ou loyer T2 (plein temps). Hors nourriture/loisirs, communs aux deux. */
  function alternative(res, kind, D) {
    var x = res.x, rooms = Math.ceil(x.pers / 2);
    var carFuel = x.km * P(D, 'carL100') / 100 * x.fuelPrice;
    if (kind === 'hotel') return { label: 'Hôtel + voiture', year: rooms * P(D, 'hotelNight') * x.nights + carFuel, src: 'hotel' };
    if (kind === 'gite') return { label: 'Gîte + voiture', year: P(D, 'giteNight') * x.nights * (x.pers > 4 ? 2 : 1) + carFuel, src: 'gite' };
    if (kind === 'flat') return { label: 'Loyer d’un T2 (hors charges)', year: P(D, 'rentT2') * 12, src: 'loyer' };
    return null;
  }
  /** Coût « logement + déplacement » du van, comparable à l’alternative (hors nourriture, loisirs, vie courante). */
  function comparableVan(res, mode) {
    var skip = { food: 1, leisure: 1, pets: 1, mutuelle: 1, domic: 1, mobile: 1 };
    return res.lines.reduce(function (s, l) { return s + (skip[l.id] ? 0 : l[mode]); }, 0);
  }

  /* --- Partage : état compact dans le hash --- */
  function encode(s) {
    var d = defaultState(), o = {};
    for (var k in s) if (s[k] !== d[k] && s[k] !== undefined) o[k] = s[k];
    var j = JSON.stringify(o);
    var b = typeof btoa === 'function' ? btoa(unescape(encodeURIComponent(j))) : Buffer.from(j, 'utf8').toString('base64');
    return b.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function decode(str) {
    try {
      var b = String(str).replace(/-/g, '+').replace(/_/g, '/');
      while (b.length % 4) b += '=';
      var j = typeof atob === 'function' ? decodeURIComponent(escape(atob(b))) : Buffer.from(b, 'base64').toString('utf8');
      var o = JSON.parse(j), s = defaultState();
      for (var k in o) if (k in s) s[k] = o[k];
      s.fuelPrice = ownFuelPrice(s.fuelPrice);
      return s;
    } catch (e) { return null; }
  }

  var api = { figures: figures, knownOn: knownOn, periodFactor: periodFactor, monthDays: monthDays, knownBudget: knownBudget, kmPerDayFor: kmPerDayFor, loanTerms: loanTerms, extraBreakdown: extraBreakdown, valueInfo: valueInfo, defaultValue: defaultValue, extraVsHome: extraVsHome, vsHome: vsHome, homeLines: homeLines, oneMoreNight: oneMoreNight, kmForDays: kmForDays, insFor: insFor, avgDepr: avgDepr, ageTxt: ageTxt, defaultState: defaultState, compute: compute, resolve: resolve, defaultFuelPrice: defaultFuelPrice, ownFuelPrice: ownFuelPrice, breakEven: breakEven,
    alternative: alternative, comparableVan: comparableVan, runway: runway, encode: encode, decode: decode,
    valueAtAge: valueAtAge, deprRate: deprRate, loan: loan };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.VLC = api;
})(this);
