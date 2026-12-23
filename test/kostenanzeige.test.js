import { test } from 'node:test';
import assert from 'node:assert/strict';
import { kostenbetrag, kostenstufen, zulagenanteil } from '../js/kostenanzeige.js';

test('Kleinstbeträge unterscheiden sich von echten Nullkosten', () => {
  assert.equal(kostenbetrag(0), '0,00 €');
  assert.equal(kostenbetrag(0.001), '< 0,01 €');
  assert.equal(kostenbetrag(1.909), '1,91 €');
  assert.equal(kostenbetrag(9.99), '9,99 €');
  assert.equal(kostenbetrag(10), '1 Pizza');
  assert.equal(kostenbetrag(21), '2 Pizzen');
  assert.equal(zulagenanteil(0), '0 %');
  assert.equal(zulagenanteil(0.0064), '< 1 %');
  assert.equal(zulagenanteil(0.01), '1 %');
});

test('Der Aktionszeitraum steht vor dem Folgesatz', () => {
  const aktion = { kosten: 0, bis: '2031-12-31' };
  assert.equal(kostenstufen(0.002, { kosten: 0, bis: '2027-12-31' })[0], '2027 · 0,00 %');
  assert.deepEqual(kostenstufen(0.000625, aktion), ['2027–2031 · 0,00 %', 'Danach · 0,0625 %']);
  assert.match(kostenstufen(0.002, { ...aktion, bis_betrag: 20000 })[0], /20\.000 €/);
});

test('Freiwillige Erstattungen zählen nicht zum Kostenplan', () => {
  const [satz, hinweis] = kostenstufen(0.002, { kosten: 0, freiwillig: true });
  assert.match(satz, /0,20 %/);
  assert.match(hinweis, /Mit freiwilliger Erstattung/);
});
