import { pizzaAnzahl } from './rechner.js';
import { PIZZA, VORGABEN } from './modell.js';

const kapitalsteuer = 0.25;
const zahl = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 2 });
const prozent = new Intl.NumberFormat('de-DE', { style: 'percent', maximumFractionDigits: 1 });
const geld = new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' });

// Eine Pizza Konsumverzicht, einmalige Anlage
export function steuerbeispiel(heute, rendite, jahre) {
  const wachstum = (1 + rendite) ** jahre;
  const preise = (1 + VORGABEN.inflation) ** jahre;
  const brutto = PIZZA / (1 - heute);
  const vorsorge = wachstum / ((1 - heute) * preise);
  const normal = (1 + (wachstum - 1) * (1 - kapitalsteuer)) / preise;
  const grenze = heute + (1 - heute) * kapitalsteuer * (1 - 1 / wachstum);
  return { brutto, vorsorge, normal, grenze };
}

function zeichneSteuern(svg, { vorsorge, normal, grenze }) {
  const x = satz => 48 + 330 * satz / 0.6;
  const schritt = Math.ceil(vorsorge * 2.5) / 10;
  const y = wert => 212 - 174 * wert / (4 * schritt);
  const raster = Array.from({ length: 5 }, (_, i) => {
    const wert = i * schritt;
    const satz = i * 0.15;
    return `<path d="M48 ${y(wert)}H378"/>
      <text x="40" y="${y(wert) + 5}" text-anchor="end">${zahl.format(wert)}</text>
      <text x="${x(satz)}" y="238">${prozent.format(satz)}</text>`;
  });
  const mitte = x(grenze);
  svg.innerHTML = `<g class="steuerraster">${raster.join('')}</g>
    <path d="M${mitte} 28V212" stroke="var(--tinte)" stroke-dasharray="2 4"/>
    <path d="M48 ${y(vorsorge)}L378 ${y(vorsorge * 0.4)}" stroke="var(--blau)" stroke-width="4"/>
    <path d="M48 ${y(normal)}H378" stroke="var(--normal)" stroke-width="3" stroke-dasharray="8 5"/>
    <circle cx="${mitte}" cy="${y(normal)}" r="7" stroke="var(--tinte)" stroke-width="2.5" fill="var(--gelb)"/>
    <text x="${mitte}" y="19" font-weight="700">${prozent.format(grenze)}</text>`;
}

export function starteSteuern() {
  const kapitel = document.querySelector('#steuern');
  const regler = kapitel.querySelectorAll('input');
  function aktualisiere() {
    const [heute, rendite, jahre] = Array.from(regler, feld => {
      const wert = feld.valueAsNumber;
      const text = zahl.format(wert) + feld.dataset.einheit;
      kapitel.querySelector(`output[for="${feld.id}"]`).value = text;
      feld.setAttribute('aria-valuetext', text);
      feld.style.setProperty('--fuell', 100 * (wert - feld.min) / (feld.max - feld.min) + '%');
      return wert;
    });
    const werte = steuerbeispiel(heute / 100, rendite / 100, jahre);
    kapitel.querySelector('#steuer-brutto').textContent = geld.format(werte.brutto);
    kapitel.querySelector('#steuer-grenze').textContent = prozent.format(werte.grenze);
    kapitel.querySelector('#steuer-pizzen').textContent = pizzaAnzahl(werte.normal);
    kapitel.querySelector('#steuer-unten').hidden = werte.grenze === 0;
    zeichneSteuern(kapitel.querySelector('#steuerkurven'), werte);
  }
  aktualisiere();
  kapitel.addEventListener('input', aktualisiere);
  kapitel.querySelector('#steuerbild').hidden = false;
}
