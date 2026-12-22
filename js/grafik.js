const NS = 'http://www.w3.org/2000/svg';
const RAND = { l: 72, r: 19, o: 30, u: 34 };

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
  const H = Math.round(Math.min(306, Math.max(200, B * 0.56)));
  svg.setAttribute('viewBox', `0 0 ${B} ${H}`);
  const T = band.mit.p50.length - 1;
  const max = Math.max(...band.mit.p90, ...band.ohne.p90, ...eingezahlt) || 1;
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
  // Anfang und Ende immer beschriften
  const abstand = [1, 2, 5, 10, 15, 20].find(jahre => x(jahre) - x(0) >= 48) ?? T;
  const marken = [];
  for (let t = 0; x(T) - x(t) >= 42; t += abstand) marken.push(t);
  for (const t of [...marken, T]) {
    achse.append(el('text', { x: x(t), y: H - 12, 'text-anchor': 'middle' }, String(startJahr - 1 + t)));
  }
  achse.append(el('text', { x: RAND.l - 8, y: 16, 'text-anchor': 'end' }, 'Euro'));
  svg.append(achse);

  const flaeche = (b) => {
    const hin = b.p90.map((v, t) => `${x(t)},${y(v)}`);
    const her = b.p10.map((v, t) => `${x(t)},${y(v)}`).reverse();
    return `M${hin.join('L')}L${her.join('L')}Z`;
  };
  const linie = (werte) => `M${werte.map((v, t) => `${x(t)},${y(v)}`).join('L')}`;

  svg.append(el('path', { class: 'band-ohne', d: flaeche(band.ohne) }));
  svg.append(el('path', { class: 'band-mit', d: flaeche(band.mit) }));
  if (eingezahlt.length) {
    svg.append(el('path', { class: 'eingezahlt', d: linie(eingezahlt) }));
  }
  svg.append(el('path', { class: 'linie-ohne', d: linie(band.ohne.p50) }));
  svg.append(el('path', { class: 'linie-mit', d: linie(band.mit.p50) }));
}

// Jeder Abschnitt umfasst ein Zehntel
export function zeichneVerteilung(svg, werte) {
  const max = werte.at(-1) || 1;
  svg.setAttribute('viewBox', `0 0 ${werte.length} 100`);
  svg.replaceChildren();
  for (let i = 0; i < 10; i++) {
    const start = Math.floor(i * werte.length / 10);
    const ende = Math.floor((i + 1) * werte.length / 10);
    let d = `M${start} 100`;
    for (let j = start; j < ende; j++) {
      d += `V${(100 - 100 * werte[j] / max).toFixed(3)}h1`;
    }
    svg.append(el('path', { d: d + 'V100Z' }));
  }
  for (let i = 1; i < 10; i++) {
    const x = i * werte.length / 10;
    svg.append(el('line', { x1: x, x2: x, y1: 0, y2: 100, 'vector-effect': 'non-scaling-stroke' }));
  }
}

export function markiereSzenario(tabelle, q) {
  const spalte = ['p10', 'p50', 'p90'].indexOf(q) + 1;
  for (const zeile of tabelle.rows) {
    [...zeile.cells].forEach((zelle, i) => zelle.classList.toggle('auswahl', i === spalte));
  }
}
