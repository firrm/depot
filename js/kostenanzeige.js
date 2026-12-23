import { PIZZA } from './modell.js';
import { START_JAHR } from './rechner.js';

const ganz = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 0 });
const geld = new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' });
const kosten = new Intl.NumberFormat('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 4 });

export const satz = wert => kosten.format(wert * 100) + ' %';

export function kostenbetrag(euro) {
  if (euro > 0 && euro < 0.005) return '< 0,01 €';
  if (euro < PIZZA) return geld.format(euro);
  const anzahl = ganz.format(euro / PIZZA);
  return anzahl + (anzahl === '1' ? ' Pizza' : ' Pizzen');
}

export function zulagenanteil(anteil) {
  if (anteil > 0 && anteil < 0.01) return '< 1 %';
  return ganz.format(anteil * 100) + ' %';
}

export function kostenstufen(dauer, aktion) {
  if (!aktion || aktion.extern) return [satz(dauer)];
  if (aktion.freiwillig) {
    return [satz(dauer), `Mit freiwilliger Erstattung ${satz(aktion.kosten)}, hier nicht eingerechnet`];
  }
  const bis = aktion.bis && Number(aktion.bis.slice(0, 4));
  let zeit = `Ab ${START_JAHR}`;
  if (aktion.jahre) zeit = `Jahr 1–${aktion.jahre}`;
  if (bis) zeit = bis === START_JAHR ? String(bis) : `${START_JAHR}–${bis}`;
  const grenze = aktion.bis_betrag ? ` bis ${ganz.format(aktion.bis_betrag)} €` : '';
  const stufen = [`${zeit} · ${satz(aktion.kosten)}${grenze}`];
  if (bis || aktion.jahre || grenze) stufen.push(`${grenze ? 'Sonst' : 'Danach'} · ${satz(dauer)}`);
  return stufen;
}
