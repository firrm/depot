import { VORGABEN, PIZZA, portfolio, deterministisch } from './modell.js';

export const TYPEN = ['Neobroker', 'Direktbank', 'Sparkasse', 'Filialbank', 'Robo', 'Fondsgesellschaft', 'Versicherer'];
const STATUS = ['bestaetigt', 'angekuendigt'];
const PFLICHT = ['name', 'typ', 'status', 'kosten_dauerhaft', 'anlage', 'quelle', 'geprueft_am'];
const DATUM = /^\d{4}-\d{2}-\d{2}$/;
const MONATE_GUELTIG = 7;

// Nur https mit sauberer Schreibweise
function sichereQuelle(text) {
  try {
    const url = new URL(text);
    return url.protocol === 'https:' && url.href === text;
  } catch { return false; }
}

// Zeichen für HTML entschärfen
export function maskiere(text) {
  return String(text).replace(/[&<>"']/g, (z) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[z]);
}

// Fehlerliste, leer heißt gültig
export function pruefe(daten) {
  const fehler = [];
  if (daten?.schema !== 1 || !Array.isArray(daten.anbieter)) return ['Schema 1 mit Liste erwartet'];
  daten.anbieter.forEach((a, i) => {
    const wo = `${i} (${a.name ?? '?'})`;
    for (const feld of PFLICHT) if (a[feld] === undefined || a[feld] === '') fehler.push(`${wo}: ${feld} fehlt`);
    if (!TYPEN.includes(a.typ)) fehler.push(`${wo}: Typ unbekannt`);
    if (!STATUS.includes(a.status)) fehler.push(`${wo}: Status unbekannt`);
    if (typeof a.kosten_dauerhaft !== 'number' || a.kosten_dauerhaft < 0 || a.kosten_dauerhaft > 0.02)
      fehler.push(`${wo}: Kosten unplausibel`);
    if (!DATUM.test(a.geprueft_am ?? '')) fehler.push(`${wo}: Prüfdatum ungültig`);
    if (a.quelle && !sichereQuelle(a.quelle)) fehler.push(`${wo}: Quelle ungültig`);
    if (a.aktion) {
      if (typeof a.aktion.kosten !== 'number') fehler.push(`${wo}: Aktionskosten fehlen`);
      if (a.aktion.bis !== null && !DATUM.test(a.aktion.bis)) fehler.push(`${wo}: Aktionsende ungültig`);
    }
  });
  return fehler;
}

// Kostensatz eines Jahres samt Aktion
export function kostenplan(anbieter, start = new Date('2027-01-01')) {
  const { aktion, kosten_dauerhaft: dauer } = anbieter;
  return (t, wert) => {
    if (!aktion || aktion.freiwillig) return dauer;
    const jahresBeginn = new Date(Date.UTC(start.getUTCFullYear() + t - 1, 0, 1));
    if (aktion.bis && jahresBeginn > new Date(aktion.bis)) return dauer;
    if (!aktion.bis_betrag || wert <= aktion.bis_betrag) return aktion.kosten;
    return (aktion.bis_betrag * aktion.kosten + (wert - aktion.bis_betrag) * dauer) / wert;
  };
}

// Kosten über die Laufzeit, real
export function kostenUeberLaufzeit(anbieter, eingabe, start) {
  const e = { ...VORGABEN, ...eingabe, steuerAlter: 0 };
  const r = portfolio(e.aktienquote).mu;
  const ohne = deterministisch({ ...e, kosten: 0, kostenJahr: undefined }, r, true);
  const mit = deterministisch({ ...e, kostenJahr: kostenplan(anbieter, start) }, r, true);
  const euroReal = Math.max(0, ohne - mit) / (1 + e.inflation) ** e.jahre;
  return { euroReal, pizzen: euroReal / PIZZA };
}

// Ältestes Prüfdatum und Verfall
export function stand(liste, heute = new Date()) {
  const datum = new Date(Math.min(...liste.map((a) => new Date(a.geprueft_am))));
  const grenze = new Date(datum);
  grenze.setUTCMonth(grenze.getUTCMonth() + MONATE_GUELTIG);
  return { datum, veraltet: heute > grenze };
}

export function bestaetigte(liste) {
  return liste.filter((a) => a.status === 'bestaetigt');
}

export function freigegeben(liste) {
  const b = bestaetigte(liste);
  return b.length >= 8 && new Set(b.map((a) => a.typ)).size >= 3;
}
