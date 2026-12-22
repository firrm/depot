import { PIZZA, renteEuroProMonat } from './modell.js';
import { zulage } from './foerderung.js';

const anzahl = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 2 });
export const START_JAHR = 2027;

export function auszahlungsjahr(jahre) {
  return START_JAHR + jahre;
}

export function foerderungImStartjahr(e) {
  const jahr = zulage({ eigenbeitrag: e.sparrateMonat * 12, kinder: e.kinder, bonus: e.unter25 });
  return { ...jahr, monatlich: (jahr.grund + jahr.kind) / 12 };
}

export function monatsband({ p10, p90 }) {
  return { unten: renteEuroProMonat(p10), oben: renteEuroProMonat(p90) };
}

export function kinderdauer(restjahre, laufzeit) {
  return Math.min(restjahre, laufzeit);
}

export function pizzaVergleich(euro) {
  const wert = anzahl.format(euro / PIZZA);
  return wert + (wert === '1' ? ' Pizza' : ' Pizzen');
}

// Beide Phasen nutzen denselben Maßstab
export function pizzamengen(sparrate, auszahlung) {
  const max = Math.max(sparrate, auszahlung) / PIZZA;
  const faktor = [1, 2, 5, 10, 20].find(n => max <= n * 40) ?? Math.ceil(max / 40);
  const anzahl = euro => euro / (PIZZA * faktor);
  return { faktor, heute: anzahl(sparrate), morgen: anzahl(auszahlung) };
}

export function szenario(r, q) {
  const rang = { p10: 10, p50: 50, p90: 90 }[q];
  const netto = r.ende.mit[q];
  return {
    rang, netto,
    brutto: r.band.mit[q].at(-1),
    differenz: netto - r.ende.ohne[q],
    monat: renteEuroProMonat(netto),
    hoehe: netto / (r.sortiertMit.at(-1) || 1),
  };
}
