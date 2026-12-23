import { PIZZA, renteEuroProMonat, zulageImJahr } from './modell.js';
import { GEHALT, RENTE } from './konsum.js';
import { zulage } from './foerderung.js';

const anzahl = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 2 });
export const START_JAHR = 2027;

export function bonusMoeglich(jahre) {
  return 67 - jahre < 25;
}

export function auszahlungsjahr(jahre) {
  return START_JAHR + jahre;
}

export function foerderungImStartjahr(e) {
  const jahr = zulage({ eigenbeitrag: e.sparrateMonat * 12, kinder: e.kinder, bonus: e.unter25 });
  return { ...jahr, monatlich: (jahr.grund + jahr.kind) / 12 };
}

export function zulagenwechsel(e) {
  if (!foerderungImStartjahr(e).kind) return [];
  return [...new Set(e.kinderJahre)]
    .filter(jahre => jahre < e.jahre)
    .sort((a, b) => a - b)
    .map(jahre => ({
      jahr: START_JAHR + jahre,
      monatlich: zulageImJahr(e, jahre + 1) / 12,
    }));
}

export function monatsband({ p10, p90 }, bisAlter = 85) {
  return { unten: renteEuroProMonat(p10, bisAlter), oben: renteEuroProMonat(p90, bisAlter) };
}

export function kinderdauer(restjahre, laufzeit) {
  return Math.min(restjahre, laufzeit);
}

export function pizzaAnzahl(wert) {
  if (wert > 0 && wert < 0.005) return '< 0,01 Pizzen';
  if (wert % 1 === 0.5) {
    return wert === 0.5 ? '½ Pizza' : Math.floor(wert) + '½ Pizzen';
  }
  const text = anzahl.format(wert);
  return text + (text === '1' ? ' Pizza' : ' Pizzen');
}

export function konsumphasen(sparrate, auszahlung, tage) {
  const sparen = sparrate / 30 * tage;
  const netto = auszahlung / 30 * tage;
  const verzicht = sparen / PIZZA;
  const depot = netto / PIZZA;
  const rente = RENTE * tage;
  const heute = GEHALT * tage - verzicht;
  return { sparen, netto, verzicht, heute, depot, rente, morgen: rente + depot };
}

export function szenario(r, q) {
  const rang = { p10: 10, p50: 50, p90: 90 }[q];
  const netto = r.ende.mit[q];
  return {
    rang, netto,
    brutto: r.band.mit[q].at(-1),
    differenz: netto - r.ende.ohne[q],
    monat: renteEuroProMonat(netto, r.bisAlter),
    hoehe: netto / (r.sortiertMit.at(-1) || 1),
  };
}
