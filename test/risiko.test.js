import { test } from 'node:test';
import assert from 'node:assert/strict';
import { risikovergleich, kurvenpunkt } from '../js/risiko.js';

test('Die drei Spannweiten verwenden reale Pizzen vor Steuer', () => {
  const { einsatz, reihen } = risikovergleich();
  assert.equal(einsatz, 3862);
  assert.deepEqual(reihen.map(r => [r.p10, r.p50, r.p90]), [
    [3205, 3994, 5052],
    [3624, 5451, 8438],
    [3197, 6784, 15465],
  ]);
});

test('Die Mischung verliert im schlechten Verlauf am wenigsten', () => {
  const { einsatz, reihen } = risikovergleich();
  assert.deepEqual(reihen.map(r => r.p10 - einsatz), [-657, -238, -665]);
  assert.deepEqual(reihen.map(r => r.p50 - einsatz), [132, 1589, 2922]);
});

test('Das Diagramm zeigt Jahreswerte für alle Aktienquoten', () => {
  const anleihen = kurvenpunkt(0);
  const aktien = kurvenpunkt(100);
  assert.ok(kurvenpunkt(5).x < anleihen.x);
  assert.ok(kurvenpunkt(5).y < anleihen.y);
  assert.ok(aktien.x > anleihen.x && aktien.y < anleihen.y);
  for (let quote = 0; quote <= 100; quote++) {
    const { x, y, mu, sigma } = kurvenpunkt(quote);
    assert.ok(x >= 48 && x <= 396 && y >= 32 && y <= 202);
    assert.ok(Math.abs(mu - (0.03 + quote * 0.0004)) < 1e-10);
    assert.ok(sigma > 0 && sigma < 0.2);
  }
});
