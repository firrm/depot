import { zufall } from './zufall.js';
import { zulage, FOERDERUNG } from './foerderung.js';

export const PIZZA = 10;
export const KOSTEN_FREI = 0.002;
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
  return aktienquote >= 0.5 ? 0.3 : aktienquote >= 0.25 ? 0.15 : 0;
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
  return zulage({ eigenbeitrag: beitrag, kinder: e.kinder, bonus: e.unter25 && t === 1 }).summe;
}

function quantil(sortiert, q) {
  return sortiert[Math.floor(q * (sortiert.length - 1))];
}

function quantile(werte) {
  const s = Float64Array.from(werte).sort();
  return { p10: quantil(s, 0.1), p50: quantil(s, 0.5), p90: quantil(s, 0.9) };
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

  const bandMit = Array.from({ length: T + 1 }, () => new Float64Array(n));
  const bandOhne = Array.from({ length: T + 1 }, () => new Float64Array(n));
  const endeMit = new Float64Array(n), endeOhne = new Float64Array(n);

  for (let p = 0; p < n; p++) {
    let g = 0, f = 0, o = 0;
    for (let t = 1; t <= T; t++) {
      const brutto = Math.exp(m + s * r.normal());
      const netto = brutto * (1 - e.kosten), nettoFrei = brutto * (1 - KOSTEN_FREI);
      g = (g + beitragG) * netto + zulageImJahr(e, t);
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
      const q = quantile(werte);
      ziel.p10.push(q.p10); ziel.p50.push(q.p50); ziel.p90.push(q.p90);
    }
  }

  let zulageSumme = 0, zulageReal = 0, eingezahltReal = 0;
  for (let t = 1; t <= T; t++) {
    const z = zulageImJahr(e, t);
    zulageSumme += z; zulageReal += z / deflator(t); eingezahltReal += beitrag / deflator(t);
  }
  return { band, ende: { mit: quantile(endeMit), ohne: quantile(endeOhne) },
    eingezahltReal, zulageSumme, zulageReal };
}
