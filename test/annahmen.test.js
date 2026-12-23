import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  aktienImJahr, erstattung, simuliere, steuerOhne, jahresBeitraege,
  noetigeRendite, portfolio, renteEuroProMonat, VORGABEN,
} from '../js/modell.js';
import { monatsband, szenario } from '../js/rechner.js';

const nah = (a, b) => assert.ok(Math.abs(a - b) < 1e-7, `${a} ≠ ${b}`);

test('Sonderausgabenabzug verrechnet Zulagen und begrenzt Eigenbeiträge', () => {
  for (const [satz, wert] of [[0.23, 0], [0.30, 162], [0.42, 442.8]]) {
    nah(erstattung(1800, 540, satz), wert);
    nah(erstattung(3600, 540, satz), wert);
  }
  nah(erstattung(60, 0, 0.42), 0);
  const a = simuliere({ kinder: 1, kinderJahre: [1], steuerHeute: 0.30, pfade: 3 });
  nah(a.jahreswerte[0].steuerplus, 0);
  nah(a.jahreswerte[1].steuerplus, 162);
  const b = simuliere({ kinder: 1, kinderJahre: [1], steuerHeute: 0.42, pfade: 3 });
  assert.ok(b.erstattungReal > a.erstattungReal);
  assert.deepEqual(a.ende.mit, b.ende.mit);
  assert.ok(a.ende.ohne.p50 > b.ende.ohne.p50);
});

test('Freier Sparplan nutzt den günstigeren Satz', () => {
  nah(steuerOhne(15000, 10000, 0.75, 0.15), 525);
  nah(steuerOhne(15000, 10000, 0.75, 0.42), 5000 * 0.7 * 0.26375);
  assert.equal(Math.round(simuliere({}).ende.ohne.p50), 52504);
  assert.equal((noetigeRendite({}).ohne * 100).toFixed(2), '2.93');
});

test('Reale Erträge bleiben bei gleicher realer Sparrate konstant', () => {
  const lauf = inflation => simuliere({ inflation, jahre: 10, dynamik: true,
    sparrateMonat: 150, steuerHeute: 0, steuerAlter: 0, pfade: 50 });
  const niedrig = lauf(0), hoch = lauf(0.06);
  nah(hoch.eingezahltReal, niedrig.eingezahltReal);
  for (const q of ['p10', 'p50', 'p90']) {
    nah(hoch.ende.ohne[q], niedrig.ende.ohne[q]);
    assert.ok(hoch.ende.mit[q] < niedrig.ende.mit[q]);
  }
  assert.ok(hoch.zulageReal < niedrig.zulageReal);
  const e = { ...VORGABEN, dynamik: true, inflation: 0.06 };
  assert.equal(jahresBeitraege(e, 45).beitrag, 6840);
  assert.equal(Math.round(simuliere({ inflation: 0.025 }).ende.mit.p50), 67253);
});

test('Umschichtung begrenzt nur das Depot in den letzten fünf Jahren', () => {
  const e = { ...VORGABEN, umschichten: true };
  assert.deepEqual([25, 26, 28, 29, 30].map(t => aktienImJahr(e, t)), [0.75, 0.5, 0.5, 0.3, 0.3]);
  assert.equal(aktienImJahr({ ...e, aktienquote: 0.25 }, 30), 0.25);
  const mit = simuliere(e), ohne = simuliere({ ...e, umschichten: false });
  assert.equal(Math.round(mit.ende.mit.p50), 64768);
  assert.deepEqual(mit.ende.ohne, ohne.ende.ohne);
});

test('Geldmarkt und längerer Auszahlplan ändern die Modellwerte', () => {
  assert.deepEqual(portfolio(0, { geldmarkt: true }), { mu: 0.02, sigma: 0.01 });
  const r = simuliere({ geldmarkt: true, bisAlter: 95 });
  assert.equal(Math.round(r.ende.mit.p50), 64499);
  const monat = renteEuroProMonat(r.ende.mit.p50, 95);
  assert.equal(szenario(r, 'p50').monat, monat);
  assert.ok(monat < renteEuroProMonat(r.ende.mit.p50));
  assert.equal(monatsband(r.ende.mit, 95).unten, szenario(r, 'p10').monat);
});
