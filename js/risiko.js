import { markiereSzenario } from './grafik.js';
import { PIZZA, portfolio, simuliere } from './modell.js';

const zahl = new Intl.NumberFormat('de-DE');
const prozent = new Intl.NumberFormat('de-DE', { style: 'percent', maximumFractionDigits: 2 });
const namen = ['Nur Anleihen', 'Halb und halb', 'Nur Aktien'];
const fazit = {
  p10: 'Alle drei Anlagen verlieren Kaufkraft. Die Mischung verliert am wenigsten.',
  p50: 'Im mittleren Verlauf bringen Aktien die meisten Pizzen. Doch ihre Ergebnisse liegen auch am weitesten auseinander.',
  p90: 'Im guten Verlauf liefern Aktien mehr als das Dreifache deiner eingezahlten Kaufkraft. Wie sieht es im schlechten Verlauf aus?',
};

// Gleiches Beispiel wie in der Tabelle
export function risikovergleich() {
  const pizzen = euro => Math.round(euro / PIZZA);
  const ergebnisse = [0, 0.5, 1].map(aktienquote => simuliere({ aktienquote, steuerHeute: 0, steuerAlter: 0 }));
  const reihen = ergebnisse.map(({ ende }) => {
    const { p10, p50, p90 } = ende.ohne;
    return { p10: pizzen(p10), p50: pizzen(p50), p90: pizzen(p90) };
  });
  return { einsatz: pizzen(ergebnisse[0].eingezahltReal), reihen };
}

function starteSpannweiten() {
  const bild = document.querySelector('#spannweiten');
  const tabelle = document.querySelector('#risiko .ergebnistabelle');
  const plan = bild.querySelector('.risiko-plan');
  const vorlage = bild.querySelector('template');
  const { einsatz, reihen } = risikovergleich();
  const max = Math.ceil(Math.max(...reihen.map(r => r.p90)) / 1000) * 1000;
  const position = n => 100 * n / max + '%';
  plan.style.setProperty('--einsatz', position(einsatz));
  plan.querySelector('.einsatz').textContent = zahl.format(einsatz) + ' eingezahlt';

  const zeilen = reihen.map(({ p10, p50, p90 }, i) => {
    const zeile = vorlage.content.firstElementChild.cloneNode(true);
    zeile.querySelector('.anlage').textContent = namen[i];
    const linie = zeile.querySelector('.bereich');
    linie.style.left = position(p10);
    linie.style.width = position(p90 - p10);
    zeile.querySelector('.median').style.left = position(p50);
    plan.append(zeile);
    return zeile;
  });
  const achse = bild.querySelector('.risiko-achse');
  for (let i = 0; i <= 4; i++) {
    const marke = document.createElement('span');
    marke.textContent = zahl.format(i * max / 4);
    achse.append(marke);
  }

  function zeigeVerlauf() {
    const q = bild.querySelector('input:checked').value;
    markiereSzenario(tabelle, q);
    zeilen.forEach((zeile, i) => {
      const wert = reihen[i][q];
      const delta = wert - einsatz;
      zeile.querySelector('.risiko-pizza').style.left = position(wert);
      zeile.querySelector('b').textContent = zahl.format(wert) + ' Pizzen';
      const text = zeile.querySelector('small');
      text.textContent = delta === 0 ? 'gleich viel' : zahl.format(Math.abs(delta)) + (delta < 0 ? ' weniger' : ' mehr');
      text.classList.toggle('rot', delta < 0);
      text.classList.toggle('plus', delta > 0);
    });
    bild.querySelector('#risiko-fazit').textContent = fazit[q];
  }

  bild.addEventListener('change', zeigeVerlauf);
  zeigeVerlauf();
  bild.hidden = false;
  document.querySelector('#risiko .vergleichstabelle').open = false;
}

// Jahreswerte als Koordinaten im Diagramm
const x = sigma => 48 + 348 * sigma / 0.20;
const y = mu => 202 - 160 * (mu - 0.02) / 0.05;

export function kurvenpunkt(quote) {
  const { mu, sigma } = portfolio(quote / 100);
  return { mu, sigma, x: x(sigma), y: y(mu) };
}

function starteMischung() {
  const bild = document.querySelector('#mischung');
  const regler = bild.querySelector('#mix-quote');
  const punkt = bild.querySelector('#mix-punkt');
  const raster = bild.querySelector('.raster');
  const marken = bild.querySelector('#mix-marken');
  const kurve = Array.from({ length: 101 }, (_, quote) => kurvenpunkt(quote));
  bild.querySelector('#mix-kurve').setAttribute('d', 'M' + kurve.map(p => [p.x, p.y]).join('L'));

  for (let i = 0; i <= 4; i++) {
    const h = y((3 + i) / 100);
    raster.innerHTML += `<path d="M48 ${h}H396"/>
      <text x="39" y="${h + 5}" text-anchor="end">${3 + i} %</text>
      <text x="${x(0.05 * i)}" y="218" text-anchor="middle">${5 * i} %</text>`;
  }
  [0, 50, 100].forEach((quote, i) => {
    const p = kurve[quote];
    const rechts = quote === 100;
    marken.innerHTML += `<circle cx="${p.x}" cy="${p.y}" r="5"/>
      <text x="${p.x + (rechts ? -12 : 14)}" y="${p.y + (rechts ? -9 : 16)}"
        text-anchor="${rechts ? 'end' : 'start'}">${namen[i]}</text>`;
  });

  function zeigeMischung() {
    const p = kurve[regler.valueAsNumber];
    punkt.setAttribute('cx', p.x);
    punkt.setAttribute('cy', p.y);
    regler.style.setProperty('--fuell', regler.value + '%');
    const anteil = regler.value + ' %';
    regler.setAttribute('aria-valuetext', anteil);
    bild.querySelector('#mix-anteil').textContent = anteil;
    bild.querySelector('#mix-werte').textContent = `μ = ${prozent.format(p.mu)} · σ = ${prozent.format(p.sigma)}`;
  }

  regler.addEventListener('input', zeigeMischung);
  zeigeMischung();
  bild.hidden = false;
}

export function starteRisiko() {
  starteSpannweiten();
  starteMischung();
}
