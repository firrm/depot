import { test } from 'node:test';
import assert from 'node:assert/strict';
import { VORGABEN, simuliere, renteEuroProMonat, rentePizzenProMonat } from '../js/modell.js';
import { foerderungImStartjahr, pizzaVergleich, kinderdauer } from '../js/rechner.js';

test('Monatsraten treffen Mindestbeitrag, Stufenwechsel und Höchstbetrag', () => {
  for (const [sparrateMonat, grund] of [[5, 0], [10, 60], [25, 150], [30, 180],
    [35, 195], [145, 525], [150, 540], [155, 540], [300, 540]]) {
    const e = { ...VORGABEN, sparrateMonat };
    assert.equal(foerderungImStartjahr(e).grund, grund);
    assert.equal(foerderungImStartjahr(e).summe, simuliere({ ...e, pfade: 1 }).jahreswerte[0].zulage);
  }
});

test('Zulage im Startjahr trennt Kinder und einmaligen Bonus', () => {
  const e = { ...VORGABEN, kinder: 2, kinderJahre: [1, 3], unter25: true };
  for (const sparrateMonat of [5, 10, 25, 150, 300]) {
    const beitrag = { ...e, sparrateMonat };
    const f = foerderungImStartjahr(beitrag);
    assert.equal(f.summe, simuliere({ ...beitrag, pfade: 1 }).jahreswerte[0].zulage);
    assert.equal(f.kind, sparrateMonat < 10 ? 0 : Math.min(300, sparrateMonat * 12) * 2);
    assert.equal(f.bonus, sparrateMonat < 10 ? 0 : 200);
  }
});

test('Die Laufzeit begrenzt die angerechneten Kinderjahre', () => {
  assert.equal(kinderdauer(18, 5), 5);
  assert.equal(kinderdauer(3, 10), 3);
});

test('Monatliche Auszahlung verwendet vor der Umrechnung volle Präzision', () => {
  const klein = simuliere({ sparrateMonat: 5, jahre: 5 }).ende.mit.p50;
  assert.equal(renteEuroProMonat(klein).toFixed(2), '1.32');
  assert.equal(renteEuroProMonat(0), 0);
  const mittel = simuliere(VORGABEN).ende.mit.p50;
  assert.equal(renteEuroProMonat(mittel).toFixed(2), '340.21');
  assert.equal(renteEuroProMonat(mittel) / 10, rentePizzenProMonat(mittel));
});

test('Pizza als Übersetzung der Auszahlung', () => {
  assert.equal(pizzaVergleich(1.32), '0,13 Pizzen');
  assert.equal(pizzaVergleich(10), '1 Pizza');
  assert.equal(pizzaVergleich(340.21), '34,02 Pizzen');
});
