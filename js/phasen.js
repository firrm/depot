import { pizzastueck } from './konsum.js';
import { pizzaAnzahl } from './rechner.js';

function pizza(x, y, s, anteil) {
  const rand = anteil < 1 ? `<circle cx="${x + s/2}" cy="${y + s/2}" r="${s * .46}"
    fill="none" stroke="currentColor" opacity=".58" stroke-width="1.5" stroke-dasharray="3 3"/>` : '';
  const schnitt = anteil < 1 ? `style="clip-path:${pizzastueck(anteil)}"` : '';
  return rand + `<use href="#pizza" x="${x}" y="${y}" width="${s}" height="${s}" ${schnitt}/>`;
}

function portion(menge, x, y, breite, hoehe) {
  const n = Math.ceil(menge);
  const spalten = n <= 2 ? n : Math.ceil(Math.sqrt(n * breite / hoehe));
  const zeilen = Math.ceil(n / spalten);
  const s = Math.min(breite / spalten, hoehe / zeilen, 64);
  return Array.from({ length: n }, (_, i) => {
    const z = Math.floor(i / spalten);
    const anzahl = Math.min(n - z * spalten, spalten);
    return pizza(x + (i % spalten - anzahl/2) * s, y + (z - zeilen/2) * s, s, menge - i);
  }).join('');
}

function beschriftung(titel, menge, x, y, h, hell = false) {
  const klein = h < 115;
  const gruppiert = menge > 12;
  const text = gruppiert ? '× ' + menge.toLocaleString('de-DE', { maximumFractionDigits: 2 }) : pizzaAnzahl(menge);
  const anzahl = gruppiert ? 1 : menge;
  const verschiebung = klein ? 24 : 0;
  const bild = klein ? portion(anzahl, -55, 0, 46, 46)
    : portion(anzahl, 0, -26, 142, Math.min(115, h - 68));
  const farbe = hell ? 'weiss' : '';
  const eng = klein && text.length > 8 ? 'kompakt' : '';
  const oben = klein ? -6 : Math.min(65, h / 4 - 9);
  return `<g transform="translate(${x} ${y})" color="var(--${hell ? 'papier' : 'tinte'})">
    ${bild}
    <text class="${farbe}" x="${verschiebung}" y="${oben}">${titel}</text>
    <text class="${farbe} wert ${eng}" x="${verschiebung}" y="${oben + 25}">${text}</text>
  </g>`;
}

export function zeichnePhasen(svg, m, zeit) {
  const faktor = 288 / Math.max(m.heute + m.verzicht, m.morgen);
  const konsum = m.heute * faktor, sparen = m.verzicht * faktor;
  const rente = m.rente * faktor, depot = m.depot * faktor;
  const links = 312 - konsum - sparen, rechts = 312 - rente - depot;
  // Dünne Abschnitte außerhalb beschriften
  const wenig = konsum < 54;
  const start = wenig ? links - 94 : links + sparen / 2;
  const ende = rechts + depot / 2;
  const rand = Math.min(0, links - (sparen < 54 ? 60 : 0), rechts - (depot < 54 ? 60 : 0));
  svg.setAttribute('viewBox', `0 ${rand} 480 ${442 - rand}`);
  const sparenY = wenig ? start : sparen < 54 ? links - 32 : start;
  const depotY = depot < 54 ? rechts - 32 : ende;
  const renteText = rente >= 54
    ? beschriftung('Rente', m.rente, 387, 312 - rente / 2, rente, true)
    : `<text x="238" y="282">Rente</text><text x="238" y="304" class="wert kompakt">${pizzaAnzahl(m.rente)}</text>
       <path d="M288 298L302 ${312 - rente / 2}" stroke="var(--tinte)" stroke-width="2"/>`;
  svg.querySelector('#phasenbalken').innerHTML = `
    <rect x="10" y="${links}" width="166" height="${sparen}" class="gespart"/>
    <rect x="10" y="${312 - konsum}" width="166" height="${konsum}" fill="var(--blau)"/>
    <rect x="304" y="${rechts}" width="166" height="${depot}" class="angelegt"/>
    <rect x="304" y="${312 - rente}" width="166" height="${rente}" fill="var(--blau)"/>
    ${beschriftung('Sparen', m.verzicht, 93, sparenY, sparen)}
    ${beschriftung('Konsum', m.heute, 93, wenig ? links - 32 : 312 - konsum / 2, konsum, !wenig)}
    ${beschriftung(depot < 115 ? 'Depot' : 'Aus dem Depot', m.depot, 387, depotY, depot)}
    ${renteText}
    <g fill="none" stroke="var(--blau)" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">
      <path d="M183 ${start}C241 ${start} 239 ${ende} 296 ${ende}m-10 -7l10 7-10 7"/>
    </g>
    <text class="pfeil" x="240" y="${Math.min(start, ende) - 13}">Investieren</text>`;
  svg.querySelector('#heute-summe').textContent = pizzaAnzahl(m.heute);
  svg.querySelector('#morgen-summe').textContent = pizzaAnzahl(m.morgen);
  svg.querySelector('desc').textContent = `Heute sparst du ${pizzaAnzahl(m.verzicht)} ${zeit}. `
    + `Du kannst dir ${pizzaAnzahl(m.heute)} leisten. Morgen kommen ${pizzaAnzahl(m.depot)} aus dem Depot `
    + `zur Rente von ${pizzaAnzahl(m.rente)} dazu. Insgesamt sind das ${pizzaAnzahl(m.morgen)} ${zeit}.`;
}
