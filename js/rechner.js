import { PIZZA } from './modell.js';
import { zulage } from './foerderung.js';

const anzahl = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 2 });

export function foerderungImStartjahr(e) {
  return zulage({ eigenbeitrag: e.sparrateMonat * 12, kinder: e.kinder, bonus: e.unter25 });
}

export function kinderdauer(restjahre, laufzeit) {
  return Math.min(restjahre, laufzeit);
}

export function pizzaVergleich(euro) {
  const wert = anzahl.format(euro / PIZZA);
  return wert + (wert === '1' ? ' Pizza' : ' Pizzen');
}
