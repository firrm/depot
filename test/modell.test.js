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
  nah(r.ende.mit.p50, 1800 * 1.03 + 540, 1e-6);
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
  nah(r.ende.mit.p50, ((1800 * 1.03 + 540) + 1800) * 1.03 * 0.5 + 540, 1e-6);
});
