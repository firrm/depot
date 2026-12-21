import { PIZZA } from './modell.js';

const NS = 'http://www.w3.org/2000/svg';
const RAND = { l: 56, r: 16, o: 30, u: 34 };

function el(name, attrs = {}, text) {
  const e = document.createElementNS(NS, name);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  if (text !== undefined) e.textContent = text;
  return e;
}

// Runde Achsenschritte finden
function schritt(max) {
  const roh = max / 4, p = 10 ** Math.floor(Math.log10(roh));
  return [1, 2, 2.5, 5, 10].map((f) => f * p).find((s) => s >= roh);
}

// Band und Medianlinie zeichnen
export function zeichneBand(svg, band, { startJahr = 2027, eingezahlt = [] } = {}) {
  // Eine Einheit gleich ein Pixel
  const B = Math.max(280, Math.round(svg.clientWidth || 640));
  const H = Math.round(Math.min(360, Math.max(240, B * 0.62)));
  svg.setAttribute('viewBox', `0 0 ${B} ${H}`);
  const T = band.mit.p50.length - 1;
  const inPizzen = (v) => v / PIZZA;
  const max = Math.max(...band.mit.p90, ...band.ohne.p90, ...eingezahlt) / PIZZA || 1;
  const s = schritt(max), oben = Math.ceil(max / s) * s;
  const x = (t) => RAND.l + (t / Math.max(T, 1)) * (B - RAND.l - RAND.r);
  const y = (p) => H - RAND.u - (p / oben) * (H - RAND.o - RAND.u);
  const fmt = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 0 });

  svg.replaceChildren();
  const achse = el('g', { class: 'achse' });
  for (let v = 0; v <= oben + 1e-9; v += s) {
    achse.append(el('line', { x1: RAND.l, x2: B - RAND.r, y1: y(v), y2: y(v) }));
    achse.append(el('text', { x: RAND.l - 8, y: y(v) + 4, 'text-anchor': 'end' }, fmt.format(v)));
  }
  const platz = (B - RAND.l - RAND.r) / 48;
  const jahrSchritt = [1, 2, 5, 10, 20].find((j) => T / j <= platz) ?? 20;
  for (let t = 0; t <= T; t += jahrSchritt) {
    const anker = x(t) > B - RAND.r - 20 ? 'end' : 'middle';
    achse.append(el('text', { x: Math.min(x(t), B - 2), y: H - 12, 'text-anchor': anker }, String(startJahr - 1 + t)));
  }
  achse.append(el('text', { x: RAND.l - 8, y: 16, 'text-anchor': 'end' }, 'Pizzen'));
  svg.append(achse);

  const flaeche = (b) => {
    const hin = b.p90.map((v, t) => `${x(t)},${y(inPizzen(v))}`);
    const her = b.p10.map((v, t) => `${x(t)},${y(inPizzen(v))}`).reverse();
    return `M${hin.join('L')}L${her.join('L')}Z`;
  };
  const linie = (werte) => `M${werte.map((v, t) => `${x(t)},${y(inPizzen(v))}`).join('L')}`;

  svg.append(el('path', { class: 'band-ohne', d: flaeche(band.ohne) }));
  svg.append(el('path', { class: 'band-mit', d: flaeche(band.mit) }));
  if (eingezahlt.length) {
    svg.append(el('path', { class: 'eingezahlt', d: linie(eingezahlt) }));
    const t = Math.round(T * 0.55);
    svg.append(el('text', { class: 'eingezahlt-text', x: x(t), y: y(inPizzen(eingezahlt[t])) + 16 }, 'eingezahlt (real)'));
  }
  svg.append(el('path', { class: 'linie-ohne', d: linie(band.ohne.p50) }));
  svg.append(el('path', { class: 'linie-mit', d: linie(band.mit.p50) }));
}
