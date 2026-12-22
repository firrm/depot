import { test } from 'node:test';
import assert from 'node:assert/strict';
import { konsum, verdopplung } from '../js/konsum.js';

test('ohne Sparen verbraucht man beide Einkommen direkt', () => {
  assert.deepEqual(konsum(0, 4), { heute: 2, sparen: 0, anlage: 0, morgen: 0.5 });
});

test('eine Pizza wandert bei Kaufkrafterhalt in die Rente', () => {
  assert.deepEqual(konsum(10, 2.5), { heute: 1, sparen: 1, anlage: 1, morgen: 1.5 });
});

test('7,50 Euro glätten den Konsum bei gleicher Kaufkraft', () => {
  const { heute, morgen } = konsum(7.5, 2.5);
  assert.equal(heute, 1.25);
  assert.equal(morgen, heute);
});

test('Inflation bestimmt den realen Wert des Verzichts', () => {
  const ohne = konsum(10, 0), mit = konsum(10, 4);
  assert.equal(ohne.anlage.toFixed(2), '0.48');
  assert.equal(mit.anlage.toFixed(2), '1.55');
  assert.ok(ohne.anlage < ohne.sparen && mit.anlage > mit.sparen);
});

test('alle Reglerwerte erfüllen die Budgetgleichungen', () => {
  for (const zins of [0, 2.5, 4, verdopplung(30).nominal]) {
    for (let euro = 0; euro <= 20; euro += 2.5) {
      const r = konsum(euro, zins);
      assert.equal(r.heute + r.sparen, 2);
      assert.ok(Math.abs((r.morgen - 0.5) * 1.025 ** 30 - r.sparen * (1 + zins / 100) ** 30) < 1e-10);
    }
  }
});

test('fünf Euro ermöglichen bei Verdopplung je anderthalb Pizzen', () => {
  const { nominal } = verdopplung(30);
  const r = konsum(5, nominal);
  assert.equal(r.heute, 1.5);
  assert.equal(r.sparen, 0.5);
  assert.ok(Math.abs(r.anlage - 1) < 1e-12);
  assert.ok(Math.abs(r.morgen - r.heute) < 1e-12);
});

test('mehr Zeit senkt beide erforderlichen Jahresrenditen', () => {
  let davor = verdopplung(9);
  for (let jahre = 10; jahre <= 40; jahre++) {
    const zins = verdopplung(jahre);
    assert.ok(zins.real < davor.real && zins.nominal < davor.nominal);
    assert.ok(Math.abs((1 + zins.real / 100) ** jahre - 2) < 1e-12);
    assert.ok(Math.abs((1 + zins.nominal / 100) ** jahre / 1.025 ** jahre - 2) < 1e-12);
    davor = zins;
  }
});

test('Zeitvergleich zeigt reale und nominale Rendite getrennt', () => {
  for (const [jahre, real, nominal] of [[10, '7.18', '9.86'], [20, '3.53', '6.11'],
    [30, '2.34', '4.90'], [40, '1.75', '4.29']]) {
    const zins = verdopplung(jahre);
    assert.equal(zins.real.toFixed(2), real);
    assert.equal(zins.nominal.toFixed(2), nominal);
  }
});
