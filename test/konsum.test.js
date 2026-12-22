import { test } from 'node:test';
import assert from 'node:assert/strict';
import { konsum } from '../js/konsum.js';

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
  for (const zins of [0, 2.5, 4]) {
    for (let euro = 0; euro <= 20; euro += 2.5) {
      const r = konsum(euro, zins);
      assert.equal(r.heute + r.sparen, 2);
      assert.ok(Math.abs((r.morgen - 0.5) * 1.025 ** 30 - r.sparen * (1 + zins / 100) ** 30) < 1e-10);
    }
  }
});
