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

test('Zulagenwert bei Rentenbeginn enthält Zinseszins', async () => {
  const { zulageWertReal, portfolio } = await import('../js/modell.js');
  const e = { ...VORGABEN };
  const mu = portfolio(e.aktienquote).mu;
  let erwartet = 0;
  for (let t = 1; t <= e.jahre; t++) erwartet += 540 * (1 + mu) ** (e.jahre - t);
  nah(zulageWertReal(e), erwartet / (1 + e.inflation) ** e.jahre, 1e-6);
});

test('ein Prozent Kosten frisst weniger als die ganze Zulage', async () => {
  const { zulageWertReal } = await import('../js/modell.js');
  const { kostenUeberLaufzeit } = await import('../js/anbieter.js');
  const teuer = { kosten_dauerhaft: 0.01, aktion: null };
  assert.ok(kostenUeberLaufzeit(teuer, VORGABEN).euroReal / zulageWertReal(VORGABEN) < 1);
});

test('Hürde wird bei großer Kinderzulage nicht abgeschnitten', () => {
  const e = { ...VORGABEN, kinder: 2, sparrateMonat: 25, jahre: 10 };
  const r = noetigeRendite(e);
  assert.ok(r.mit === null || r.mit < -0.2, `mit=${r.mit}`);
  if (r.mit !== null) {
    const realEnde = deterministisch(e, r.mit, true) / (1 + e.inflation) ** e.jahre;
    let ziel = 0;
    for (let t = 1; t <= e.jahre; t++) ziel += 300 / (1 + e.inflation) ** (t - 1);
    nah(realEnde, ziel, 1e-3);
  }
});

test('Zulage-Rendite wird nicht bei 50 Prozent abgeschnitten', () => {
  assert.ok(zulageAlsRendite({ ...VORGABEN, kinder: 3, sparrateMonat: 10, jahre: 5 }) > 0.5);
});

test('alle Kennzahlen beachten die Förderjahre', async () => {
  const { zulageWertReal } = await import('../js/modell.js');
  const kurz = { kinder: 1, kinderJahre: [1], jahre: 5, kosten: 0, steuerAlter: 0 };
  const lang = { ...kurz, kinderJahre: [5] };
  nah(deterministisch(kurz, 0, true), 5 * 2340 + 300, 1e-6);
  assert.ok(noetigeRendite(kurz).mit > noetigeRendite(lang).mit);
  assert.ok(zulageAlsRendite(kurz) < zulageAlsRendite(lang));
  assert.ok(zulageWertReal(kurz) < zulageWertReal(lang));
});
