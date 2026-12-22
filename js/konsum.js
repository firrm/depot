import { PIZZA } from './modell.js';

export const GEHALT = 2, RENTE = 0.5;
const INFLATION = 2.5, JAHRE = 30;
const NS = 'http://www.w3.org/2000/svg';
const anzahl = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 2 });
const euro = new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' });

const prozent = new Intl.NumberFormat('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export function verdopplung(jahre) {
  const faktor = 2 ** (1 / jahre);
  return { real: 100 * (faktor - 1), nominal: (100 + INFLATION) * faktor - 100 };
}

export function konsum(sparbetrag, rendite) {
  const sparen = sparbetrag / PIZZA;
  const anlage = sparen * ((100 + rendite) / (100 + INFLATION)) ** JAHRE;
  return { heute: GEHALT - sparen, sparen, anlage, morgen: RENTE + anlage };
}

function pizzen(wert) {
  return anzahl.format(wert) + (wert === 1 ? ' Pizza' : ' Pizzen');
}

export function pizzastueck(anteil) {
  const winkel = 2 * Math.PI * anteil;
  const radius = 50 / Math.max(Math.abs(Math.sin(winkel)), Math.abs(Math.cos(winkel)));
  const x = 50 + radius * Math.sin(winkel);
  const y = 50 - radius * Math.cos(winkel);
  const ecken = ['100% 0%', '100% 100%', '0% 100%', '0% 0%']
    .filter((_, j) => anteil > (j + 0.5) / 4);
  return `fill-box polygon(${['50% 50%', '50% 0%', ...ecken, x + '% ' + y + '%'].join(',')})`;
}

function portionen(gruppe, wert, hoehe) {
  gruppe.replaceChildren();
  if (wert === 0.5 && hoehe >= 46) {
    const halb = document.createElementNS(NS, 'use');
    halb.setAttribute('href', '#pizza');
    halb.setAttribute('width', 46);
    halb.setAttribute('height', 46);
    halb.style.clipPath = 'fill-box inset(0 0 0 50%)';
    gruppe.setAttribute('transform', `translate(-10 ${(hoehe - 46) / 2})`);
    gruppe.append(halb);
    return;
  }
  if (hoehe < 72) return;
  wert = Number(wert.toFixed(10));
  const n = Math.ceil(wert);
  const groesse = Math.min(hoehe - 49, 104 / n, 58);
  gruppe.setAttribute('transform', `translate(${(120 - n * groesse) / 2} ${(hoehe - 42 - groesse) / 2})`);
  for (let i = 0; i < n; i++) {
    const pizza = document.createElementNS(NS, 'use');
    pizza.setAttribute('href', '#pizza');
    pizza.setAttribute('width', groesse);
    pizza.setAttribute('height', groesse);
    pizza.setAttribute('x', i * groesse);
    const anteil = wert - i;
    if (anteil < 1) pizza.style.clipPath = pizzastueck(anteil);
    gruppe.append(pizza);
  }
}

function balken(gruppe, x, oben, hoehe, wert) {
  gruppe.setAttribute('transform', `translate(${x} ${oben})`);
  gruppe.style.display = wert === 0 ? 'none' : '';
  if (wert === 0) return;
  gruppe.querySelector('rect').setAttribute('height', hoehe);
  const [titel, zahl] = gruppe.querySelectorAll('text');
  const halb = wert === 0.5 && hoehe >= 46;
  const mitte = hoehe >= 72 ? Math.min(hoehe - 24, hoehe / 2 + 23) : hoehe / 2;
  titel.setAttribute('x', halb ? 76 : 60);
  const kompakt = hoehe < 43;
  titel.setAttribute('y', mitte - 5);
  titel.style.display = kompakt ? 'none' : '';
  zahl.textContent = (kompakt ? titel.textContent + ' ' : '') + anzahl.format(wert);
  zahl.classList.toggle('kompakt', kompakt);
  const daneben = hoehe < 19 && gruppe.id === 'verzehr';
  zahl.setAttribute('x', daneben ? 182 : halb ? 76 : 60);
  zahl.setAttribute('y', hoehe < 19 && !daneben ? -7 : mitte + (kompakt ? 5 : 15));
  zahl.classList.toggle('aussen', daneben);
  portionen(gruppe.querySelector('.portion'), wert, hoehe);
}

function zeichne(bild, r) {
  const skala = Math.max(GEHALT, r.morgen);
  const einheit = 200 / skala;
  const y = (v) => 218 - v * einheit;
  const raster = bild.querySelector('.skala');
  raster.replaceChildren();
  for (let i = 1; i <= skala; i++) {
    const linie = document.createElementNS(NS, 'path');
    linie.setAttribute('d', `M28 ${y(i)}H414`);
    const zahl = document.createElementNS(NS, 'text');
    zahl.setAttribute('x', 17);
    zahl.setAttribute('y', y(i) + 6);
    zahl.textContent = i;
    raster.append(linie, zahl);
  }
  balken(bild.querySelector('#verzicht'), 40, y(GEHALT), r.sparen * einheit, r.sparen);
  balken(bild.querySelector('#verzehr'), 40, y(r.heute), r.heute * einheit, r.heute);
  balken(bild.querySelector('#ertrag'), 282, y(r.morgen), r.anlage * einheit, r.anlage);
  balken(bild.querySelector('#rente'), 282, y(RENTE), RENTE * einheit, RENTE);

  const pfeil = bild.querySelector('#transfer');
  pfeil.style.display = r.sparen ? '' : 'none';
  const start = y(GEHALT - r.sparen / 2), ende = y(RENTE + r.anlage / 2);
  const [linie, spitze] = pfeil.querySelectorAll('path');
  linie.setAttribute('d', `M165 ${start}C221 ${start} 221 ${ende} 274 ${ende}`);
  spitze.setAttribute('transform', `translate(274 ${ende})`);
  pfeil.querySelector('text').setAttribute('y', Math.min(start, ende) - 11);
  bild.querySelector('#konsum-heute').textContent = anzahl.format(r.heute);
  bild.querySelector('#konsum-morgen').textContent = anzahl.format(r.morgen);
  bild.querySelector('#konsum-text').textContent =
    `Heute konsumierst du ${pizzen(r.heute)} und sparst für später ${pizzen(r.sparen)}. `
    + `Morgen konsumierst du ${pizzen(r.morgen)}, davon eine halbe Pizza aus der Rente.`;
}

function fazit(r) {
  if (!r.sparen) return 'Du gibst heute alles aus. Morgen bleibt die halbe Pizza aus der Rente.';
  if (Math.abs(r.heute - r.morgen) < 1e-10)
    return `Du hast deinen Konsum geglättet. Heute und morgen kannst du jeweils ${pizzen(r.heute)} essen.`;
  const differenz = r.anlage - r.sparen;
  const bilanz = differenz === 0 ? 'Deine Kaufkraft bleibt gleich.'
    : `Das sind ${pizzen(Math.abs(differenz))} ${differenz < 0 ? 'weniger' : 'mehr'}.`;
  return `Heute verzichtest du auf ${pizzen(r.sparen)}. Morgen bekommst du dafür ${pizzen(r.anlage)}. ${bilanz}`;
}

function starteZeitvergleich() {
  const regler = document.querySelector('#zeitraum');
  const marke = document.querySelector('#zeit-marke');
  const x = (jahr) => 50 + (jahr - 10) * 11.6;
  const y = (jahr) => 180 - verdopplung(jahr).real * 20;
  const punkte = Array.from({ length: 31 }, (_, i) => `${x(i + 10)} ${y(i + 10)}`);
  document.querySelector('#zinskurve').setAttribute('d', 'M' + punkte.join('L'));

  function aktualisiere() {
    const jahre = regler.valueAsNumber;
    const zins = verdopplung(jahre);
    const real = prozent.format(zins.real) + ' %';
    marke.setAttribute('transform', `translate(${x(jahre)} ${y(jahre)})`);
    marke.querySelector('path').setAttribute('d', `M0 0V${180 - y(jahre)}`);
    const text = marke.querySelector('text');
    text.setAttribute('text-anchor', jahre < 14 ? 'start' : jahre > 37 ? 'end' : 'middle');
    text.textContent = real;
    regler.setAttribute('aria-valuetext', jahre + ' Jahre');
    regler.style.setProperty('--fuell', `${(jahre - 10) / 30 * 100}%`);
    document.querySelector('#zeit-jahre').textContent = jahre + ' Jahre';
    document.querySelector('#zeit-dauer').textContent = jahre;
    document.querySelector('#zeit-real').textContent = real;
    document.querySelector('#zeit-nominal').textContent = prozent.format(zins.nominal) + ' %';
  }
  document.querySelector('#zeit-wahl').hidden = false;
  regler.addEventListener('input', aktualisiere);
  aktualisiere();
}

export function starteKonsum() {
  const modus = document.querySelector('#konsum-modus');
  const wahl = document.querySelector('#konsum-wahl');
  const regler = wahl.querySelector('#sparbetrag');
  const bild = document.querySelector('.konsum-bild');
  const ergebnis = document.querySelector('#konsum-fazit');
  const ziel = verdopplung(JAHRE);
  const doppelt = wahl.querySelector('[value="doppelt"]');
  wahl.querySelector('#doppel-zins').textContent = '≈ ' + prozent.format(ziel.nominal) + ' %';

  function aktualisiere() {
    const variante = modus.querySelector('input:checked').value;
    wahl.hidden = variante !== 'frei';
    bild.classList.toggle('mit-sparen', variante === 'mit');
    if (variante === 'mit') {
      regler.valueAsNumber = PIZZA / 2;
      doppelt.checked = true;
      zeichne(bild, konsum(PIZZA / 2, ziel.nominal));
      ergebnis.textContent = `Heute und morgen je 1,5 Pizzen. Dafür müssen deine 5 € jährlich ${prozent.format(ziel.real)} % an Kaufkraft gewinnen.`;
    } else if (variante === 'ohne') {
      const r = konsum(0, 0);
      zeichne(bild, r);
      ergebnis.textContent = fazit(r);
    } else {
      const betrag = regler.valueAsNumber;
      const zins = doppelt.checked ? ziel.nominal : Number(wahl.querySelector('input:checked').value);
      const r = konsum(betrag, zins);
      wahl.querySelector('#sparwert').textContent = euro.format(betrag);
      regler.setAttribute('aria-valuetext', euro.format(betrag));
      regler.style.setProperty('--fuell', `${100 * betrag / regler.max}%`);
      zeichne(bild, r);
      ergebnis.textContent = fazit(r);
    }
  }
  modus.hidden = false;
  modus.addEventListener('input', aktualisiere);
  wahl.addEventListener('input', aktualisiere);
  aktualisiere();
  starteZeitvergleich();
}
