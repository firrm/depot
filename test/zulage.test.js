import { test } from 'node:test';
import assert from 'node:assert/strict';
import { foerdervergleich } from '../js/zulage.js';
import { dauerKosten, kostenUeberLaufzeit } from '../js/anbieter.js';
import { PIZZA, zulageWertReal } from '../js/modell.js';

test('Beispiel und Vergleich nutzen dieselbe Aktienquote', () => {
  const anbieter = {
    kosten_dauerhaft: { aktien: 0.0006, anleihen: 0.0007 },
    aktion: { bis: '2031-12-31', kosten: 0 },
  };
  for (const aktienquote of [0, 0.25, 0.5, 0.75, 1]) {
    const satz = dauerKosten(anbieter, aktienquote);
    const b = foerdervergleich(satz, anbieter.aktion, aktienquote);
    assert.equal(b.kostenPizzen, kostenUeberLaufzeit(anbieter, { aktienquote }).pizzen);
    assert.equal(b.zulagePizzen, zulageWertReal({ aktienquote }) / PIZZA);
  }
});

test('Bei gleichen Kosten sinkt die erforderliche Rendite', () => {
  const beispiel = foerdervergleich(0.002);
  assert.equal((beispiel.ohne * 100).toFixed(2), '2.93');
  assert.equal((beispiel.mit * 100).toFixed(2), '1.55');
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
  assert.equal((davor.mit * 100).toFixed(2), '2.37');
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
