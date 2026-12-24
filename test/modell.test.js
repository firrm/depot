import { test } from 'node:test';
import assert from 'node:assert/strict';
import { zufall } from '../js/zufall.js';
import { portfolio, steuerOhne, simuliere, VORGABEN } from '../js/modell.js';

const nah = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol, `${a} != ${b}`);

test('portfolio an den Rändern', () => {
  assert.deepEqual(portfolio(0), { mu: 0.03, sigma: 0.05 });
  const p = portfolio(1);
  nah(p.mu, 0.07); nah(p.sigma, 0.17);
});

test('portfolio mischt mit Korrelation 0,1', () => {
  nah(portfolio(0.5).sigma, Math.sqrt(0.25 * 0.0289 + 0.25 * 0.0025 + 2 * 0.25 * 0.1 * 0.17 * 0.05));
});

test('zufall liefert Standardnormal', () => {
  const r = zufall(42); const n = 10000; let s = 0, q = 0;
  for (let i = 0; i < n; i++) { const z = r.normal(); s += z; q += z * z; }
  const m = s / n, v = q / n - m * m;
  assert.ok(Math.abs(m) < 0.03); assert.ok(v > 0.97 && v < 1.03);
});

test('zufall ist reproduzierbar', () => {
  const a = zufall(7), b = zufall(7);
  for (let i = 0; i < 5; i++) assert.equal(a.normal(), b.normal());
});

test('steuerOhne besteuert nur Gewinne mit Teilfreistellung', () => {
  nah(steuerOhne(15000, 10000, 0.75), 5000 * 0.26375 * 0.7);
  nah(steuerOhne(15000, 10000, 0.25), 5000 * 0.26375 * 0.85);
  nah(steuerOhne(15000, 10000, 0), 5000 * 0.26375);
  assert.equal(steuerOhne(9000, 10000, 1), 0);
});

test('simuliere ist deterministisch', () => {
  assert.deepEqual(simuliere(VORGABEN), simuliere(VORGABEN));
});

test('Quantile sind geordnet und das Band hat jahre+1 Punkte', () => {
  const r = simuliere(VORGABEN);
  assert.ok(r.ende.mit.p10 < r.ende.mit.p50 && r.ende.mit.p50 < r.ende.mit.p90);
  assert.equal(r.band.mit.p50.length, VORGABEN.jahre + 1);
  assert.equal(r.band.ohne.p90.length, VORGABEN.jahre + 1);
});

test('ohne Schwankung rechnet ein Jahr exakt', () => {
  const r = simuliere({ ...VORGABEN, aktienquote: 0, sigmaOverride: 0, inflation: 0,
    kosten: 0, steuerAlter: 0, jahre: 1, pfade: 10 });
  nah(r.ende.mit.p50, 1800 * (1.03 / 1.025) + 540, 1e-6);
});

test('Sparrate unter Mindestbeitrag bekommt keine Zulage', () => {
  assert.equal(simuliere({ ...VORGABEN, sparrateMonat: 5, pfade: 10 }).zulageSumme, 0);
});

test('Zulage erhöht den Median gegenüber ohne', () => {
  const r = simuliere({ ...VORGABEN, steuerAlter: 0 });
  assert.ok(r.ende.mit.p50 > r.ende.ohne.p50);
});

test('geförderter Teil wird voll nachgelagert besteuert', () => {
  const r = simuliere({ ...VORGABEN, steuerAlter: 0.3 });
  nah(r.ende.mit.p50, 0.7 * r.band.mit.p50.at(-1), 1e-6);
});

test('nicht geförderter Teil wird milder besteuert', () => {
  const r = simuliere({ ...VORGABEN, sparrateMonat: 300, steuerAlter: 0.3 });
  assert.ok(r.ende.mit.p50 > 0.7 * r.band.mit.p50.at(-1));
});

test('simuliere nutzt einen Kostenplan je Jahr', () => {
  const basis = { ...VORGABEN, aktienquote: 0, sigmaOverride: 0, inflation: 0, steuerAlter: 0, jahre: 2, pfade: 10 };
  const r = simuliere({ ...basis, kostenJahr: (t) => (t === 1 ? 0 : 0.5) });
  nah(r.ende.mit.p50, ((1800 * (1.03 / 1.025) + 540) + 1800) * (1.03 / 1.025) * 0.5 + 540, 1e-6);
});

test('genau 50 Prozent gelten als Mischfonds', () => {
  for (const [quote, frei] of [[0.249, 0], [0.25, 0.15], [0.5, 0.15], [0.501, 0.3]]) {
    nah(steuerOhne(15000, 10000, quote), 5000 * 0.26375 * (1 - frei));
  }
});

test('Kinderzulagen enden einzeln, Bonus nur im ersten Jahr', () => {
  const e = { jahre: 4, kinder: 2, kinderJahre: [1, 3], unter25: true, pfade: 5 };
  const r = simuliere(e);
  assert.equal(r.zulageSumme, 4 * 540 + 4 * 300 + 200);
  assert.deepEqual(r.jahreswerte.map(j => j.zulage), [1340, 840, 840, 540]);
});

test('Auszug und Summen verwenden dieselbe Kaufkraft', () => {
  const r = simuliere({ pfade: 5 });
  nah(r.jahreswerte[29].beitragReal, 1800 / 1.025 ** 29);
  nah(r.jahreswerte[29].zulageReal, 540 / 1.025 ** 30);
  nah(r.jahreswerte.reduce((s, j) => s + j.beitragReal, 0), r.eingezahltReal);
  nah(r.jahreswerte.reduce((s, j) => s + j.zulageReal, 0), r.zulageReal);
});

test('zehn Förderjahre erhöhen den Median wie berechnet', () => {
  const r = simuliere({ kinder: 1, kinderJahre: [10] });
  assert.equal(r.zulageSumme, 19200);
  nah(r.ende.mit.p50, 71436.70, 0.01);
});

test('statische Beispiele entsprechen der Simulation', async () => {
  const { readFileSync } = await import('node:fs');
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const pizzen = (x) => Math.round(x / 10).toLocaleString('de-DE');
  function zellen(tabelle) {
    return [...tabelle.matchAll(/<tr[^>]*>(.*?)<\/tr>/g)]
      .map(m => [...m[1].matchAll(/<td[^>]*>(.*?)<\/td>/g)].map(z => z[1]))
      .filter(zeile => zeile.length > 1);
  }
  const auszug = html.split('id="auszug">')[1].split('</table>')[0];
  const r = simuliere({ ...VORGABEN, umschichten: true });
  assert.deepEqual(zellen(auszug), [1, 2, 3, 30].map(t => {
    const j = r.jahreswerte[t - 1];
    return [String(2026 + t), pizzen(j.beitragReal), '+' + pizzen(j.zulageReal),
      (t === 30 ? '≈ ' : '') + pizzen(r.band.mit.p50[t])];
  }));
  const risiko = html.split('id="risiko"')[1].split('</table>')[0];
  const summe = VORGABEN.sparrateMonat * 12 * VORGABEN.jahre;
  assert.ok(risiko.includes(summe.toLocaleString('de-DE') + ' €'));
  assert.ok(risiko.includes(pizzen(r.eingezahltReal) + ' Pizzen'));
  assert.deepEqual(zellen(risiko), [0, 0.5, 1].map(aktienquote =>
    Object.values(simuliere({ aktienquote, steuerHeute: 0, steuerAlter: 0 }).ende.ohne).map(wert =>
      pizzen(wert) + (wert < r.eingezahltReal ? '<small>Verlust</small>' : ''))));
});
