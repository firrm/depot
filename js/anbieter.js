import { VORGABEN, PIZZA, erwarteteRendite, deterministisch } from './modell.js';

export const TYPEN = ['Neobroker', 'Direktbank', 'Sparkasse', 'Filialbank', 'Robo', 'Fondsgesellschaft', 'Versicherer'];
const STATUS = ['bestaetigt', 'angekuendigt'];
const DATUM = /^\d{4}-\d{2}-\d{2}$/;
const MONATE_GUELTIG = 7;

function gueltigesDatum(text) {
  if (typeof text !== 'string' || !DATUM.test(text)) return false;
  const datum = new Date(text);
  return Number.isFinite(datum.getTime()) && datum.toISOString().slice(0, 10) === text;
}

function gueltigerSatz(satz) {
  return Number.isFinite(satz) && satz >= 0 && satz <= 0.02;
}

export function dauerKosten(a, aktienquote) {
  const k = a.kosten_dauerhaft;
  if (typeof k === 'number') return k;
  return aktienquote * k.aktien + (1 - aktienquote) * k.anleihen;
}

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
    if (!a || typeof a !== 'object' || Array.isArray(a)) {
      fehler.push(`${i}: Anbieter fehlt`);
      return;
    }
    const wo = `${i} (${a.name ?? '?'})`;
    for (const feld of ['name', 'anlage']) {
      if (typeof a[feld] !== 'string' || !a[feld].trim()) fehler.push(`${wo}: ${feld} fehlt`);
    }
    if (!TYPEN.includes(a.typ)) fehler.push(`${wo}: Typ unbekannt`);
    if (!STATUS.includes(a.status)) fehler.push(`${wo}: Status unbekannt`);
    const k = a.kosten_dauerhaft;
    if (!gueltigerSatz(k) && !(gueltigerSatz(k?.aktien) && gueltigerSatz(k?.anleihen)))
      fehler.push(`${wo}: Kosten unplausibel`);
    if (!gueltigesDatum(a.geprueft_am)) fehler.push(`${wo}: Prüfdatum ungültig`);
    if (!sichereQuelle(a.quelle)) fehler.push(`${wo}: Quelle ungültig`);
    if (a.aktion != null) {
      const { kosten, bis, bis_betrag, freiwillig } = a.aktion;
      if (!gueltigerSatz(kosten)) fehler.push(`${wo}: Aktionskosten ungültig`);
      if (bis !== null && !gueltigesDatum(bis)) fehler.push(`${wo}: Aktionsende ungültig`);
      if (bis_betrag != null && !(Number.isFinite(bis_betrag) && bis_betrag > 0))
        fehler.push(`${wo}: Betragsgrenze ungültig`);
      if (freiwillig !== undefined && typeof freiwillig !== 'boolean')
        fehler.push(`${wo}: Erstattungsart ungültig`);
    }
  });
  return fehler;
}

// Kostensatz eines Jahres samt Aktion
export function kostenplan(anbieter, start = new Date('2027-01-01'), aktienquote = VORGABEN.aktienquote) {
  const { aktion } = anbieter;
  return (t, wert, quote = aktienquote) => {
    const dauer = dauerKosten(anbieter, quote);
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
  const r = erwarteteRendite;
  const ohne = deterministisch({ ...e, kosten: 0, kostenJahr: undefined }, r, true);
  const mit = deterministisch({ ...e, kostenJahr: kostenplan(anbieter, start, e.aktienquote) }, r, true);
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
