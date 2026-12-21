import { test } from 'node:test';
import assert from 'node:assert/strict';
import { VORGABEN, deterministisch, noetigeRendite, zulageAlsRendite, rentePizzenProMonat }
  from '../js/modell.js';

const nah = (a, b, tol) => assert.ok(Math.abs(a - b) <= tol, `${a} != ${b}`);

test('Zulage entspricht 1,4 Prozentpunkten über 30 Jahre', () => {
  nah(zulageAlsRendite({ ...VORGABEN, jahre: 30 }), 0.01365, 0.0005);
});

test('Zulage entspricht 4,4 Prozentpunkten über 10 Jahre', () => {
  nah(zulageAlsRendite({ ...VORGABEN, jahre: 10 }), 0.0444, 0.0005);
});

test('ohne Zulage braucht mindestens die Inflation', () => {
  const r = noetigeRendite({ ...VORGABEN, kosten: 0, steuerAlter: 0 });
  assert.ok(r.ohne >= 0.025 - 1e-6);
});

test('Zulage senkt die nötige Rendite', () => {
  const r = noetigeRendite(VORGABEN);
  assert.ok(r.mit < r.ohne);
});

test('Kosten heben die Hürde', () => {
  assert.ok(noetigeRendite({ ...VORGABEN, kosten: 0.01 }).mit > noetigeRendite(VORGABEN).mit);
});

test('deterministisch ohne Rendite und Abzüge ergibt Beiträge plus Zulagen', () => {
  const e = { ...VORGABEN, jahre: 2, kosten: 0, steuerAlter: 0 };
  nah(deterministisch(e, 0, true), 2 * 1800 + 2 * 540, 1e-6);
});

test('deterministisch nutzt einen Kostenplan je Jahr', () => {
  const e = { ...VORGABEN, jahre: 2, steuerAlter: 0, kostenJahr: (t) => (t === 1 ? 0 : 0.5) };
  nah(deterministisch(e, 0, true), ((1800 + 0) * 1 + 540 + 1800) * 0.5 + 540, 1e-6);
});

test('Rente in Pizzen', () => {
  assert.equal(rentePizzenProMonat(0), 0);
  nah(rentePizzenProMonat(21600, 85, 67, 0), 21600 / (18 * 12) / 10, 1e-9);
});

test('eingezahltReal bewertet Beiträge zum Jahresanfang', async () => {
  const { simuliere } = await import('../js/modell.js');
  const r = simuliere({ ...VORGABEN, jahre: 2, pfade: 10 });
  nah(r.eingezahltReal, 1800 + 1800 / 1.025, 1e-9);
});
