import { test } from 'node:test';
import assert from 'node:assert/strict';
import { zulage } from '../js/foerderung.js';

const ohne = { kinder: 0, bonus: false };

test('unter Mindestbeitrag keine Zulage', () => {
  const r = zulage({ eigenbeitrag: 119, kinder: 2, bonus: true });
  assert.equal(r.summe, 0);
});

test('Grundzulage folgt der Staffel', () => {
  for (const [e, z] of [[120, 60], [360, 180], [1200, 390], [1800, 540], [3000, 540]])
    assert.equal(zulage({ eigenbeitrag: e, ...ohne }).grund, z);
});

test('Kinderzulage und Bonus addieren sich', () => {
  const r = zulage({ eigenbeitrag: 1800, kinder: 2, bonus: true });
  assert.deepEqual([r.kind, r.bonus, r.summe], [600, 200, 1340]);
});

test('Kinderzulage folgt dem Eigenbeitrag bis 300', () => {
  assert.equal(zulage({ eigenbeitrag: 120, kinder: 1, bonus: false }).kind, 120);
  assert.equal(zulage({ eigenbeitrag: 240, kinder: 2, bonus: false }).kind, 480);
});
