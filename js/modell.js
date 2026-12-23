import { zufall } from './zufall.js';
import { zulage, FOERDERUNG } from './foerderung.js';

export const PIZZA = 10;
export const KOSTEN_FREI = 0.002;
export const KINDERJAHRE_VORGABE = 18;
export const MARKT = {
  aktien: { mu: 0.07, sigma: 0.17 },
  anleihen: { mu: 0.03, sigma: 0.05 },
  geldmarkt: { mu: 0.02, sigma: 0.01 },
  korrelation: 0.1,
};
const ABGELTUNG = 0.26375;

export const VORGABEN = {
  sparrateMonat: 150, jahre: 30, inflation: 0.025, aktienquote: 0.75,
  kinder: 0, unter25: false, steuerAlter: 0.15, kosten: 0.002,
  pfade: 2000, seed: 42, steuerHeute: 0.30, bisAlter: 85,
  umschichten: false, geldmarkt: false, dynamik: false,
};

// Erwartung und Schwankung der Mischung
export function portfolio(aktienquote, e = VORGABEN) {
  const w = aktienquote, { aktien: a, korrelation: k } = MARKT;
  const b = e.geldmarkt ? MARKT.geldmarkt : MARKT.anleihen;
  const mu = w * a.mu + (1 - w) * b.mu;
  const varianz = w * w * a.sigma ** 2 + (1 - w) ** 2 * b.sigma ** 2
    + 2 * w * (1 - w) * k * a.sigma * b.sigma;
  // Reale Verteilung bleibt bei Inflation gleich
  const faktor = (1 + (e.inflation ?? VORGABEN.inflation)) / (1 + VORGABEN.inflation);
  return { mu: faktor === 1 ? mu : (1 + mu) * faktor - 1, sigma: Math.sqrt(varianz) * faktor };
}

export function aktienImJahr(e, t) {
  const rest = e.jahre - t + 1;
  if (!e.umschichten || rest > 5) return e.aktienquote;
  return Math.min(e.aktienquote, rest <= 2 ? 0.3 : 0.5);
}

export function erwarteteRendite(e, t) {
  return portfolio(aktienImJahr(e, t), e).mu;
}

export function erstattung(beitrag, foerderung, satz) {
  if (beitrag < FOERDERUNG.mindest) return 0;
  const abzug = Math.min(beitrag, FOERDERUNG.gefoerdertBis) + foerderung;
  return Math.max(0, abzug * satz - foerderung);
}

export function teilfreistellung(aktienquote) {
  return aktienquote > 0.5 ? 0.3 : aktienquote >= 0.25 ? 0.15 : 0;
}

// Abgeltungsteuer auf Gewinne im freien Sparplan
export function steuerOhne(endwert, eingezahlt, aktienquote, steuerAlter = ABGELTUNG) {
  const gewinn = Math.max(0, endwert - eingezahlt);
  return gewinn * Math.min(steuerAlter, ABGELTUNG) * (1 - teilfreistellung(aktienquote));
}

// Nachgelagerte Steuer im Vorsorgedepot
export function steuerMit({ gefoerdert, frei, freiEingezahlt }, steuerAlter, jahre) {
  const halb = jahre >= 12 ? 0.5 : 1;
  return steuerAlter * (gefoerdert + halb * Math.max(0, frei - freiEingezahlt));
}

export function lognormal(mu, sigma) {
  const s2 = Math.log(1 + sigma ** 2 / (1 + mu) ** 2);
  return { m: Math.log(1 + mu) - s2 / 2, s: Math.sqrt(s2) };
}

export function jahresBeitraege(e, t = 1) {
  const faktor = e.dynamik ? (1 + e.inflation) ** (t - 1) : 1;
  const beitrag = Math.min(FOERDERUNG.hoechstEinzahlung, 12 * e.sparrateMonat * faktor);
  const gefoerdert = Math.min(beitrag, FOERDERUNG.gefoerdertBis);
  return { beitrag, gefoerdert, frei: beitrag - gefoerdert };
}

export function zulageImJahr(e, t, beitrag = jahresBeitraege(e, t).beitrag) {
  let kinder = 0;
  for (let i = 0; i < e.kinder; i++) {
    if (t <= (e.kinderJahre?.[i] ?? KINDERJAHRE_VORGABE)) kinder++;
  }
  return zulage({ eigenbeitrag: beitrag, kinder, bonus: e.unter25 && t === 1 }).summe;
}

// Erstattung mindert den Verzicht im Beitragsjahr
export function jahresbudget(e, t) {
  const beitraege = jahresBeitraege(e, t);
  const zulage = zulageImJahr(e, t, beitraege.beitrag);
  const steuerplus = erstattung(beitraege.beitrag, zulage, e.steuerHeute);
  return { ...beitraege, zulage, steuerplus, verzicht: beitraege.beitrag - steuerplus };
}

function quantil(sortiert, q) {
  return sortiert[Math.floor(q * (sortiert.length - 1))];
}

function quantile(sortiert) {
  return { p10: quantil(sortiert, 0.1), p50: quantil(sortiert, 0.5), p90: quantil(sortiert, 0.9) };
}

// Monte-Carlo über alle Pfade
export function simuliere(eingabe) {
  const e = { ...VORGABEN, ...eingabe };
  function verteilung(quote) {
    const { mu, sigma } = portfolio(quote, e);
    return lognormal(mu, e.sigmaOverride ?? sigma);
  }
  const vergleich = verteilung(e.aktienquote);
  const T = e.jahre, n = e.pfade, r = zufall(e.seed);
  const deflator = (t) => (1 + e.inflation) ** t;
  const jahreswerte = Array.from({ length: T }, (_, i) => {
    const t = i + 1;
    const budget = jahresbudget(e, t);
    const quote = aktienImJahr(e, t);
    return { ...budget, ...verteilung(quote), quote,
      steuerplusReal: budget.steuerplus / deflator(i), beitragReal: budget.beitrag / deflator(i),
      verzichtReal: budget.verzicht / deflator(i), zulageReal: budget.zulage / deflator(t) };
  });
  const gesamt = feld => jahreswerte.reduce((summe, jahr) => summe + jahr[feld], 0);
  const freiEingezahlt = gesamt('frei'), normalEingezahlt = gesamt('verzicht');

  const bandMit = Array.from({ length: T + 1 }, () => new Float64Array(n));
  const bandOhne = Array.from({ length: T + 1 }, () => new Float64Array(n));
  const endeMit = new Float64Array(n), endeOhne = new Float64Array(n);

  const kostenSatz = e.kostenJahr ?? (() => e.kosten);
  for (let p = 0; p < n; p++) {
    let g = 0, f = 0, o = 0;
    for (let t = 1; t <= T; t++) {
      const j = jahreswerte[t - 1];
      const z = r.normal();
      const brutto = Math.exp(j.m + j.s * z);
      const netto = brutto * (1 - kostenSatz(t, g + f + j.beitrag, j.quote, brutto));
      const nettoFrei = Math.exp(vergleich.m + vergleich.s * z) * (1 - KOSTEN_FREI);
      g = (g + j.gefoerdert) * netto + j.zulage;
      f = (f + j.frei) * netto;
      o = (o + j.verzicht) * nettoFrei;
      bandMit[t][p] = (g + f) / deflator(t);
      bandOhne[t][p] = o / deflator(t);
    }
    const steuer = steuerMit({ gefoerdert: g, frei: f, freiEingezahlt }, e.steuerAlter, T);
    endeMit[p] = (g + f - steuer) / deflator(T);
    endeOhne[p] = (o - steuerOhne(o, normalEingezahlt, e.aktienquote, e.steuerAlter)) / deflator(T);
  }

  const band = { mit: { p10: [], p50: [], p90: [] }, ohne: { p10: [], p50: [], p90: [] } };
  for (let t = 0; t <= T; t++) {
    for (const [ziel, werte] of [[band.mit, bandMit[t]], [band.ohne, bandOhne[t]]]) {
      const q = quantile(werte.sort());
      ziel.p10.push(q.p10); ziel.p50.push(q.p50); ziel.p90.push(q.p90);
    }
  }

  const zulageSumme = gesamt('zulage'), zulageReal = gesamt('zulageReal');
  const eingezahltReal = gesamt('beitragReal'), erstattungReal = gesamt('steuerplusReal');
  endeMit.sort();
  return { band, sortiertMit: endeMit, ende: { mit: quantile(endeMit), ohne: quantile(endeOhne.sort()) },
    jahreswerte, eingezahltReal, verzichtReal: gesamt('verzichtReal'), zulageSumme, zulageReal, erstattungReal, bisAlter: e.bisAlter };
}

// Sparplan mit fester Rendite, nominal
function sparplan(e, r, variante, kostenSatz) {
  const normalesDepot = variante === 'normal';
  let g = 0, f = 0, freiEingezahlt = 0;
  for (let t = 1; t <= e.jahre; t++) {
    const budget = jahresbudget(e, t);
    const bg = normalesDepot ? 0 : budget.gefoerdert;
    const bf = normalesDepot ? budget.verzicht : budget.frei;
    freiEingezahlt += bf;
    const rendite = typeof r === 'function' ? r(e, t) : r;
    const k = kostenSatz(t, g + f + bg + bf, aktienImJahr(e, t), 1 + rendite);
    const faktor = (1 + rendite) * (1 - k);
    g = (g + bg) * faktor + (variante === 'vorsorge' ? budget.zulage : 0);
    f = (f + bf) * faktor;
  }
  return { g, f, freiEingezahlt };
}

// Nettoendwert bei variablem Steuersatz im Alter
function nettoFunktion(e, r, mitZulage) {
  if (mitZulage) {
    const kostenSatz = e.kostenJahr ?? (() => e.kosten);
    const { g, f, freiEingezahlt } = sparplan(e, r, 'vorsorge', kostenSatz);
    return satz => g + f - steuerMit({ gefoerdert: g, frei: f, freiEingezahlt }, satz, e.jahre);
  }
  const { f, freiEingezahlt } = sparplan(e, r, 'normal', () => KOSTEN_FREI);
  return satz => f - steuerOhne(f, freiEingezahlt, e.aktienquote, satz);
}

// Endwert nach Kosten und Steuer, nominal
export function deterministisch(eingabe, r, mitZulage) {
  const e = { ...VORGABEN, ...eingabe };
  return nettoFunktion(e, r, mitZulage)(e.steuerAlter);
}

// Nullstelle oder null ohne Vorzeichenwechsel
function bisektion(f, lo = -0.95, hi = 3) {
  if (f(lo) >= 0 || f(hi) <= 0) return null;
  for (let i = 0; i < 100; i++) {
    const mitte = (lo + hi) / 2;
    if (f(mitte) < 0) lo = mitte; else hi = mitte;
  }
  return (lo + hi) / 2;
}

// Schnittpunkt bei festen Renditen und Kosten
export function steuergrenze(eingabe, rendite) {
  const e = { ...VORGABEN, ...eingabe };
  const vorsorge = nettoFunktion(e, rendite, true);
  const normal = nettoFunktion(e, rendite, false);
  return bisektion(satz => normal(satz) - vorsorge(satz), 0, 1);
}

// Rendite, die die Kaufkraft hält
export function noetigeRendite(eingabe) {
  const e = { ...VORGABEN, ...eingabe };
  let ziel = 0;
  for (let t = 1; t <= e.jahre; t++) ziel += jahresbudget(e, t).verzicht / (1 + e.inflation) ** (t - 1);
  const real = (r, mit) => deterministisch(e, r, mit) / (1 + e.inflation) ** e.jahre - ziel;
  return { ohne: bisektion((r) => real(r, false)), mit: bisektion((r) => real(r, true)) };
}

// Zulage als Renditeaufschlag p. a.
export function zulageAlsRendite(eingabe, r = 0.05) {
  const e = { ...VORGABEN, ...eingabe };
  const ohneKosten = () => 0;
  const summe = ({ g, f }) => g + f;
  const ziel = summe(sparplan(e, r, 'vorsorge', ohneKosten));
  const rStrich = bisektion((x) => summe(sparplan(e, x, 'nurEigenbeitrag', ohneKosten)) - ziel);
  return rStrich - r;
}

// Wert aller Zulagen bei Rentenbeginn, real
export function zulageWertReal(eingabe) {
  const e = { ...VORGABEN, ...eingabe };
  const r = erwarteteRendite, ohneKosten = () => 0;
  const mit = sparplan(e, r, 'vorsorge', ohneKosten);
  const ohne = sparplan(e, r, 'nurEigenbeitrag', ohneKosten);
  return (mit.g + mit.f - ohne.g - ohne.f) / (1 + e.inflation) ** e.jahre;
}

// Monatliche Auszahlung in heutiger Kaufkraft
export function renteEuroProMonat(endwertReal, bisAlter = 85, abAlter = 67, realzins = 0.01) {
  const n = (bisAlter - abAlter) * 12;
  if (endwertReal <= 0 || n <= 0) return 0;
  if (realzins === 0) return endwertReal / n;
  const i = (1 + realzins) ** (1 / 12) - 1;
  return (endwertReal * i) / (1 - (1 + i) ** -n);
}

export function rentePizzenProMonat(...werte) {
  return renteEuroProMonat(...werte) / PIZZA;
}
