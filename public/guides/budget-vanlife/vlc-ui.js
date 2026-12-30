window.VLC_bootBudgetVanlife = function () {
  'use strict';
  if (typeof window.VLC_destroyBudgetVanlife === 'function') window.VLC_destroyBudgetVanlife();
  var __vlcListeners = [];
  var __vlcTimers = [];
  var __vlcAdd = function (target, type, fn, opts) { target.addEventListener(type, fn, opts); __vlcListeners.push([target, type, fn, opts]); };
  var __vlcTimeout = function (fn, ms) { var id = setTimeout(fn, ms); __vlcTimers.push(id); return id; };
  var V = window.VLC, D = window.VLC_D, CFG = window.VLC_CFG || {}, KEY = 'ecovanlife_vanlife_v1';
  if (CFG.fuel) {
    if (+CFG.fuel.diesel > 0) D.params.fuelDiesel.v = +CFG.fuel.diesel;
    if (+CFG.fuel.e10 > 0) D.params.fuelE10.v = +CFG.fuel.e10;
  }
  var $ = function (id) { return document.getElementById(id); };
  var ui = { mode: 'real', period: null, pp: false, open: {}, answered: false, view: 'trip' };
  var s = load(), res, firstShown = false;

  function load() {
    var hs = location.hash, h = hs.match(/[#&]b=([^&]+)/);
    if (h) {
      var d = V.decode(h[1]);
      if (d) {
        var pm = hs.match(/[#&]p=(night|week|month|year|stay)/), mm = hs.match(/[#&]m=(real|cash)/), qm = hs.match(/[#&]pp=([01])/), vm = hs.match(/[#&]v=(trip|full)/);
        ui.period = pm ? pm[1] : null; ui.mode = mm ? mm[1] : 'real'; ui.pp = qm ? qm[1] === '1' : false; ui.view = vm ? vm[1] : 'trip'; ui.answered = true;
        d.fuelPrice = V.ownFuelPrice(d.fuelPrice);
        return d;
      }
    }
    try { var j = JSON.parse(localStorage.getItem(KEY) || 'null'); if (j && j.s) { if (j.ui) { ui.mode = j.ui.mode || 'real'; ui.period = j.ui.period || null; ui.pp = !!j.ui.pp; ui.answered = !!j.ui.answered; ui.view = j.ui.view === 'full' ? 'full' : 'trip'; ui.done = !!j.ui.done; } var st = Object.assign(V.defaultState(), j.s); st.fuelPrice = V.ownFuelPrice(st.fuelPrice); return st; } } catch (e) {}
    return V.defaultState();
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify({ s: s, ui: { mode: ui.mode, period: ui.period, pp: ui.pp, answered: ui.answered, view: ui.view, done: !!ui.done }, t: Date.now() })); } catch (e) {} }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  /* Un seul arrondi partout : l’euro (et le centime pour les montants par jour, c2). */
  function eur(n) {
    var r = Math.round(n);
    return r.toLocaleString('fr-FR') + '\u00a0€';
  }
  /** V7.2 : un total « ≈ » de 1 000 € ou plus est arrondi à la dizaine (≈ 1 150 €, pas 1 151) ; le détail garde l’addition exacte (eur). */
  function eurA(n) { var r = Math.round(n); if (Math.abs(r) >= 1000) r = Math.round(n / 10) * 10; return r.toLocaleString('fr-FR') + '\u00a0€'; }
  /** Virgule française dans les champs : 17,5 (et non 17.5). */
  function frv(v) { return v == null || v === '' ? '' : String(v).replace('.', ','); }
  function frp(v) { return typeof v === 'number' ? (Math.round(v * 100) / 100).toLocaleString('fr-FR', { useGrouping: false }) : v; }
  function pct(x) { return Math.round(x * 100) + '\u00a0%'; }
  function src(id) { return D.sources[id] || D.sources.est; }
  function srcLink(id, txt) {
    var o = src(id);
    return o.u ? '<a href="' + esc(o.u) + '" target="_blank" rel="noopener nofollow">' + esc(txt || o.t) + '</a> (' + esc(o.d) + ')' : esc(o.t);
  }
  function info(id) { var o = src(id); return '<a class="i" href="' + esc(o.u || '#srcs') + '" target="_blank" rel="noopener nofollow" title="' + esc(o.t + ' — ' + o.d) + '" aria-label="Source : ' + esc(o.t) + '">i</a>'; }
  /* Deux familles d’unités : le voyage (nuit, semaine, séjour) et la possession (mois moyen, an). */
  function periodsFor() { return s.acq === 'rent' ? ['stay', 'week', 'night'] : ['month', 'week', 'night', 'year']; }
  function period() {
    var p = ui.period, ok = periodsFor();
    if (p === 'stay' && s.acq !== 'rent') p = 'year';
    if ((p === 'month' || p === 'year') && s.acq === 'rent') p = 'stay';
    return ok.indexOf(p) >= 0 ? p : (s.acq === 'rent' ? 'stay' : 'month');
  }
  /* Deux vues : « dépenses du voyage » (défaut : ce que coûte un jour sur la route, le véhicule compté à part à l’année)
     et « coût complet par nuit » (sur option : frais du véhicule répartis sur les nuits de voyage). */
  function trip() { return ui.view !== 'full' && !res.x.rent; }
  function HA(m) { return trip() ? res.tot.trip : res.tot[m || ui.mode]; }
  var PLF = { night: 'par nuit de voyage, coût complet', week: 'par semaine de voyage, coût complet', month: 'par mois sur la route, coût complet', year: 'par an, coût complet', stay: 'pour le séjour' };
  var PLT = { night: 'par jour de voyage', week: 'par semaine de voyage', month: 'par mois sur la route', year: 'de dépenses de voyage par an', stay: 'pour le séjour' };
  function pl(p) { return (trip() ? PLT : PLF)[p]; }
  var PC = { night: 'Nuit', week: 'Semaine', month: 'Mois', year: 'An', stay: 'Séjour' };
  /* Libellés en clair : « Dépenses du voyage par mois, pour 2 personnes », « Coût de possession du van par an ». */
  var NOUN = { van: 'du van', fourgon: 'du fourgon', profile: 'du camping-car', capucine: 'du camping-car', integral: 'du camping-car', camion: 'du camion', bus: 'du bus' };
  function noun() { return NOUN[s.veh] || 'du véhicule'; }
  function who() { return ui.pp ? 'par personne' : 'pour ' + res.x.pers + (res.x.pers > 1 ? ' personnes' : ' personne'); }
  var PLAB = { month: 'par mois sur la route', week: 'par semaine', night: 'par jour', year: 'sur l’année', stay: 'pour le séjour' };
  function headLabel(p) {
    var x = res.x;
    if (x.rent) return 'Location et dépenses du voyage ' + (p === 'stay' ? 'pour le séjour (' + x.days + ' jours)' : p === 'week' ? 'par semaine' : 'par jour') + ', ' + who();
    if (trip() && p === 'night') return 'Tout compris par jour de voyage, ' + who();
    if (trip()) return 'Dépenses du voyage ' + (p === 'month' ? 'par mois' : p === 'week' ? 'par semaine sur la route' : 'sur l’année (' + x.days + ' jours)') + ', ' + who();
    return 'Coût complet (voyage + ' + noun().replace(/^du /, '') + ') ' + (p === 'month' ? 'par mois sur la route' : p === 'week' ? 'par semaine de voyage' : p === 'night' ? 'par nuit de voyage' : 'par an') + ', ' + who();
  }
  function yr() { return s.acq === 'rent' ? '\u00a0le séjour' : '/an'; }
  function factor(p, full) {
    var x = res.x, k = V.periodFactor(x, p);   // même règle dans les deux vues : mois = jour × 30,4 sur la route
    return ui.pp ? k / x.pers : k;
  }

  var Q = {
    acq: [['paid', 'Payé', 'déjà à moi, sans mensualité'], ['cash', 'J’achète comptant', ''], ['loan', 'Crédit', 'en cours ou à venir'], ['rent', 'Je loue', 'prix par jour ou par semaine']],
    style: Object.keys(D.params.styles.v).map(function (k) { var o = D.params.styles.v[k], DSC = { eco: 'cuisine, nuits surtout gratuites, petites étapes', moy: 'quelques campings et sorties', conf: 'campings, restaurants, grandes étapes' }; return [k, o.label, DSC[k]]; }),
    veh: Object.keys(D.vehicles).map(function (k) { return [k, D.vehicles[k].label, D.vehicles[k].l100.toLocaleString('fr-FR') + ' L/100'] }),
    rhy: Object.keys(D.rhythms).map(function (k) { return [k, D.rhythms[k].label, D.rhythms[k].days + ' jours/an'] }),
    pace: [['auto', 'Selon la durée', '…'], ['pose', 'Posé', '≈ ' + Math.round(D.params.paceKmDay.v.pose) + '\u00a0km/jour'], ['itin', 'Itinérant', '≈ ' + Math.round(D.params.paceKmDay.v.itin) + '\u00a0km/jour'], ['long', 'Longues étapes', '≈ ' + Math.round(D.params.paceKmDay.v.long) + '\u00a0km/jour']]
  };
  var AGES = D.params.ageBuckets.v, AGL = ['Moins de 5 ans', '5 à 10 ans', '10 à 20 ans', 'Plus de 20 ans'];
  function bucketOf(a) { return a < 5 ? 0 : a < 10 ? 1 : a < 20 ? 2 : 3; }
  function renderAge() {
    var rent = s.acq === 'rent', n = rent ? 1 : 2;
    $('q3').innerHTML = (rent ? 3 : 4) + '. Combien de temps par an&nbsp;?'; $('q5').innerHTML = (rent ? 4 : 5) + '. Votre façon de voyager&nbsp;?';
    renderFin();
    $('qage').hidden = rent; if (rent) return;
    $('q1b').innerHTML = '3. ' + (s.acq === 'paid' ? 'Il a quel âge&nbsp;?' : 'Quel âge a le véhicule acheté&nbsp;?');
    var ages = $('ages'), b = bucketOf(s.age);
    if (!ages.firstChild) ages.innerHTML = AGES.map(function (a, i) { return '<button type="button" class="opt" data-age="' + a + '" aria-pressed="false">' + AGL[i] + '</button>'; }).join('');
    ages.querySelectorAll('.opt').forEach(function (el, i) { el.setAttribute('aria-pressed', i === b); });
    var k = s.acq === 'paid' ? 'value' : 'price', qv = $('qval');
    if (qv.getAttribute('data-k') !== k) {
      qv.setAttribute('data-k', k);
      qv.innerHTML = '<label><span>' + (k === 'value' ? 'Sa valeur aujourd’hui (€)' : 'Prix d’achat (€)') + info(k === 'value' ? 'lmdcc_occasion' : 'lmdcc_prix') + '</span><input type="text" inputmode="decimal" autocomplete="off" min="0" step="any" data-f="' + k + '"></label><p class="lead" id="qvn" style="margin:0;align-self:end"></p>';
    }
    var inp = qv.querySelector('input'), vi = V.valueInfo(s.veh, s.age, D), need = res.x.needPrice;
    inp.placeholder = need ? 'obligatoire à partir de 10 ans' : Math.round(res.x.value).toLocaleString('fr-FR') + ' (estimation)';
    if (document.activeElement !== inp) inp.value = frv(s[k]);
    inp.classList.toggle('req', !!need); inp.required = !!need;
    var note = s[k] != null ? 'Valeur saisie, conservée si vous changez l’âge.' : need ? 'Indiquez le prix payé : à cet âge, il dépend surtout de l’état.' : 'Vide = estimation selon l’âge et le prix neuf médian.';
    if (vi && s[k] == null) note += ' ' + (vi.cap != null ? 'Plafonnée à ' + eur(vi.cap) + ' (milieu « bon état »). ' : 'Estimation à vérifier&nbsp;: ') + eur(vi.lo) + ' à ' + eur(vi.hi) + ' selon l’état (' + esc(vi.txt) + ') ' + info(vi.src);
    $('qvn').innerHTML = note;
  }
  /* Financement : mensualité d’un crédit en cours, prix d’une location */
  function renderFin() {
    var el = $('qfin'), a = s.acq, k = a === 'loan' ? 'loan' : a === 'rent' ? 'rent' : '';
    if (el.getAttribute('data-k') !== k) {
      el.setAttribute('data-k', k);
      el.innerHTML = k === 'loan' ? '<label><span>Mensualité de votre crédit (€/mois)</span><input type="text" inputmode="decimal" autocomplete="off" min="0" step="any" data-f="loanMonthly"></label><label><span>Mois restants (facultatif)</span><input type="text" inputmode="numeric" autocomplete="off" min="0" step="1" data-f="loanLeft"></label><p class="lead" id="qfinn" style="grid-column:1/-1;margin:0"></p>'
        : k === 'rent' ? '<label><span>Prix de la location (€)</span><input type="text" inputmode="decimal" autocomplete="off" min="0" step="any" data-f="rentPrice"></label><label><span>Ce prix est</span><select data-f="rentUnit"><option value="day">par jour</option><option value="week">par semaine</option></select></label><p class="lead" id="qfinn" style="grid-column:1/-1;margin:0"></p>' : '';
    }
    el.hidden = !k; if (!k) return;
    el.querySelectorAll('input[data-f]').forEach(function (i) { var f = i.getAttribute('data-f'); if (document.activeElement !== i) i.value = frv(s[f]); i.placeholder = f === 'rentPrice' ? (s.rentUnit === 'week' ? res.x.v.rentDay * 7 : res.x.v.rentDay) + ' (prix moyen)' : f === 'loanLeft' ? 'inconnu' : 'vide = crédit simulé'; });
    var sel = el.querySelector('select'); if (sel) sel.value = s.rentUnit === 'week' ? 'week' : 'day';
    $('qfinn').textContent = k === 'loan' ? (s.loanMonthly ? 'Crédit en cours : la mensualité sort du compte ; la décote et les intérêts (estimés) forment le coût réel.' : 'Vide : crédit simulé sur le prix d’achat (taux et durée moyens d’occasion).') : 'Sans entretien ni assurance annuelle à votre charge : ils sont dans le prix. Rachat de franchise compté en plus.';
  }
  function renderPeriods() {
    var p = period(), ps = periodsFor(), el = $('periods'), key = ps.join(',');
    if (el.getAttribute('data-k') !== key) {
      el.setAttribute('data-k', key);
      el.innerHTML = ps.map(function (k) {
        return '<button type="button" class="chip" data-period="' + k + '" aria-pressed="false">' + PC[k] + '</button>';
      }).join('');
    }
    el.querySelectorAll('[data-period]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-period') === p); if (b.getAttribute('data-period') === 'night') b.textContent = trip() || res.x.rent ? 'Jour' : 'Nuit'; });
  }  function renderQ() {
    var kf = !!(res.known && res.known.on && res.known.typed.fuel), pn = $('qpacen');
    if (pn) { pn.hidden = !kf; pn.textContent = kf ? 'Carburant saisi (« Je connais mes chiffres ») : le rythme de route ne change plus le carburant ni les kilomètres (≈ ' + Math.round(res.x.km / res.x.days) + '\u00a0km/jour, déduits de vos ' + c2(res.known.k.fuel) + '/jour). Il ne change plus que la part d’autoroute, donc les péages.' : ''; }
    document.querySelectorAll('[data-q]').forEach(function (el) {
      var q = el.getAttribute('data-q');
      if (!el.firstChild) el.innerHTML = Q[q].map(function (o) {
        return '<button type="button" class="opt" data-v="' + o[0] + '" aria-pressed="false">' + esc(o[1]) + (o[2] ? '<small>' + esc(o[2]) + '</small>' : '') + '</button>';
      }).join('');
      el.querySelectorAll('.opt').forEach(function (b) {
        var v = b.getAttribute('data-v'), off = q === 'rhy' && v === 'full' && s.acq === 'rent';
        b.setAttribute('aria-pressed', q === 'pace' ? (s.pace || 'auto') === v : s[q] === v); b.disabled = off;
        if (q === 'pace' && v === 'auto') b.querySelector('small').textContent = kf ? 'km déduits du carburant' : s.kmYear != null ? 'km/an saisis' : '≈ ' + Math.round(V.kmPerDayFor(res.x.days, D, null, res.x.style)) + '\u00a0km/jour ici';
        if (q === 'rhy' && v === 'full') b.querySelector('small').textContent = off ? 'pas en location' : D.rhythms.full.days + ' jours/an';
      });
    });
  }  __vlcAdd(document, 'click', function (e) {
    var b = e.target.closest('[data-q] .opt');
    if (b) {
      var q = b.parentNode.getAttribute('data-q'), v = b.getAttribute('data-v');
      s[q] = q === 'pace' && v === 'auto' ? null : v; ui.answered = true; if (q === 'style') ui.done = true;
      if (q === 'pace') s.kmYear = null;
      if (q === 'rhy') { s.days = null; s.kmYear = null; s.free = s.aire = s.high = s.winter = null; }
      if (q === 'style') { s.free = s.aire = null; s.incLeisure = null; }
      if (q === 'acq') { s.incDepr = null; }
      if (b.disabled) return;
      if (q === 'acq' && v === 'rent' && s.rhy === 'full') { s.rhy = 'm13'; s.days = null; s.kmYear = null; toast('Location : rythme passé à « 1 à 3 mois »'); }
      update(true);
    }
    var ag = e.target.closest('[data-age]'); if (ag) { s.age = +ag.getAttribute('data-age'); ui.answered = true; update(true); }
    var p = e.target.closest('[data-period]'); if (p) { ui.period = p.getAttribute('data-period'); update(); }
    var m = e.target.closest('[data-mode]'); if (m) { ui.mode = m.getAttribute('data-mode'); update(); }
    var vw = e.target.closest('[data-view]'); if (vw) { ui.view = vw.getAttribute('data-view'); update(); }
    var bar = e.target.closest('.bar'); if (bar) { var id = bar.getAttribute('data-id'); ui.open[id] = !ui.open[id]; renderBars(); }
  });
  $('pm').onclick = function () { ui.answered = true; s.pers = Math.max(1, s.pers - 1); update(true); };
  $('pp').onclick = function () { ui.answered = true; s.pers = Math.min(8, s.pers + 1); update(true); };
  $('pp1').onclick = function () { ui.pp = !ui.pp; update(); };

  /** Référence « tout compris » : voyage par jour + frais du véhicule (et vie à l’année) ÷ 365, montants au centime,
   *  total = somme des deux montants affichés. */
  /** Chiffres de référence, calculés UNE fois et repris partout (bandeau, détail, encadré, tuiles, image) :
   *  par jour = somme des postes arrondis au centime ; par an = somme des postes arrondis à l’euro ; totaux = sommes des parties affichées. */
  function r2(n) { return Math.round(n * 100) / 100; }
  function fig() { return V.figures(res, ui.pp ? res.x.pers : 1, ui.mode); }
  function ownWord(f) { return f.life ? 'frais du véhicule et vie à l’année' : 'véhicule'; }
  function tcParts() { var f = fig(); return { trip: f.tripDay, ownYear: f.ownY, own: f.ownDay, tot: f.tcDay, life: f.life }; }
  function tcLine(tc) {
    return 'Tout compris ≈ ' + c2(tc.tot) + ' par jour de voyage' + (ui.pp ? ', par personne' : '') + ' (voyage ' + c2(tc.trip) + ' + ' + (tc.life ? 'frais du véhicule et vie à l’année ' : 'véhicule ') + eur(tc.ownYear) + '/an ÷ 365 = ' + c2(tc.own) + ')';
  }
  function tcHtml(tc) { var s0 = tcLine(tc), i = s0.indexOf(' ('); return esc(s0.slice(0, i)) + '<span class="tcd">' + esc(s0.slice(i)) + '</span>'; }
  function tcOn() { return trip() && !res.x.rent && period() === 'night'; }
  function renderTop() {
    var p = period(), x = res.x, d = ui.pp ? x.pers : 1, tv = trip(), need = x.needPrice;
    var tc = tcParts();
    var F = fig(), TK = { month: Math.min(30.4, x.nights), week: 7, year: x.days, stay: x.days };
    var amt = function (q) { if (tv && !x.rent) return q === 'night' ? tc.tot : F.tripDay * TK[q]; return q === 'night' ? HA() / d / x.nights : q === 'week' ? HA() / d / x.nights * 7 : q === 'stay' ? HA() / d : HA() * factor(q); };
    $('tot').textContent = need ? 'Prix d’achat ?' : tv && !x.rent && p === 'night' ? c2(tc.tot) : '≈ ' + eurA(amt(p));
    $('totl').textContent = need ? 'saisissez-le à la question 3 (obligatoire à partir de 10 ans)' : headLabel(p);
    $('tcl').hidden = need || x.rent; $('tcl').innerHTML = x.rent ? '' : tv && p === 'night' ? '<span class="tcd">' + esc(tcLine(tc).replace(/^[^(]*/, '')) + '</span>' : tcHtml(tc); $('tcl').classList.toggle('dup', tv && p === 'night');
    var kon = res.known && res.known.on; $('knb').hidden = !kon || need;
    renderPeriods();
    $('ex').hidden = ui.answered;
    var others = periodsFor().filter(function (q) { return q !== p && q !== 'year'; });
    var PL2 = function (q) { if (q === 'night') return tv && !x.rent ? 'de voyage par jour' : x.rent ? 'par jour' : 'par nuit'; return (tv && !x.rent && p === 'night' ? 'de voyage ' : '') + PLAB[q]; };
    $('tot2').textContent = need ? '' : 'soit ' + others.map(function (q) { return '≈ ' + eurA(q === 'night' && tv && !x.rent ? F.tripDay : amt(q)) + ' ' + PL2(q); }).join(' · ');
    var pd = HA() / d / x.nights, U = tv || x.rent ? 'jour' : 'nuit';
    if (!need && tcOn()) $('expl').textContent = headLabel(p) + ' : ' + c2(tc.trip) + ' de voyage + ' + c2(tc.own) + ' de ' + (tc.life ? 'frais du véhicule et vie à l’année' : 'véhicule') + ' (' + eur(tc.ownYear) + '/an ÷ 365) = ' + c2(tc.tot) + '.';
    else $('expl').textContent = need ? '' : headLabel(p) + ' : ≈ ' + pd.toLocaleString('fr-FR', { maximumFractionDigits: 2 }) + '\u00a0€/' + U + (p === 'month' ? ' × ' + (x.nights < 30.4 ? x.nights + ' ' + U + 's (vous partez moins d’un mois)' : '30,4 ' + U + 's') : p === 'week' ? ' × 7' : p === 'year' ? ' × ' + x.nights + ' ' + U + 's' : p === 'stay' ? ' × ' + x.days + ' jours' : '') + (p !== 'night' ? ' ≈ ' + eurA(amt(p)) : '') + '.';
    var ownl = $('ownl'), all = $('allin'), cash = ui.mode === 'cash' ? ' (sorti du compte)' : '', ppx = ui.pp ? ', par personne' : '', nn = noun().replace(/^du /, '');
    ownl.hidden = true; ownl.innerHTML = '';
    all.hidden = need || x.rent;
    var veh = F.fixedY >= 1 ? 'Coût de possession ' + noun() + cash + ' ≈ <strong>' + eurA(F.fixedY) + '/an</strong>' + (F.life ? ' + vie à l’année ≈ ' + eurA(F.lifeY) + '/an' : '') + (tv ? ', même à l’arrêt' : ', inclus ici, réparti sur ' + x.nights + ' nuits') : '';
    all.innerHTML = (veh ? veh + ' · ' : '') + (x.full ? 'Tout compris par mois (voyage + ' + nn + (F.life ? ' + vie à l’année' : '') + ')' + ppx + ' ≈ <strong>' + eurA(F.totMonth) + '</strong> <small>(' + eur(F.totY) + '/an ÷ 12)</small>'
      : 'Total sur l’année (voyage + ' + nn + ')' + ppx + ' ≈ <strong>' + eurA(F.totY) + '</strong> <small>soit ≈ ' + eurA(F.totMonth) + '/mois lissé sur 12 mois (vous roulez ' + x.days + ' jours)</small>');
    $('views').hidden = x.rent;
    if ($('viewnote')) $('viewnote').hidden = x.rent;
    document.querySelectorAll('[data-view]').forEach(function (b) { b.setAttribute('aria-pressed', (b.getAttribute('data-view') === 'trip') === tv); });
    var ex = V.extraVsHome(res, ui.mode);
    var lt = loanTxt(), ln = res.x.loan; $('loanl').hidden = need || ui.mode !== 'cash' || !ln;
    $('loanl').innerHTML = ln ? 'Dont crédit ≈ ' + eurA(ln.monthly) + '/mois pendant ' + yrs(ln.years) + ' · <a href="#loand" id="loango">voir le détail&nbsp;↓</a>' : '';
    $('loand').hidden = need || !ln; $('loand').innerHTML = ln ? '<strong>Crédit&nbsp;:</strong> ' + esc(lt.replace(/^dont mensualité de crédit/, 'mensualité')) + '.' : '';
    $('howtop').hidden = need; $('howb').innerHTML = need ? '' : howHtml();
    var vh = V.vsHome(res, s, D);
    $('extra').hidden = need;
    $('extra').innerHTML = vh.full
      ? (vh.vanCheaper
        ? 'À l’année, ce budget van (tout compris, courses incluses) est ≈ <strong>' + eurA(-vh.diffMonth) + '/mois moins cher</strong> qu’un T2 + ' + vh.cars + ' voiture' + (vh.cars > 1 ? 's' : '') + ' (loyer, charges, énergie, eau, box, entretien — hors courses).'
        : 'À l’année, ce budget van reste ≈ <strong>' + eurA(vh.diffMonth) + '/mois plus cher</strong> qu’un T2 + ' + vh.cars + ' voiture' + (vh.cars > 1 ? 's' : '') + ' (loyer, charges, énergie, eau, box).')
      : 'Tant que vous gardez le logement, loyer, charges, box et voitures <strong>continuent</strong>. Le van s’ajoute (≈ ' + eurA(ex.year / d) + yr() + ' de route hors courses). Comparaison « à la place du logement » plus bas.';
    document.querySelectorAll('[data-mode]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-mode') === ui.mode); });
    $('pers').textContent = s.pers + (s.pers > 1 ? ' voyageurs' : ' voyageur');
    $('pp1').setAttribute('aria-pressed', ui.pp);
    $('share').setAttribute('data-url', shareUrl());
  }
  function perKmList() {
    var has = function (id) { return res.lines.some(function (l) { return l.id === id && l.real > 0.5; }); }, w = ['carburant' + (res.x.kmKnown ? ' saisi' : '')];
    if (has('toll')) w.push('péages'); if (res.x.rent) w.push('km en plus'); if (has('reserve')) w.push('réserve pannes');
    return w.join(', ');
  }
  function renderTiles() {
    var x = res.x, m = ui.mode, h = [];
    var ex = V.extraVsHome(res, m), one = V.oneMoreNight(res, D), dv = ui.pp ? x.pers : 1;
    var U = trip() || x.rent ? 'jour' : 'nuit', P1 = ui.pp ? ', par personne' : ', pour ' + x.pers;
    var vh = V.vsHome(res, s, D);
    if (x.full) h.push([vh.vanCheaper ? '− ' + eurA(-vh.diffMonth) + '/mois' : '+' + eurA(vh.diffMonth) + '/mois', '<strong>Vanlife à l’année vs T2 + ' + vh.cars + ' voiture' + (vh.cars > 1 ? 's' : '') + '</strong>' + P1 + '&nbsp;: loyer, charges, électricité, chauffage, eau, box, entretien, voitures, <em>et les mêmes courses</em>. Van ≈ ' + eurA(vh.vanAllMonth) + '/mois · logement ≈ ' + eurA(vh.homeAllMonth) + '/mois.', 'hl']);
    else h.push(['≈ ' + eurA(ex.year / 12 / dv) + '/mois', '<strong>Le van s’ajoute au logement</strong>' + P1 + '&nbsp;: loyer, charges, box et voitures restent. Ici seulement la route (sans courses ni loisirs). ≈ ' + eurA(ex.year / dv) + yr() + '. Voir la comparaison complète plus bas.', 'hl']);
    h.push(['≈ ' + eurA(one.site / dv) + ' + ' + eur(one.per100 / dv) + '/100\u00a0km', '<strong>Une nuit de plus</strong>' + P1 + '&nbsp;: sur place (sans les courses), plus ' + eur(one.per100 / dv) + ' par 100\u00a0km de route (' + perKmList() + ')']);
    var F = fig();
    if (!x.rent) h.push(['≈ ' + eurA(F.ownY) + '/an', '<strong>Coût de possession ' + noun() + (F.life ? ' et vie à l’année' : '') + '</strong>' + P1 + '&nbsp;: ≈ ' + eurA(F.ownMonth) + '/mois, ' + c2(F.ownDay) + '/jour sur 365 jours (≈ ' + eurA(res.idleMonth(m) / dv) + '/mois même quand il ne roule pas)']);
    h.push([trip() ? '≈ ' + eurA(res.tot[m] / x.nights / dv) + '/nuit' : '≈ ' + eurA(res.tot.trip / x.nights / dv) + '/jour', (trip() ? '<strong>Coût complet par nuit de voyage</strong>' + P1 + '&nbsp;: voyage + ' + noun().replace(/^du /, '') + ' réparti sur ' + x.nights + ' nuits' : '<strong>Dépenses du voyage par jour</strong>' + P1 + ', sans les frais du véhicule')]);
    if (x.km) h.push([(res.tot[m] / x.km).toLocaleString('fr-FR', { maximumFractionDigits: 2 }) + '\u00a0€/km', '<strong>Coût complet par kilomètre</strong>, pour ' + Math.round(x.km).toLocaleString('fr-FR') + (x.rent ? '\u00a0km pendant le séjour' : '\u00a0km par an') + (x.kmKnown ? ' (déduits de votre carburant : ≈ ' + Math.round(x.km / x.days) + '\u00a0km par jour, estimation)' : x.kmDefault ? ' (estimés : ' + Math.round(x.km / x.days) + '\u00a0km par jour de voyage)' : '')]);
    h.push(['≈ ' + (res.co2 / 1000).toLocaleString('fr-FR', { maximumFractionDigits: 1 }) + '\u00a0t CO₂', '<strong>CO₂ par an</strong>, carburant brûlé (' + Math.round(res.liters).toLocaleString('fr-FR') + ' L' + (x.kmKnown ? ', déduits de votre carburant saisi : ≈ ' + Math.round(x.km / x.days) + '\u00a0km par jour, estimation' : '') + ') ' + info('ademe')]);
    if (!x.rent) h.push(['≈ ' + eurA(res.resale), '<strong>Valeur de revente estimée</strong> dans ' + x.keep + ' an' + (x.keep > 1 ? 's' : '') + ' (durée de détention, réglable)']);
    $('tiles').hidden = !!x.needPrice;
    $('tiles').innerHTML = h.map(function (t) { return '<div class="tile' + (t[2] ? ' ' + t[2] : '') + '"><b>' + t[0] + '</b><span>' + t[1] + '</span>' + (t[3] || '') + '</div>'; }).join('');
    var n = [];
    if (x.needPrice) n.push('<div class="note"><strong>Prix d’achat obligatoire&nbsp;:</strong> à partir de 10 ans, la valeur dépend surtout de l’état. Les chiffres ci-dessous utilisent une estimation en attendant.</div>');
    if (res.critair) n.push('<div class="note"><strong>Crit’Air&nbsp;:</strong> ' + (res.critair === 'maybe' ? 'si votre diesel date d’avant 2011, il' : 'à cet âge, un diesel') + ' est classé Crit’Air&nbsp;3 ou plus. Lyon verbalise déjà, Paris à partir de 2027 et d’autres ZFE suivent. Vérifiez votre trajet ' + info('zfe') + '.</div>');
    if (s.rhy === 'full') {
      var rw = V.runway(res, +s.savings || 0, +s.income || 0);
      n.push('<div class="note ok"><strong>Autonomie&nbsp;:</strong> ' + (s.savings || s.income ? (rw.months === Infinity ? 'vos revenus couvrent le budget (≈ ' + eurA(rw.monthly) + '/mois sortis du compte), il reste ≈ ' + eurA(rw.surplus) + '/mois' + (x.loan ? ', ' + loanTxt() : '') + '.' : 'avec ' + eur(+s.savings || 0, 1) + ' d’épargne et ' + eur(+s.income || 0, 1) + '/mois de revenus, vous tenez ≈ <strong>' + Math.floor(rw.months) + ' mois</strong> (≈ ' + eurA(rw.monthly) + '/mois sortis du compte' + (x.loan ? ', ' + loanTxt() : '') + ').') : 'indiquez votre épargne et vos revenus dans «&nbsp;Affiner&nbsp;» pour savoir combien de mois vous tenez.') + '</div>');
    }
    if (x.rent) n.push('<div class="note ok">En location, pas d’assurance, de décote ni d’entretien à votre charge&nbsp;: ils sont dans le prix. Franchise rachetée comptée.</div>');
    $('notes').innerHTML = n.join('');
  }

  /** « dont mensualité de crédit ≈ X €/mois pendant N mois (Y ans), ≈ Z € d’intérêts au total » */
  function yrs(y) { return y.toLocaleString('fr-FR', { maximumFractionDigits: 1 }) + '\u00a0an' + (y >= 2 ? 's' : ''); }
  function loanTxt() {
    var l = res.x.loan; if (!l) return '';
    var t = 'dont mensualité de crédit ≈ ' + eurA(l.monthly) + '/mois pendant ' + l.months + ' mois (' + (l.years).toLocaleString('fr-FR', { maximumFractionDigits: 1 }) + ' ans), ≈ ' + eurA(l.interest) + ' d’intérêts au total';
    if (res.x.loanRemain > 0) t += ' ; à la revente dans ' + res.x.keep + ' an' + (res.x.keep > 1 ? 's' : '') + ', il resterait ≈ ' + eurA(res.x.loanRemain) + ' à rembourser pour une valeur estimée à ≈ ' + eurA(res.x.resale);
    return t;
  }
  function whyReal() {
    var N = { depr: 'la décote', conv: 'l’aménagement amorti', interest: 'les intérêts' }, w = res.lines.filter(function (l) { return l.real - l.cash > 0.5 && N[l.id]; }).map(function (l) { return N[l.id]; });
    if (!w.length) return 'certains postes ne sortent pas du compte';
    return (w.length > 1 ? w.slice(0, -1).join(', ') + ' et ' + w[w.length - 1] + ' ne sortent' : w[0] + ' ne sort') + ' pas du compte';
  }
  /** « Comment ce chiffre est calculé ? » : coût complet − ce qui est payé de toute façon = surcoût, × nuits. */
  /* Vue « dépenses du voyage » : chaque poste avec son calcul par jour, l’addition, puis le véhicule à part. */
  function c2(n) { return n.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €'; }
  function tripHow() {
    var x = res.x, m = ui.mode, r = function (l, v, c) { return '<tr' + (c ? ' class="' + c + '"' : '') + '><td>' + l + '</td><td>' + v + '</td></tr>'; };
    var vs = res.lines.filter(function (l) { return l.group === 'variable' && l.real > 0.005; }).sort(function (a, b) { return b.real - a.real; });
    var tot = 0, h = '<table class="howt"><tbody>', F = fig();
    vs.forEach(function (l) { var v = r2(l.real / x.days); tot += v; var t = (l.fd || l.label).replace(/ = [^=]+$/, ''); h += r(esc(t), c2(v) + '/j'); });
    tot = Math.round(tot * 100) / 100;
    h += r('= <strong>Dépenses du voyage par jour, pour ' + x.pers + (x.pers > 1 ? ' personnes' : ' personne') + '</strong>', '<strong>' + c2(tot) + '</strong>', 'sum');
    if (ui.pp) h += r('÷ ' + x.pers + ' = par personne (somme des postes par personne)', c2(F.tripDay) + '/j', 'yr');
    var mo = Math.min(30.4, x.nights);
    h += r('× ' + (mo === 30.4 ? '30,4' : mo) + ' jours = <strong>par mois' + (x.full ? '' : ' sur la route') + '</strong>' + (ui.pp ? ' (par personne)' : ''), eur(F.tripDay * mo), 'yr');
    h += r('× 7 jours = par semaine', eur(F.tripDay * 7), 'yr');
    if (!x.rent) h += r('× ' + x.nights + ' jours = sur l’année', eur(F.tripY), 'yr');
    h += '</tbody></table>';
    var fx = res.lines.filter(function (l) { return l.group !== 'variable' && l[m] > 0.5; }).sort(function (a, b) { return b[m] - a[m]; });
    if (fx.length) {
      var ft = 0, dvh = ui.pp ? x.pers : 1; h += '<table class="howt"><caption>Coût de possession ' + noun() + (res.tot.lifeReal > 0.5 ? ' et vie à l’année' : '') + ', compté à part (par an)</caption><tbody>';
      fx.forEach(function (l) { ft += Math.round(l[m]); h += r(esc(l.label) + (l.inLabel || !l.f ? '' : ' <small>· ' + esc(l.f) + '</small>'), eur(l[m]) + '/an'); });
      h += r('= <strong>Par an</strong>' + (ui.pp ? ' (÷ ' + x.pers + ' : ' + eur(ft / x.pers) + ' par personne)' : ''), '<strong>' + eur(ft) + '</strong>', 'sum');
      h += r('÷ 12 = par mois · ÷ 365 = par jour', eur(ft / 12) + ' · ' + c2(r2(ft / 365)) + (ui.pp ? ' (par personne : ' + c2(F.ownDay) + ')' : ''), 'yr') + '</tbody></table>';
    }
    if (res.excluded.length) h += '<p>Non compté (à cocher dans «&nbsp;Ce qui est compté&nbsp;»)&nbsp;: ' + res.excluded.map(function (l) { return esc(l.label.replace(/ \(.*\)$/, '').toLowerCase()) + ' ≈ ' + eurA(l[m] || l.real || l.cash) + yr(); }).join(', ') + '.</p>';
    return h;
  }
  function howHtml() {
    if (trip() || res.x.rent) return tripHow();
    var dv = ui.pp ? res.x.pers : 1, b = V.extraBreakdown(res, ui.mode, dv, trip() ? 'trip' : 'full'), r = function (l, v, c) { return '<tr' + (c ? ' class="' + c + '"' : '') + '><td>' + l + '</td><td>' + v + '</td></tr>'; };
    var h = '<table class="howt"><tbody>' + r(b.view === 'trip' ? 'Dépenses du voyage pour un jour' + (ui.pp ? ' (par personne)' : '') : 'Coût complet d’une nuit' + (ui.pp ? ' (par personne)' : '') + (ui.mode === 'cash' ? ', ce qui sort du compte' : ', coût réel'), eur(b.full));
    b.items.forEach(function (i) { h += r('− ' + esc(i.label) + ' <small>· ' + i.why + '</small>', (i.approx ? '≈ ' : '') + '− ' + eur(i.v)); });
    var U = b.view === 'trip' ? 'jour' : 'nuit';
    h += r('= <strong>Route en plus (hors courses, déjà payées à la maison)</strong>', '<strong>' + eur(b.sur) + '/' + U + '</strong>', 'sum');
    h += r('× ' + b.nights + ' ' + U + (b.nights > 1 ? 's' : '') + (b.rent ? ' (le séjour)' : ' par an'), eur(b.year) + yr(), 'yr') + '</tbody></table>';
    var has = function (id) { return b.items.some(function (i) { return i.id === id; }); };
    var w = ['vous mangeriez'];
    if (has('leisure')) w.push('sortiriez');
    if (has('pets')) w.push('nourririez votre animal');
    var ART = { insurance: 'l’assurance', depr: 'la décote', service: 'l’entretien', tyres: 'les pneus', ct: 'le contrôle technique', storage: 'le gardiennage', interest: 'les intérêts du crédit', loan: 'les mensualités du crédit', conv: 'l’aménagement' };
    var fl = res.lines.filter(function (l) { return l.group === 'fixed' && l[ui.mode] > 0.5; }).sort(function (a, c) { return c[ui.mode] - a[ui.mode]; }).map(function (l) { return ART[l.id] || ''; });
    var fn = fl.filter(Boolean).slice(0, 4), more = fl.length > fn.length;
    var paid = fn.length ? 'paieriez ' + (fn.length > 1 ? fn.slice(0, -1).join(', ') + (more ? ', ' : ' et ') + fn[fn.length - 1] : fn[0]) + (more ? ' et les autres frais fixes' : '') + ' du véhicule' : '';
    if (paid && b.view !== 'trip') w.push(paid);
    var wt = w.length > 1 ? w.slice(0, -1).join(', ') + ' et ' + w[w.length - 1] : w[0];
    h += '<p>C’est ce que le voyage vous coûte en plus de votre vie normale&nbsp;: ' + wt + (has('life') ? ', ainsi que la mutuelle, la domiciliation et le forfait mobile,' : '') + ' de toute façon.' + (b.view === 'trip' && b.own >= 1 ? ' Les frais du véhicule (' + (fn.length ? fn.map(function (t) { return t.replace(/^(l’|la |le |les )/, ''); }).join(', ') + (more ? '…' : '') : 'assurance, entretien') + '&nbsp;: ≈ ' + eurA(b.own) + '/an) ne sont pas dans ce chiffre&nbsp;: ils sont comptés à part, à l’année.' : '') + ' Le surcoût, c’est ce qui reste&nbsp;: ' + b.kept.map(function (k) { return esc(k.label.replace(/ \(.*\)$/, '')).toLowerCase() + ' ≈ ' + eurA(k.v); }).join(', ') + ' par ' + U + (b.kept.reduce(function (a, k) { return a + k.v; }, 0) !== b.sur ? ' (arrondis)' : '') + '.</p>';
    return h;
  }
  /** Unité affichée à côté de chaque montant : « /mois sur la route », « /semaine », « /jour » ou « /nuit », « /an ». */
  function suf(p) { return p === 'month' ? '/mois sur la route' : p === 'week' ? '/semaine' : p === 'night' ? (trip() || res.x.rent ? '/jour' : '/nuit') : p === 'stay' ? ' (séjour)' : '/an'; }
  function sorted() { var m = ui.mode; return res.lines.filter(function (l) { return l[m] > 0.5 || (l.keep0 && m === 'real'); }).sort(function (a, b) { return b[m] - a[m]; }); }
  var GLT = { variable: 'Dépenses du voyage (quand vous partez)', fixed: 'Véhicule, à l’année (même à l’arrêt)', life: 'Vie à l’année (payés aussi en appartement)' };
  var GL = { fixed: 'Frais fixes (même à l’arrêt)', variable: 'Frais variables (quand vous roulez)', life: 'Vie à l’année (payés aussi en appartement)' };
  function renderBars() {
    var m = ui.mode, p = period(), f0 = factor(p), all = sorted(), max = all.length ? all[0][m] : 1, rank = {};
    all.slice(0, 3).forEach(function (l, i) { rank[l.id] = i + 1; });
    $('hbl').textContent = (trip() ? 'Dépenses du voyage ' + pl(p) + ', véhicule par an' : 'Montants ' + pl(p)) + (ui.pp ? ', par personne' : '') + '. Touchez un poste pour voir le calcul, la source et une astuce.';
    $('bars').innerHTML = ['fixed', 'variable', 'life'].map(function (g) {
      var ls = all.filter(function (l) { return l.group === g; }); if (!ls.length) return '';
      var yrg = trip() && g !== 'variable', f = yrg ? (ui.pp ? 1 / res.x.pers : 1) : f0, su = yrg ? '/an' : suf(p), sum = ls.reduce(function (a, l) { return a + Math.round(l[m] * f); }, 0);
      return '<div class="grp"><h3><span>' + (trip() || res.x.rent ? GLT[g] : GL[g]) + '</span><span>' + eur(sum) + su + (yrg ? ' <small>' + c2(r2(sum / 365)) + '/jour sur 365 j</small>' : '') + '</span></h3>' + ls.map(function (l) {
        var w = Math.max(1, l[m] / max * 100), o = ui.open[l.id];
        var lk = l.link ? '<p><a href="' + l.link + '">Simulateur EcoVanLife lié →</a></p>' : '';
        return '<button class="bar ' + (g === 'variable' ? 'var' : g) + '" data-id="' + l.id + '" aria-expanded="' + !!o + '"><span class="h"><span>' + esc(l.label) + (rank[l.id] ? '<span class="badge">Poste n°' + rank[l.id] + '</span>' : '') + (l.est ? '<span class="est">estimation</span>' : '') + '</span><span class="v">' + eur(l[m] * f) + su + '</span></span><span class="calc">' + esc(g === 'variable' ? (l.fd || '') : (l.fy || l.f || '')) + '</span>' +
          '<svg viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true"><rect class="bgr" width="100" height="10" rx="3"/><rect class="f" width="' + w.toFixed(1) + '" height="10" rx="3"/></svg></button>' +
          (o ? '<div class="det"><p><strong>Calcul&nbsp;:</strong> ' + esc(l.f || '') + ' = ' + eur(l[m]) + yr() + '</p>' + (l.hidden ? '<p>' + esc(l.hidden) + '</p>' : '') + (l.warn ? '<p>⚠ ' + esc(l.warn) + '</p>' : '') + (l.tip ? '<p><strong>Astuce&nbsp;:</strong> ' + esc(l.tip) + '</p>' : '') + '<p>Source&nbsp;: ' + srcLink(l.src) + '</p>' + lk + '</div>' : '');
      }).join('') + '</div>';
    }).join('');
    var dd = res.tot.cash - res.tot.real;
    var hiddenNote = Math.abs(dd) > 1 ? '<p class="lead">Votre compte paie ≈ ' + eurA(Math.abs(dd)) + yr() + (dd > 0 ? ' de plus que le coût réel (le capital remboursé dépasse la décote)' : ' de moins que le coût réel (' + (res.x.loan ? 'la décote dépasse le capital remboursé' : whyReal()) + ')') + '.' + (m === 'cash' && dd < 0 ? ' Basculez sur «&nbsp;Coût réel&nbsp;».' : '') + '</p>' : '';
    $('oneoff').innerHTML = hiddenNote + (res.oneOff.length ? '<h3 style="font-size:.9rem;margin:10px 0 4px">Dépenses de départ (une fois)</h3><ul class="src">' + res.oneOff.map(function (o) { return '<li>' + esc(o.label) + '&nbsp;: ' + eur(o.v) + ' ' + info(o.src) + (o.est ? ' <span class="est">estimation</span>' : '') + '</li>'; }).join('') + '</ul>' : '');
  }

  /* Et si… : leviers des 3 plus gros postes */
  var LEV = {
    depr: { k: 'keep', l: 'Je le garde', min: 1, max: 15, st: 1, u: ' ans', get: function () { return res.x.keep; } },
    fuel: { k: 'kmYear', l: 'Kilomètres par an', min: 1000, max: 40000, st: 500, u: '\u00a0km', get: function () { return Math.round(res.x.km / 500) * 500; } },
    reserve: { k: 'kmYear', l: 'Kilomètres par an', min: 1000, max: 40000, st: 500, u: '\u00a0km', get: function () { return Math.round(res.x.km / 500) * 500; } },
    nights: { k: 'free', l: 'Nuits gratuites (bivouac autorisé)', min: 0, max: 0.9, st: 0.05, pct: 1, get: function () { return res.x.free; }, set: function (t, v) { t.free = v; t.aire = Math.min(res.x.aire, 1 - v); } },
    food: { k: 'foodDay', l: 'Courses par personne et par jour', min: 3, max: 20, st: 0.5, u: ' €', get: function () { return s.foodDay != null ? +s.foodDay : D.params.foodLevels.v[res.x.foodLevel]; } },
    leisure: { k: 'leisure', l: 'Loisirs par personne et par mois', min: 0, max: 400, st: 10, u: ' €', get: function () { return s.leisure != null ? +s.leisure : D.params.styles.v[res.x.style].leisure; } },
    insurance: { k: 'insurance', l: 'Assurance par an', min: 200, max: 1500, st: 25, u: ' €', get: function () { var l = res.lines.filter(function (l) { return l.id === 'insurance'; })[0]; return s.insurance != null ? +s.insurance : l ? Math.round(l.real) : res.x.v.insurance; } },
    storage: { k: 'storeMonths', l: 'Mois de gardiennage', min: 0, max: 9, st: 1, u: ' mois', get: function () { return +s.storeMonths || 0; } },
    rent: { k: 'days', l: 'Jours de location', min: 2, max: 60, st: 1, u: ' j', get: function () { return res.x.days; } },
    loan: { k: 'loanMonths', l: 'Durée du crédit', min: 12, max: 144, st: 12, u: ' mois', get: function () { return s.loanMonths != null ? +s.loanMonths : V.loanTerms(res.x.age, D).months; } },
    interest: { k: 'loanAmt', l: 'Montant emprunté', min: 0, max: 120000, st: 1000, u: ' €', get: function () { return s.loanAmt != null ? +s.loanAmt : Math.round(res.x.value); } },
    gas: { k: 'winter', l: 'Part de l’année en hiver', min: 0, max: 1, st: 0.05, pct: 1, get: function () { return res.x.winter; } },
    toll: { k: 'tollShare', l: 'Part des km sur autoroute à péage', min: 0, max: 1, st: 0.05, pct: 1, get: function () { return s.tollShare != null ? +s.tollShare : res.x.st.toll; } }
  };
  /* En mode « vos chiffres », les leviers agissent sur vos montants. */
  var LEVK = {
    fuel: { k: 'knFuel', l: 'Carburant par jour', min: 0, max: 60, st: 0.5, u: ' €', get: function () { return res.known.k.fuel; } },
    nights: { k: 'knEvery', l: 'Une nuit payante toutes les … nuits', min: 1, max: 10, st: 1, u: '', get: function () { return res.known.k.every || 1; } },
    food: { k: 'knFood', l: 'Nourriture par jour (groupe)', min: 0, max: 60, st: 0.5, u: ' €', get: function () { return res.known.k.food; } },
    insurance: { k: 'knIns', l: 'Assurance par an', min: 0, max: 2000, st: 25, u: ' €', get: function () { return res.known.k.ins; } },
    service: { k: 'knMaint', l: 'Entretien par an', min: 0, max: 3000, st: 50, u: ' €', get: function () { return res.known.k.maint; } },
    misc: { k: 'knMisc', l: 'Divers par jour', min: 0, max: 20, st: 0.5, u: ' €', get: function () { return res.known.k.misc; } }
  };
  function levOf(id) { return res.known && res.known.on && LEVK[id] ? LEVK[id] : LEV[id]; }
  var lev = {};
  function renderLevers() {
    var m = ui.mode, top = sorted().filter(function (l) { return levOf(l.id) && !l.keep0; }), seen = {}, out = [];
    top.forEach(function (l) { var L = levOf(l.id); if (seen[L.k] || out.length >= 3) return; seen[L.k] = 1; out.push([l.id, L]); });
    $('levers').innerHTML = out.map(function (o) {
      var L = o[1], v = lev[L.k] != null ? lev[L.k] : L.get();
      return '<div class="lever"><label for="lv-' + o[0] + '"><span>' + L.l + '</span><span id="lvv-' + o[0] + '">' + fmtL(L, v) + '</span></label><input type="range" id="lv-' + o[0] + '" data-lev="' + o[0] + '" min="' + L.min + '" max="' + L.max + '" step="' + L.st + '" value="' + v + '"><span class="save" id="lvs-' + o[0] + '"></span></div>';
    }).join('') + (out.length ? '<div class="btns"><button class="btn o" id="lvapply" hidden>Garder ces réglages</button></div>' : '');
    out.forEach(function (o) { levDelta(o[0]); });
    var ap = $('lvapply'); if (ap) ap.onclick = function () { out.forEach(function (o) { var L = o[1]; if (lev[L.k] != null) { (L.set || function (t, v) { t[L.k] = v; })(s, lev[L.k]); } }); lev = {}; update(true); };
  }
  function fmtL(L, v) { return L.pct ? pct(v) : (L.u === ' ans' && +v <= 1 ? (+v < 1 ? 'neuf' : '1 an') : (+v).toLocaleString('fr-FR') + L.u); }
  function levDelta(id) {
    var L = levOf(id), v = lev[L.k]; if (v == null) { $('lvs-' + id).textContent = ''; return; }
    var t = Object.assign({}, s); (L.set || function (t, v) { t[L.k] = v; })(t, v);
    var r2 = V.compute(t, D), d = r2.tot[ui.mode] - res.tot[ui.mode];
    $('lvs-' + id).textContent = Math.abs(d) < 5 ? 'Peu d’effet' : (d < 0 ? 'Économie : ' : 'Surcoût : +') + eur(Math.abs(d)) + yr() + ' (' + eur(Math.abs(d) * factor(period())) + ' ' + pl(period()) + ')';
    $('lvapply').hidden = false;
  }
  __vlcAdd(document, 'input', function (e) {
    var id = e.target.getAttribute('data-lev'); if (!id) return;
    var L = levOf(id); lev[L.k] = parseFloat(e.target.value); $('lvv-' + id).textContent = fmtL(L, lev[L.k]); levDelta(id);
  });

  /* Affiner */
  var F = [
    ['age', 'Âge du véhicule (ans, 0 = neuf)', 'n', 'decote', function () { return res.x.age; }, 'own'],
    ['keep', 'Je le garde (ans)', 'n', 'decote', function () { return res.x.keep; }, 'own'],
    ['value', 'Valeur actuelle (€)', 'n', 'lmdcc_occasion', function () { return Math.round(res.x.value); }, 'paid'],
    ['price', 'Prix d’achat (€)', 'n', 'lmdcc_prix', function () { return Math.round(res.x.value); }, 'buy'],
    ['loanAmt', 'Montant emprunté (€)', 'n', 'bdf_credit', function () { return Math.round(res.x.value); }, 'loan'],
    ['loanRate', 'Taux du crédit (%)', 'n', 'of_occasion', function () { return V.loanTerms(res.x.age, D).rate; }, 'loan'],
    ['loanMonths', 'Durée du crédit (mois, âge + durée ≤ 25 ans)', 'n', 'of_occasion', function () { return V.loanTerms(res.x.age, D).months; }, 'loan'],
    ['fuel', 'Carburant', ['diesel:Gazole', 'e10:Essence E10'], 'dgec', null, ''],
    ['fuelPrice', 'Prix du carburant (€/L)', 'n', 'dgec', function () { return V.defaultFuelPrice(s, D); }, ''],
    ['l100', 'Consommation (L/100 km)', 'n', 'conso', function () { return res.x.l100; }, ''],
    ['days', 'Jours sur la route par an', 'n', 'unvdl63', function () { return res.x.days; }, ''],
    ['kmYear', 'Kilomètres par an', 'n', 'unvdl', function () { return Math.round(res.x.km); }, ''],
    ['free', 'Nuits gratuites (%)', '%', 'aires', function () { return res.x.free; }, ''],
    ['aire', 'Nuits en aire payante (%)', '%', 'aires', function () { return res.x.aire; }, ''],
    ['high', 'Part en haute saison (%)', '%', 'pincamp', function () { return res.x.high; }, ''],
    ['winter', 'Part en hiver (%)', '%', 'gaz', function () { return res.x.winter; }, ''],
    ['pace', 'Rythme de route', ['auto:Selon la durée et le niveau de vie', 'pose:Posé (≈ 53 km/jour)', 'itin:Itinérant (≈ 100 km/jour)', 'long:Longues étapes (≈ 141 km/jour)'], 'lmdcc_km', null, ''],
    ['tollShare', 'Km sur autoroute à péage (%)', '%', 'est', function () { return s.pace === 'long' ? D.params.tollShareLong.v : res.x.st.toll; }, ''],
    ['campPrice', 'Prix d’une nuit en camping (€)', 'n', 'muni_ocean', function () { return res.x.st.camp === 'muni' ? D.params.campMuni.v : Math.round((D.params.campHigh.v * res.x.high + D.params.campLow.v * (1 - res.x.high)) * 100) / 100; }, ''],
    ['insurance', 'Assurance (€/an)', 'n', 'giva', function () { var l = res.lines.filter(function (l) { return l.id === 'insurance'; })[0]; return l ? Math.round(l.real) : res.x.v.insurance; }, 'own'],
    ['maint', 'Entretien et réparations tout compris (€/an, pneus inclus)', 'n', 'entretien', function () { return Math.round((res.x.v.service != null ? res.x.v.service : D.params.serviceYear.v) + (res.x.v.cellule ? D.params.etancheite.v : 0) + res.x.v.tyreSet / D.params.tyreYears.v); }, 'own'],
    ['storage', 'Gardiennage', ['none:Aucun', 'out:Extérieur', 'covered:Couvert', 'closed:Fermé'], 'gardiennage', null, 'own'],
    ['storeMonths', 'Mois de gardiennage par an', 'n', 'gardiennage', function () { return 0; }, 'own'],
    ['battery', 'Prévoir le remplacement de la batterie cellule', 'c', 'batterie', null, 'own'],
    ['conv', 'Aménagement fait vous-même (€)', 'n', 'est', function () { return 0; }, 'own'],
    ['food', 'Compter les courses alimentaires', 'c', 'insee_alim', null, ''],
    ['foodLevel', 'Niveau de courses', ['auto:Selon le niveau de vie', 'eco:Économe (5 €/pers/jour)', 'moy:Moyen (9,60 €)', 'conf:Confort (13 €)'], 'limouzine', null, ''],
    ['foodDay', 'Courses (€/personne/jour)', 'n', 'insee_alim', function () { return D.params.foodLevels.v[res.x.foodLevel]; }, ''],
    ['leisure', 'Loisirs (€/personne/mois)', 'n', 'vanzon', function () { return D.params.styles.v[res.x.style].leisure || D.params.leisurePerPersonMonth.v; }, ''],
    ['dog', 'Chiens', 'n', 'animaux', function () { return 0; }, ''],
    ['cat', 'Chats', 'n', 'animaux', function () { return 0; }, ''],
    ['homeCars', 'Voitures du foyer à comparer (vide = 2 pour un couple, 1 sinon)', 'n', 'budget_auto', function () { return res.x.pers >= 2 ? 2 : 1; }, ''],
    ['ch', 'Vignette Suisse', 'c', 'vignette_ch', null, ''],
    ['at', 'Vignette Autriche', ['0:Non', '10:10 jours', '1:Annuelle'], 'asfinag', null, ''],
    ['ferry', 'Ferries (€/an)', 'n', 'est', function () { return 0; }, ''],
    ['fines', 'Amendes de stationnement par an', 'n', 'amende', function () { return 0; }, ''],
    ['mobile', 'Forfaits data mobile', 'n', 'mobile', function () { return s.rhy === 'full' ? 1 : 0; }, ''],
    ['domic', 'Domiciliation (courrier)', 'c', 'vanzon', null, 'full'],
    ['incMutuelle', 'Compter la mutuelle santé', 'c', 'mutuelle', null, 'full'],
    ['ageP', 'Votre âge (pour la mutuelle)', 'n', 'mutuelle', function () { return 40; }, 'full'],
    ['savings', 'Épargne disponible (€)', 'n', 'est', function () { return 0; }, 'full'],
    ['income', 'Revenus pendant le voyage (€/mois)', 'n', 'est', function () { return 0; }, 'full']
  ];
  function showF(c) {
    var a = s.acq;
    return !c || (c === 'own' && a !== 'rent') || (c === 'paid' && a === 'paid') || (c === 'buy' && (a === 'cash' || a === 'loan')) || (c === 'loan' && a === 'loan') || (c === 'full' && s.rhy === 'full');
  }
  function renderForm() {
    $('form').innerHTML = F.filter(function (f) { return showF(f[5]); }).map(function (f) {
      var k = f[0], t = f[2], lab = '<span>' + esc(f[1]) + info(f[3]) + '</span>';
      if (t === 'c') { var on = k === 'food' || k === 'domic' || k === 'mutuelle' ? s[k] !== false : !!s[k]; return '<label class="ck"><input type="checkbox" data-f="' + k + '"' + (on ? ' checked' : '') + '>' + lab + '</label>'; }
      if (Array.isArray(t)) return '<label>' + lab + '<select data-f="' + k + '">' + t.map(function (o) { var p = o.split(':'); return '<option value="' + p[0] + '"' + ((String(s[k]) === p[0] || (s[k] == null && p[0] === 'auto')) ? ' selected' : '') + '>' + p[1] + '</option>'; }).join('') + '</select></label>';
      if (t === '%') return '<label>' + lab + '<input type="text" inputmode="numeric" autocomplete="off" step="1" min="0" max="100" data-f="' + k + '" data-pct="1" placeholder="' + Math.round(f[4]() * 100) + '" value="' + (s[k] != null ? Math.round(s[k] * 100) : '') + '"></label>';
      var ph = f[4] ? f[4]() : '';
      var extra = k === 'fuelPrice' ? ' min="1" max="4"' : ' min="0"';
      return '<label>' + lab + '<input type="text" inputmode="decimal" autocomplete="off" step="any"' + extra + ' data-f="' + k + '" placeholder="' + esc(frp(ph)) + '" value="' + (s[k] != null && !(k in { dog: 1, cat: 1, ferry: 1, fines: 1, conv: 1, savings: 1, income: 1, storeMonths: 1 } && !s[k]) ? frv(s[k]) : '') + '"></label>';
    }).join('') + '<p class="lead" style="grid-column:1/-1">Case vide = valeur par défaut sourcée (en gris). Le prix du litre suit le carburant choisi (gazole ou E10) et reste modifiable, entre 1 et 4&nbsp;€/L. <button class="btn o" id="fdef" type="button">Remettre les valeurs par défaut</button></p>';
    $('fdef').onclick = function () { var d = V.defaultState(); F.forEach(function (f) { s[f[0]] = d[f[0]]; }); update(true); };
  }
  /* Saisie : la valeur est appliquée tout de suite, le rendu est différé (~300 ms) et ne reconstruit
     jamais les boutons des questions ni des périodes : le premier toucher après une saisie n’est plus perdu. */
  var NUL0 = { dog: 1, cat: 1, ferry: 1, fines: 1, conv: 1, savings: 1, income: 1, storeMonths: 1 }, tmr = null;
  function readField(el) {
    var k = el.getAttribute('data-f'), raw = String(el.value).replace(/[\s\u00a0\u202f]/g, '').replace(',', '.');
    if (el.type === 'checkbox') return el.checked;
    if (el.tagName === 'SELECT') return k === 'at' ? +el.value : el.value === 'auto' ? null : el.value;
    if (el.getAttribute('data-pct')) return raw === '' || !isFinite(parseFloat(raw)) ? null : Math.max(0, Math.min(100, parseFloat(raw))) / 100;
    return raw === '' || !isFinite(parseFloat(raw)) ? (k in NUL0 ? 0 : null) : parseFloat(raw);
  }
  function applyField(el) {
    var k = el.getAttribute('data-f'), v = readField(el);
    if (k === 'fuelPrice') v = V.ownFuelPrice(v);
    if (k === 'storage' && v !== 'none' && !s.storeMonths) s.storeMonths = 6;
    if (k === 'age' || k === 'value' || k === 'price') ui.answered = true;
    if (k === 'leisure' && v != null) s.incLeisure = v > 0;
    var same = s[k] === v; s[k] = v; return !same;
  }
  function later() { clearTimeout(tmr); tmr = __vlcTimeout(function () { tmr = null; update(true, true); }, 300); }
  __vlcAdd(document, 'input', function (e) { var el = e.target; if (!el.getAttribute || !el.getAttribute('data-f') || el.type === 'checkbox' || el.tagName === 'SELECT') return; if (applyField(el)) later(); });
  __vlcAdd(document, 'change', function (e) {
    var el = e.target; if (!el.getAttribute || !el.getAttribute('data-f')) return;
    var changed = applyField(el);
    if (el.type === 'checkbox' || el.tagName === 'SELECT') { if (changed) update(true, true); }
    else if (changed || tmr) later();
    if (el.getAttribute('data-f') === 'fuelPrice' && document.activeElement !== el) el.value = frv(s.fuelPrice);
  });


  /* Ce qui est compté : décote, crédit, loisirs, réserve pannes */
  var INC = [['incDepr', 'Décote et aménagement amorti (perte de valeur)', ['depr', 'conv']], ['incReplace', 'Provision remplacement du véhicule', ['replace']], ['incLoan', 'Crédit (mensualités et intérêts)', ['loan', 'interest']], ['incLeisure', 'Loisirs, sorties, restaurants', ['leisure']], ['incReserve', 'Réserve pannes (selon les km)', ['reserve']], ['incMutuelle', 'Mutuelle santé (payée aussi en appartement)', ['mutuelle']]];
  function incOn(k) {
    if (k === 'incLeisure') return s.incLeisure != null ? !!s.incLeisure : D.params.styles.v[res.x.style].leisure > 0;
    if (k === 'incDepr') return s.incDepr != null ? !!s.incDepr : s.acq !== 'paid';
    if (k === 'incReserve') return s.incReserve != null ? !!s.incReserve : s.maint == null;
    if (k === 'incReplace' || k === 'incMutuelle') return !!s[k];
    return s[k] !== false;
  }
  function renderInc() {
    var el = $('incl'), x = res.x;
    if (!el.firstChild) el.innerHTML = INC.map(function (o) { return '<label class="ck"><input type="checkbox" data-f="' + o[0] + '"><span>' + o[1] + '</span><small data-incv="' + o[0] + '"></small></label>'; }).join('') + '<p class="lead" id="incn"></p>';
    INC.forEach(function (o) {
      var on = incOn(o[0]), cb = el.querySelector('[data-f="' + o[0] + '"]');
      if (cb.checked !== on) cb.checked = on;
      var rel = (o[0] === 'incDepr' || o[0] === 'incReserve' || o[0] === 'incReplace') && x.rent || o[0] === 'incLoan' && s.acq !== 'loan' || o[0] === 'incMutuelle' && !x.full;
      cb.closest('label').hidden = rel;
      var amt = res.lines.concat(res.excluded).filter(function (l) { return o[2].indexOf(l.id) >= 0; }).reduce(function (a, l) { return a + (ui.mode === 'cash' ? l.cash : l.real); }, 0);
      el.querySelector('[data-incv="' + o[0] + '"]').textContent = amt >= 1 ? ' ≈ ' + eurA(amt) + yr() : '';
    });
    $('incn').textContent = res.excluded.length ? 'Non compté en ce moment : ' + res.excluded.map(function (l) { return l.label.replace(/ \(.*\)$/, '').toLowerCase() + ' ≈ ' + eurA(ui.mode === 'cash' ? l.cash : l.real) + yr(); }).join(', ') + '.' : 'Tout est compté.';
  }
  /* Je connais mes chiffres : 5 montants simples */
  var KN = [['knFuel', 'Carburant par jour de voyage (€)', 'fuel'], ['knFood', 'Nourriture par jour, pour le groupe (€)', 'food'], ['knEvery', 'Une nuit payante toutes les … nuits', 'every'], ['knPrice', 'Prix de cette nuit payante (€)', 'price'], ['knMisc', 'Divers par jour : gaz, eau, laverie (€)', 'misc'], ['knIns', 'Assurance par an (€)', 'ins'], ['knMaint', 'Entretien, réparations, pneus et CT par an (€)', 'maint']];
  function c2s(n) { return n.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '\u00a0€'; }
  var KNL = { fuel: 'carburant', food: 'nourriture', nights: 'nuits payantes', misc: 'divers', toll: 'péages', leisure: 'loisirs', pets: 'animal', ferry: 'ferries', fines: 'amendes', rent: 'location', buyback: 'franchise', kmextra: 'km en plus' };
  function renderKnown() {
    var el = $('knf'), kb = V.knownBudget(s, res), rent = res.x.rent;
    if (!el.firstChild) el.innerHTML = KN.map(function (o) { return '<label data-kn="' + o[2] + '"><span>' + o[1] + (o[2] === 'misc' ? ' <span class="est">estimation si vide</span>' : '') + '</span><input type="text" inputmode="decimal" autocomplete="off" data-f="' + o[0] + '" value="' + frv(s[o[0]]) + '"></label>'; }).join('');
    KN.forEach(function (o) {
      var v = kb.def[o[2]], inp = el.querySelector('[data-f="' + o[0] + '"]');
      inp.placeholder = o[2] === 'every' ? (v ? String(v) : '—') : o[2] === 'ins' || o[2] === 'maint' ? Math.round(v).toLocaleString('fr-FR') : frp(Math.round(v * 10) / 10);
      if (document.activeElement !== inp) inp.value = frv(s[o[0]]);
      inp.closest('label').hidden = rent && (o[2] === 'ins' || o[2] === 'maint');
    });
    var F = fig(), parts = F.parts.map(function (p) { return c2s(p.day) + ' ' + (KNL[p.id] || p.label.toLowerCase()); });
    $('knr').innerHTML = '<div class="cmp"><div><span>Par jour de voyage</span><b>≈ ' + eurA(F.tripDay) + '</b><span>' + parts.join(' + ') + ' = ' + c2s(F.tripDay) + '</span></div>' +
      '<div><span>Par an</span><b>≈ ' + eurA(F.totY) + '</b><span>' + eur(F.tripY) + ' de voyage (' + c2s(F.tripDay) + ' × ' + kb.days + ' jours)' + (rent ? '' : ' + ' + eur(F.ownY) + ' de ' + (F.life ? 'frais du véhicule et vie à l’année' : 'frais du véhicule') + ' (' + c2s(F.ownDay) + '/jour sur 365 j)') + (rent ? '' : ' = ' + eur(F.totY)) + '</span></div></div>' +
      '<p class="lead">' + (kb.on ? '<strong>Vos cases remplies sont appliquées</strong> (bandeau, détail, postes). Les cases vides restent le scénario. ' : 'Remplissez seulement ce que vous connaissez&nbsp;: le reste reste estimé. ') + 'Case vide = chiffre du scénario (en gris). ' + (ui.pp ? 'Montants par personne. ' : '') + (rent ? '' : 'Tout compris ≈ ' + c2s(F.tcDay) + ' par jour de voyage (' + c2s(F.tripDay) + ' + ' + c2s(F.ownDay) + '), ') + '≈ ' + eurA(kb.fullNight / F.d) + ' par nuit de voyage avec le véhicule réparti sur les nuits.' +
      (kb.on ? ' <button class="btn o" type="button" id="knoff">Revenir au calcul guidé</button>' : '') + '</p>';
    var ko = $('knoff'); if (ko) ko.onclick = knOff;
  }
  function knOff() { ['knFuel', 'knFood', 'knEvery', 'knPrice', 'knMisc', 'knIns', 'knMaint'].forEach(function (k) { s[k] = null; }); update(true); }
  $('knbx').onclick = knOff;
  $('knbgo').onclick = function () { var d = $('known'); d.open = true; d.scrollIntoView({ behavior: 'smooth', block: 'start' }); };

  /* Comparer */
  var CMP = [
    ['buyrent', 'Acheter ou louer'], ['vanpro', 'Van ou profilé'], ['hotel', 'Hôtel ou gîte'], ['flat', 'Rester en appartement']
  ];
  var cmpSel = null;
  function renderCmp() {
    $('cmpb').innerHTML = CMP.filter(function (c) { return c[0] !== 'flat' || s.rhy === 'full'; }).filter(function (c) { return c[0] !== 'buyrent' || s.rhy !== 'full'; }).filter(function (c) { return c[0] !== 'hotel' || s.rhy !== 'full'; }).map(function (c) { return '<button class="btn o" data-cmp="' + c[0] + '" aria-pressed="' + (cmpSel === c[0]) + '">' + c[1] + '</button>'; }).join('');
    if (!cmpSel) { $('cmp').innerHTML = '<p class="lead">Comparez votre configuration avec une autre.</p>'; return; }
    var m = ui.mode, p = period(), f = factor(p, true), A = res, h = '', plc = PLF[p];
    function col(t, v, sub) { return '<div><span>' + esc(t) + '</span><b>' + eur(v * f) + '</b><span>' + sub + '</span></div>'; }
    if (cmpSel === 'buyrent' || cmpSel === 'vanpro') {
      var t = Object.assign({}, s);
      if (cmpSel === 'buyrent') t.acq = s.acq === 'rent' ? 'paid' : 'rent';
      else { t.veh = s.veh === 'profile' ? 'van' : 'profile'; t.value = null; t.price = null; t.insurance = null; t.l100 = null; }
      var B = V.compute(t, D);
      var la = function (st) { return D.vehicles[st.veh].label + ', ' + Q.acq.filter(function (q) { return q[0] === st.acq; })[0][1].toLowerCase(); };
      h = '<div class="cmp">' + col(la(s), A.tot[m], plc) + col(la(t), B.tot[m], plc) + '</div><p class="lead">Comparaison en coût complet (voyage + véhicule)' + (trip() ? '&nbsp;: le véhicule compte, même si l’en-tête montre les dépenses du voyage' : '') + '.</p>';
      var d = B.tot[m] - A.tot[m];
      h += '<p><strong>' + (d > 0 ? 'Votre choix coûte ' + eur(d) + '/an de moins.' : 'L’autre option coûte ' + eur(-d) + '/an de moins.') + '</strong></p>';
      if (cmpSel === 'buyrent') {
        var be = V.breakEven(s.acq === 'rent' ? t : s, D);
        h += '<p class="note ok">' + (isFinite(be.days) ? 'Au <strong>tarif vacances</strong> (≈ ' + eurA(be.rentDay) + '/jour, véhicule + franchise), les frais annuels du véhicule possédé (≈ ' + eurA(be.fixed) + ') équivalent à <strong>' + Math.max(1, Math.round(be.days)) + ' jours</strong> de location. Sur ' + Math.round(be.travelDays) + ' jours de route, louer à ce tarif coûterait ≈ ' + eurA(be.rentYear) + ' rien que pour le véhicule, contre ≈ ' + eurA(be.fixed) + ' de frais de possession. Ce n’est pas un conseil d’achat&nbsp;: la location courte durée est chère à la journée, et l’argent resté dans le véhicule n’est pas compté.' : 'À ce tarif de location, posséder ne devient jamais moins cher.') + '</p>';
      }
    } else {
      var kind = cmpSel === 'flat' ? 'flat' : 'hotel', alt = V.alternative(A, kind, D), van = V.comparableVan(A, m);
      if (cmpSel === 'hotel') { var g = V.alternative(A, 'gite', D); h = '<div class="cmp">' + col('Votre van (hébergement + trajets)', van, 'sans courses ni loisirs') + col(alt.label, alt.year, '127 € la nuit par chambre ' + info('hotel')) + col(g.label, g.year, '106 € la nuit ' + info('gite')) + '</div>'; }
      else h = '<div class="cmp">' + col('Votre van (sans courses ni vie courante)', van, plc) + col(alt.label, alt.year, 'hors charges ' + info('loyer')) + '</div>';
      h += cmpSel === 'hotel' ? '<p class="lead">Voiture comptée pour l’hôtel et le gîte&nbsp;: mêmes kilomètres à ' + D.params.carL100.v.toLocaleString('fr-FR') + '&nbsp;L/100 (estimation). Courses et loisirs exclus des deux côtés.</p>'
        : '<p class="lead">Le loyer du T2 est hors charges, énergie et assurance habitation, et sans aucun trajet. Le van, lui, comprend ses trajets et ses nuits payantes. Courses, mutuelle et vie courante exclues des deux côtés.</p>';
    }
    $('cmp').innerHTML = h;
  }
  __vlcAdd(document, 'click', function (e) { var c = e.target.closest('[data-cmp]'); if (c) { var k = c.getAttribute('data-cmp'); cmpSel = cmpSel === k ? null : k; renderCmp(); } });

  /* Partage */
  function shareUrl() { return location.origin + location.pathname + '#b=' + V.encode(s) + '&p=' + period() + '&m=' + ui.mode + '&pp=' + (ui.pp ? 1 : 0) + '&v=' + (ui.view === 'full' ? 'full' : 'trip'); }
  function toast(t) { var d = document.createElement('div'); d.className = 'toast'; d.textContent = t; (document.getElementById('budget-vanlife-root') || document.body).appendChild(d); __vlcTimeout(function () { d.remove(); }, 2200); }
  $('share').onclick = function () {
    var u = shareUrl(), txt = 'Mon budget vanlife\u00a0: ' + $('tot').textContent + ' ' + $('totl').textContent;
    if (navigator.share) navigator.share({ title: 'Budget vanlife — EcoVanLife', text: txt, url: u }).catch(function () {});
    else if (navigator.clipboard) navigator.clipboard.writeText(u).then(function () { toast('Lien copié'); }, function () { prompt('Copiez ce lien', u); });
    else prompt('Copiez ce lien', u);
  };
  $('reset').onclick = function () { s = V.defaultState(); ui.period = null; ui.pp = false; ui.view = 'trip'; lev = {}; cmpSel = null; history.replaceState(null, '', location.pathname); update(true); };
  $('png').onclick = function () {
    var c = document.createElement('canvas'), W = 1080, H = 1080, x = c.getContext('2d'); c.width = W; c.height = H;
    x.fillStyle = '#263c32'; x.fillRect(0, 0, W, H); x.fillStyle = '#eeece5'; x.font = '600 44px DM Sans,system-ui,sans-serif'; x.fillText('Mon budget vanlife', 70, 120);
    x.font = '400 32px DM Sans,system-ui,sans-serif'; x.globalAlpha = .85;
    x.fillText(D.vehicles[s.veh].label + ' · ' + D.rhythms[s.rhy].label.toLowerCase() + ' · ' + s.pers + ' pers.', 70, 175); x.globalAlpha = 1;
    x.font = '700 120px DM Sans,system-ui,sans-serif'; x.fillText($('tot').textContent, 70, 330);
    x.font = '400 34px DM Sans,system-ui,sans-serif'; x.fillText($('totl').textContent, 70, 385);
    var dv = ui.pp ? res.x.pers : 1, exn = V.extraVsHome(res, ui.mode).night / dv, tv = trip();
    x.font = '600 40px DM Sans,system-ui,sans-serif'; x.fillStyle = '#d4b08c'; x.fillText($('tot2').textContent, 70, 455);
    x.fillStyle = '#eeece5'; x.font = '600 34px DM Sans,system-ui,sans-serif';
    if (!res.x.rent) { var tcp = tcParts(); x.fillText('Tout compris ≈ ' + c2(tcp.tot) + ' par jour de voyage' + (ui.pp ? ' par pers.' : ''), 70, 510); x.font = '400 26px DM Sans,system-ui,sans-serif'; x.fillText('(voyage ' + c2(tcp.trip) + ' + véhicule ' + eur(tcp.ownYear, 1) + '/an ÷ 365 = ' + c2(tcp.own) + ')', 70, 548); }
    x.font = '400 30px DM Sans,system-ui,sans-serif';
    var Fp = fig();
    x.fillText(res.x.rent ? 'Location : aucun frais du véhicule à l’arrêt' : (tv ? 'Coût de possession ' + noun() + ' ≈ ' + eurA(Fp.ownY) + '/an (' + c2(Fp.ownDay) + '/jour sur 365 j)' : 'Véhicule ≈ ' + eurA(Fp.ownY) + '/an, réparti sur ' + res.x.nights + ' nuits'), 70, res.x.rent ? 505 : 595);
    var all = sorted().filter(function (l) { return !tv || l.group === 'variable'; }).slice(0, 4), max = all.length ? all[0][ui.mode] : 1, f = factor(period());
    all.forEach(function (l, i) {
      var y = 670 + i * 80; x.fillStyle = '#eeece5'; x.font = '500 32px DM Sans,system-ui,sans-serif'; x.fillText(l.label, 70, y);
      var v = eur(l[ui.mode] * f) + suf(period()); x.textAlign = 'right'; x.fillText(v, W - 70, y); x.textAlign = 'left';
      x.fillStyle = 'rgba(238,236,229,.2)'; x.fillRect(70, y + 18, W - 140, 22); x.fillStyle = '#8a5138'; x.fillRect(70, y + 18, (W - 140) * l[ui.mode] / max, 22);
    });
    x.fillStyle = '#eeece5'; x.font = '400 28px DM Sans,system-ui,sans-serif'; x.fillText((tv ? 'Dépenses du voyage' : (ui.mode === 'real' ? 'Coût complet, réel (avec décote)' : 'Coût complet, ce qui sort du compte')) + ' · estimation, pas un devis', 70, 1000); x.fillText('ecovanlife.fr', 70, 1040);
    c.toBlob(function (b) {
      var file = new File([b], 'budget-vanlife.png', { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) navigator.share({ files: [file], title: 'Budget vanlife' }).catch(function () {});
      else { var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'budget-vanlife.png'; a.click(); __vlcTimeout(function () { URL.revokeObjectURL(a.href); }, 3000); }
    });
  };

  function renderSrc() {
    $('srcs').innerHTML = '<p class="lead">Chaque valeur vient d’une source publique datée, sauf celles marquées «&nbsp;estimation&nbsp;». Prix des carburants par défaut&nbsp;: ' + (CFG.fuel && CFG.fuel.label ? 'relevé officiel du ' + CFG.fuel.label : 'valeurs de secours') + ' (gazole ' + frp(D.params.fuelDiesel.v) + '&nbsp;€/L, E10 ' + frp(D.params.fuelE10.v) + '&nbsp;€/L). Vous pouvez indiquer votre propre prix du litre dans «&nbsp;Affiner mes chiffres&nbsp;». Décote = valeur × taux selon l’âge. Crédit&nbsp;: seuls les intérêts sont un coût réel ; le capital remboursé se retrouve dans la valeur du véhicule, moins la décote. En-tête par défaut&nbsp;: dépenses du voyage par jour ; le véhicule est compté à part, à l’année («&nbsp;coût complet par nuit&nbsp;» sur option). Décote&nbsp;: moyenne par an sur la durée où vous gardez le véhicule. Km par jour (estimation, réglable à la question 5)&nbsp;: «&nbsp;selon la durée&nbsp;», le niveau économe compte 80&nbsp;km par jour jusqu’à 63&nbsp;jours puis de moins en moins jusqu’à ≈ 1&nbsp;500&nbsp;km par mois à l’année (Limouzine Van) ; moyen 100&nbsp;km/jour (LMDCC) → 1&nbsp;600&nbsp;km/mois (Vanzon) ; confort 141&nbsp;km/jour (UNI VDL) → 2&nbsp;500&nbsp;km/mois. «&nbsp;Je connais mes chiffres&nbsp;»&nbsp;: vos montants remplacent ceux du scénario dans tout le calcul. Assurance par défaut selon l’âge (Giva).</p><ul class="src">' +
      Object.keys(D.sources).filter(function (k) { return D.sources[k].u; }).map(function (k) { return '<li>' + srcLink(k) + '</li>'; }).join('') + '</ul>';
    $('upd').innerHTML = 'Valeurs mises à jour le ' + esc(D.updated) + (CFG.fuel && CFG.fuel.label ? ' · carburants au ' + CFG.fuel.label + ' (prix par défaut, modifiable)' : '') + '.';
  }

  /* Installation : appli sur l’écran d’accueil (pas une boutique). */
  var deferred = null;
  __vlcAdd(window, 'beforeinstallprompt', function (e) { e.preventDefault(); deferred = e; maybeInstall(); syncInstall(); });
  function firstResult() { return !!(ui.done || (res && res.known && res.known.on)); }
  function standalone() { return (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone; }
  function isIos() { return /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); }
  function installHelp() {
    if (isIos() && !deferred) return 'Sur iPhone ou iPad : bouton Partager, puis « Sur l’écran d’accueil ». Ensuite le budget s’ouvre tout seul, même sans réseau.';
    if (deferred) return 'Le navigateur va proposer d’ajouter Budget van à l’écran d’accueil. Ça marche hors ligne.';
    return 'Dans le menu du navigateur (⋮ ou Partager), choisissez « Installer l’application » ou « Ajouter à l’écran d’accueil ». Pas besoin de boutique : c’est cette page, gardée sur le téléphone.';
  }
  function syncInstall() {
    var on = standalone();
    if ($('insttop')) $('insttop').hidden = on;
    if ($('instgo')) $('instgo').hidden = on;
    if (on && $('insthow')) { $('insthow').hidden = false; $('insthow').textContent = 'Déjà sur l’écran d’accueil. Vos chiffres restent sur l’appareil.'; }
  }
  function offerInstall() {
    if (standalone()) { syncInstall(); return; }
    if (deferred) {
      deferred.prompt();
      deferred.userChoice.finally(function () { deferred = null; $('inst').hidden = true; syncInstall(); });
      return;
    }
    var how = $('insthow');
    if (how) { how.hidden = false; how.textContent = installHelp(); how.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
  }
  function maybeInstall() {
    if (!firstShown || standalone()) return;
    try { if (localStorage.getItem(KEY + '_inst') === 'no') return; } catch (e) {}
    if (!deferred && !isIos()) return;
    $('instt').textContent = isIos() && !deferred ? installHelp() : 'Installer le budget sur l’écran d’accueil : il marche hors ligne.';
    $('instb').hidden = !deferred; $('inst').hidden = false;
  }
  $('instb').onclick = function () { offerInstall(); };
  $('instgo').onclick = function () { offerInstall(); };
  $('insttop').onclick = function () { offerInstall(); };
  __vlcAdd(document, 'toggle', function (e) { if (e.target && e.target.id === 'howtile') ui.howTile = e.target.open; }, true);
  __vlcAdd(document, 'click', function (e) {
    if (!e.target.closest('#loango')) return; e.preventDefault();
    var h = $('howtop'), d = $('loand'); h.open = true;
    d.scrollIntoView({ block: 'center', behavior: 'smooth' }); try { d.focus({ preventScroll: true }); } catch (er) {}
  });
  $('instx').onclick = function () { $('inst').hidden = true; try { localStorage.setItem(KEY + '_inst', 'no'); } catch (e) {} };
  syncInstall();

  /* Bandeau : hauteur réservée (#stickw) + hystérésis 480 / 300 px, pas de saut de mise en page. */
  var stk = $('sticky'), stw = $('stickw'), mini = false;
  var yDown = 480, yUp = 300;
  function reserve() {
    if (mini) return;
    stw.style.minHeight = stk.offsetHeight + 'px';
    var t = stk.querySelector('.tot'), top = stw.getBoundingClientRect().top + window.scrollY;
    yDown = Math.round(top + t.offsetTop + t.offsetHeight); yUp = Math.max(0, Math.min(300, yDown - 120));
  }
  function onScroll() {
    var y = window.scrollY;
    if (!mini && y > yDown) { reserve(); mini = true; stk.classList.add('mini'); }
    else if (mini && y < yUp) { mini = false; stk.classList.remove('mini'); reserve(); }
  }
  __vlcAdd(window, 'scroll', onScroll, { passive: true });
  __vlcAdd(window, 'resize', reserve);
  function net() { $('offline').hidden = navigator.onLine !== false; }
  __vlcAdd(window, 'online', net); __vlcAdd(window, 'offline', net); net();

  var HOMEF = [
    ['homeRent', 'rent', 'Loyer ou crédit immobilier (€/mois)'],
    ['homeCharges', 'charges', 'Charges / copropriété (€/mois)'],
    ['homeElec', 'elec', 'Électricité (€/mois)'],
    ['homeHeat', 'heat', 'Chauffage (€/mois)'],
    ['homeWater', 'water', 'Eau (€/mois)'],
    ['homeBox', 'box', 'Box internet (€/mois)'],
    ['homeCar', 'car', 'Une voiture, tout compris (€/mois)'],
    ['homeCars', 'cars', 'Nombre de voitures'],
    ['homeUpkeep', 'upkeep', 'Entretien logement / électroménager (€/mois)']
  ];
  function homeDef(k) {
    var H = D.home;
    if (k === 'homeCars') return res.x.pers >= 2 ? 2 : 1;
    if (k === 'homeCar') return H.car.v;
    var map = { homeRent: H.rent.v, homeCharges: H.charges.v, homeElec: H.elec.v, homeHeat: H.heat.v, homeWater: H.water.v, homeBox: H.box.v, homeUpkeep: H.upkeep.v };
    return map[k];
  }
  function renderHome() {
    var form = $('homef'), tot = $('homet'); if (!form || !tot) return;
    if (!form.firstChild) {
      form.innerHTML = HOMEF.map(function (o) {
        var srcId = o[1] !== 'cars' && D.home[o[1]] ? D.home[o[1]].src : '';
        return '<label><span>' + o[2] + (srcId ? info(srcId) : '') + '</span><input type="text" inputmode="' + (o[0] === 'homeCars' ? 'numeric' : 'decimal') + '" autocomplete="off" data-f="' + o[0] + '"></label>';
      }).join('');
      var hd = $('homedef');
      if (hd) hd.onclick = function () {
        HOMEF.forEach(function (o) { s[o[0]] = null; });
        update(true);
      };
    }
    HOMEF.forEach(function (o) {
      var inp = form.querySelector('[data-f="' + o[0] + '"]'); if (!inp) return;
      inp.placeholder = frp(homeDef(o[0]));
      if (document.activeElement !== inp) inp.value = frv(s[o[0]]);
    });
    var vh = V.vsHome(res, s, D), r = function (l, v, c) { return '<tr' + (c ? ' class="' + c + '"' : '') + '><td>' + l + '</td><td>' + v + '</td></tr>'; };
    var h = '<table class="howt"><caption>Chaque mois, avec vos chiffres (case vide = montant type)</caption><tbody>';
    vh.lines.forEach(function (l) {
      h += r(esc(l.label) + (l.own ? ' <span class="est">votre chiffre</span>' : l.est ? ' <span class="est">estimation</span>' : '') + ' ' + info(l.src), eur(l.month) + '/mois');
    });
    h += r('<strong>Total logement + voitures</strong>', '<strong>' + eur(vh.homeMonth) + '/mois</strong>', 'sum');
    h += r('+ les mêmes courses que dans le van', eur(vh.foodMonth) + '/mois', 'yr');
    h += r('<strong>Logement, tout compris comme le van</strong>', '<strong>' + eur(vh.homeAllMonth) + '/mois</strong>', 'sum');
    h += r('Vanlife tout compris (voyage + véhicule' + (res.tot.lifeReal > 0.5 ? ' + vie à l’année' : '') + ', courses incluses)', eur(vh.vanAllMonth) + '/mois', 'yr');
    h += '</tbody></table>';
    if (vh.full) {
      h += '<p>' + (vh.vanCheaper
        ? '<strong>Si vous quittez le logement</strong> pour vivre dans le véhicule, ce scénario van est ≈ <strong>' + eurA(-vh.diffMonth) + '/mois moins cher</strong> (≈ ' + eurA(-vh.diffYear) + '/an) que votre logement + ' + vh.cars + ' voiture' + (vh.cars > 1 ? 's' : '') + ' + les mêmes courses.'
        : '<strong>Si vous quittez le logement</strong>, ce scénario van reste ≈ <strong>' + eurA(vh.diffMonth) + '/mois plus cher</strong> que votre logement + voitures, à courses égales.') + '</p>';
    } else {
      h += '<p><strong>Tant que le logement est gardé</strong>&nbsp;: loyer, charges, box et voitures continuent. Foyer + van ≈ <strong>' + eurA(vh.keepMonth) + '/mois</strong> lissés sur l’année (courses une seule fois). Le van est <em>en plus</em>, pas à la place.</p>';
    }
    tot.innerHTML = h;
  }
  function syncFuelPriceField() {
    var inp = document.querySelector('#form [data-f="fuelPrice"]');
    if (!inp) return;
    inp.placeholder = frp(V.defaultFuelPrice(s, D));
    if (document.activeElement !== inp) inp.value = frv(s.fuelPrice);
  }
  function update(changed, keepForm) {
    res = V.compute(s, D);
    renderTop(); renderTiles(); renderBars(); renderLevers(); renderCmp(); renderInc(); renderKnown(); renderHome();
    if (!keepForm) { renderQ(); renderForm(); renderAge(); } else { renderQ(); renderAge(); syncFuelPriceField(); }
    if (typeof reserve === 'function' && stw) reserve();
    save();
    if (changed) {
      if (location.hash) history.replaceState(null, '', location.pathname + location.search);
      if (!firstShown && firstResult()) { firstShown = true; __vlcTimeout(maybeInstall, 1500); }
    }
  }
  renderSrc(); update();
  /* V7.2 : le conseil « Ajouter à l’écran d’accueil » n’apparaît qu’après le premier résultat (question 5 répondue, ou vos chiffres saisis, ou un budget déjà établi rouvert), jamais pendant le parcours. */
  if (firstResult()) __vlcTimeout(function () { firstShown = true; maybeInstall(); }, 1500);
  if ('serviceWorker' in navigator && CFG.sw) navigator.serviceWorker.register(CFG.sw, { scope: CFG.base }).catch(function () {});

  window.VLC_destroyBudgetVanlife = function () {
    __vlcListeners.forEach(function (item) { item[0].removeEventListener(item[1], item[2], item[3]); });
    __vlcTimers.forEach(function (id) { clearTimeout(id); });
    document.querySelectorAll('.budget-vanlife-app .toast, body > .toast').forEach(function (n) { n.remove(); });
    var inst = document.getElementById('inst');
    if (inst) inst.hidden = true;
    window.VLC_destroyBudgetVanlife = null;
  };
};

