import { zufall } from './zufall.js';
import { zulage, FOERDERUNG } from './foerderung.js';

export const PIZZA = 10;
export const KOSTEN_FREI = 0.002;
export const KINDERJAHRE_VORGABE = 18;
export const MARKT = {
  aktien: { mu: 0.07, sigma: 0.17 },
  anleihen: { mu: 0.03, sigma: 0.05 },
  korrelation: 0.1,
};
const ABGELTUNG = 0.26375;

export const VORGABEN = {
  sparrateMonat: 150, jahre: 30, inflation: 0.025, aktienquote: 0.75,
  kinder: 0, unter25: false, steuerAlter: 0.15, kosten: 0.002,
  pfade: 2000, seed: 42,
};

// Erwartung und Schwankung der Mischung
export function portfolio(aktienquote) {
  const w = aktienquote, { aktien: a, anleihen: b, korrelation: k } = MARKT;
  const mu = w * a.mu + (1 - w) * b.mu;
  const varianz = w * w * a.sigma ** 2 + (1 - w) ** 2 * b.sigma ** 2
    + 2 * w * (1 - w) * k * a.sigma * b.sigma;
  return { mu, sigma: Math.sqrt(varianz) };
}

export function teilfreistellung(aktienquote) {
  return aktienquote > 0.5 ? 0.3 : aktienquote >= 0.25 ? 0.15 : 0;
}

// Abgeltungsteuer auf Gewinne im freien Sparplan
export function steuerOhne(endwert, eingezahlt, aktienquote) {
  const gewinn = Math.max(0, endwert - eingezahlt);
  return gewinn * ABGELTUNG * (1 - teilfreistellung(aktienquote));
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

export function jahresBeitraege(e) {
  const beitrag = 12 * e.sparrateMonat;
  const gefoerdert = Math.min(beitrag, FOERDERUNG.gefoerdertBis);
  return { beitrag, gefoerdert, frei: beitrag - gefoerdert };
}

export function zulageImJahr(e, t) {
  const { beitrag } = jahresBeitraege(e);
  let kinder = 0;
  for (let i = 0; i < e.kinder; i++) {
    if (t <= (e.kinderJahre?.[i] ?? KINDERJAHRE_VORGABE)) kinder++;
  }
  return zulage({ eigenbeitrag: beitrag, kinder, bonus: e.unter25 && t === 1 }).summe;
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
  const { mu, sigma: sigmaMix } = portfolio(e.aktienquote);
  const sigma = e.sigmaOverride ?? sigmaMix;
  const { m, s } = lognormal(mu, sigma);
  const { beitrag, gefoerdert: beitragG, frei: beitragF } = jahresBeitraege(e);
  const T = e.jahre, n = e.pfade, r = zufall(e.seed);
  const deflator = (t) => (1 + e.inflation) ** t;
  const jahreswerte = Array.from({ length: T }, (_, i) => {
    const zulage = zulageImJahr(e, i + 1);
    return { zulage, beitragReal: beitrag / deflator(i), zulageReal: zulage / deflator(i + 1) };
  });

  const bandMit = Array.from({ length: T + 1 }, () => new Float64Array(n));
  const bandOhne = Array.from({ length: T + 1 }, () => new Float64Array(n));
  const endeMit = new Float64Array(n), endeOhne = new Float64Array(n);

  const kostenSatz = e.kostenJahr ?? (() => e.kosten);
  for (let p = 0; p < n; p++) {
    let g = 0, f = 0, o = 0;
    for (let t = 1; t <= T; t++) {
      const brutto = Math.exp(m + s * r.normal());
      const netto = brutto * (1 - kostenSatz(t, g + f + beitrag)), nettoFrei = brutto * (1 - KOSTEN_FREI);
      g = (g + beitragG) * netto + jahreswerte[t - 1].zulage;
      f = (f + beitragF) * netto;
      o = (o + beitrag) * nettoFrei;
      bandMit[t][p] = (g + f) / deflator(t);
      bandOhne[t][p] = o / deflator(t);
    }
    const steuer = steuerMit({ gefoerdert: g, frei: f, freiEingezahlt: beitragF * T }, e.steuerAlter, T);
    endeMit[p] = (g + f - steuer) / deflator(T);
    endeOhne[p] = (o - steuerOhne(o, beitrag * T, e.aktienquote)) / deflator(T);
  }

  const band = { mit: { p10: [], p50: [], p90: [] }, ohne: { p10: [], p50: [], p90: [] } };
  for (let t = 0; t <= T; t++) {
    for (const [ziel, werte] of [[band.mit, bandMit[t]], [band.ohne, bandOhne[t]]]) {
      const q = quantile(werte.sort());
      ziel.p10.push(q.p10); ziel.p50.push(q.p50); ziel.p90.push(q.p90);
    }
  }

  let zulageSumme = 0, zulageReal = 0, eingezahltReal = 0;
  for (const jahr of jahreswerte) {
    zulageSumme += jahr.zulage;
    zulageReal += jahr.zulageReal;
    eingezahltReal += jahr.beitragReal;
  }
  endeMit.sort();
  return { band, sortiertMit: endeMit, ende: { mit: quantile(endeMit), ohne: quantile(endeOhne.sort()) },
    jahreswerte, eingezahltReal, zulageSumme, zulageReal };
}

// Sparplan mit fester Rendite, nominal
function sparplan(e, r, { zulagen, kostenSatz }) {
  const { gefoerdert: bg, frei: bf } = jahresBeitraege(e);
  let g = 0, f = 0;
  for (let t = 1; t <= e.jahre; t++) {
    const k = kostenSatz(t, g + f + bg + bf);
    const faktor = (1 + r) * (1 - k);
    g = (g + bg) * faktor + (zulagen ? zulageImJahr(e, t) : 0);
    f = (f + bf) * faktor;
  }
  return { g, f, freiEingezahlt: bf * e.jahre };
}

// Endwert nach Kosten und Steuer, nominal
export function deterministisch(eingabe, r, mitZulage) {
  const e = { ...VORGABEN, ...eingabe };
  if (mitZulage) {
    const kostenSatz = e.kostenJahr ?? (() => e.kosten);
    const { g, f, freiEingezahlt } = sparplan(e, r, { zulagen: true, kostenSatz });
    return g + f - steuerMit({ gefoerdert: g, frei: f, freiEingezahlt }, e.steuerAlter, e.jahre);
  }
  const { g, f } = sparplan(e, r, { zulagen: false, kostenSatz: () => KOSTEN_FREI });
  const beitrag = jahresBeitraege(e).beitrag;
  return g + f - steuerOhne(g + f, beitrag * e.jahre, e.aktienquote);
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

// Rendite, die die Kaufkraft hält
export function noetigeRendite(eingabe) {
  const e = { ...VORGABEN, ...eingabe };
  const { beitrag } = jahresBeitraege(e);
  let ziel = 0;
  for (let t = 1; t <= e.jahre; t++) ziel += beitrag / (1 + e.inflation) ** (t - 1);
  const real = (r, mit) => deterministisch(e, r, mit) / (1 + e.inflation) ** e.jahre - ziel;
  return { ohne: bisektion((r) => real(r, false)), mit: bisektion((r) => real(r, true)) };
}

// Zulage als Renditeaufschlag p. a.
export function zulageAlsRendite(eingabe, r = 0.05) {
  const e = { ...VORGABEN, ...eingabe };
  const ohneKosten = () => 0;
  const summe = ({ g, f }) => g + f;
  const ziel = summe(sparplan(e, r, { zulagen: true, kostenSatz: ohneKosten }));
  const rStrich = bisektion((x) => summe(sparplan(e, x, { zulagen: false, kostenSatz: ohneKosten })) - ziel);
  return rStrich - r;
}

// Wert aller Zulagen bei Rentenbeginn, real
export function zulageWertReal(eingabe) {
  const e = { ...VORGABEN, ...eingabe };
  const r = portfolio(e.aktienquote).mu, ohneKosten = () => 0;
  const mit = sparplan(e, r, { zulagen: true, kostenSatz: ohneKosten });
  const ohne = sparplan(e, r, { zulagen: false, kostenSatz: ohneKosten });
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
