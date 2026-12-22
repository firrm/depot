import { test } from 'node:test';
import assert from 'node:assert/strict';
import { foerdervergleich } from '../js/zulage.js';

test('Bei gleichen Kosten sinkt die erforderliche Rendite', () => {
  const beispiel = foerdervergleich(0.002);
  assert.equal((beispiel.ohne * 100).toFixed(2), '3.13');
  assert.equal((beispiel.mit * 100).toFixed(2), '2.13');
  assert.equal(Math.round(beispiel.zulagePizzen), 2035);
  assert.equal(Math.round(beispiel.kostenPizzen), 351);
  assert.equal(Math.round(beispiel.kostenanteil * 100), 17);
});

test('Höhere Depotkosten mindern den Vorteil auf jeder Reglerstufe', () => {
  let davor = foerdervergleich(0);
  assert.equal(davor.kostenPizzen, 0);
  assert.equal(davor.kostenanteil, 0);
  for (let i = 1; i <= 20; i++) {
    const jetzt = foerdervergleich(i / 2000);
    assert.equal(jetzt.ohne, davor.ohne);
    assert.equal(jetzt.zulagePizzen, davor.zulagePizzen);
    assert.ok(jetzt.mit > davor.mit);
    assert.ok(jetzt.kostenanteil > davor.kostenanteil);
    davor = jetzt;
  }
  assert.equal((davor.mit * 100).toFixed(2), '2.96');
  assert.equal(Math.round(davor.kostenPizzen), 1612);
  assert.equal(Math.round(davor.kostenanteil * 100), 79);
});

test('Das Gebührenbeispiel berücksichtigt befristete Aktionen', () => {
  const mit = foerdervergleich(0.002, { kosten: 0, bis: '2031-12-31' });
  const ohne = foerdervergleich(0.002);
  assert.ok(mit.kostenPizzen < ohne.kostenPizzen);
  assert.ok(mit.mit < ohne.mit);
  assert.equal(mit.ohne, ohne.ohne);
  assert.equal(mit.zulagePizzen, ohne.zulagePizzen);
});
