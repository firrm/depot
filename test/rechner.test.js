import { test } from 'node:test';
import assert from 'node:assert/strict';
import { VORGABEN, simuliere, renteEuroProMonat, rentePizzenProMonat } from '../js/modell.js';
import { auszahlungsjahr, monatsband, szenario, pizzamengen, foerderungImStartjahr, pizzaVergleich, kinderdauer } from '../js/rechner.js';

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

test('Monatliche Zulage enthält nur laufende Beträge', () => {
  for (const [sparrateMonat, monat] of [[5, 0], [10, 5], [15, 7.5], [30, 15], [35, 16.25],
    [145, 43.75], [150, 45], [155, 45], [300, 45]]) {
    const e = { ...VORGABEN, sparrateMonat };
    assert.equal(foerderungImStartjahr(e).monatlich, monat);
    const familie = foerderungImStartjahr({ ...e, kinder: 2, unter25: true });
    assert.equal(familie.monatlich, monat + (monat ? Math.min(sparrateMonat, 25) * 2 : 0));
    assert.equal(familie.monatlich * 12 + familie.bonus, familie.summe);
  }
});

test('Auszahlungen beginnen nach dem letzten vollen Sparjahr', () => {
  assert.equal(auszahlungsjahr(5), 2032);
  assert.equal(auszahlungsjahr(30), 2057);
  assert.equal(auszahlungsjahr(45), 2072);
});

test('Die Auszahlungsspanne folgt den Depotwerten nach Steuer', () => {
  for (const aktienquote of [0, 0.25, 0.5, 0.75, 1]) {
    const { ende } = simuliere({ aktienquote });
    const { unten, oben } = monatsband(ende.mit);
    assert.equal(unten, renteEuroProMonat(ende.mit.p10));
    assert.equal(oben, renteEuroProMonat(ende.mit.p90));
    assert.ok(unten < renteEuroProMonat(ende.mit.p50));
    assert.ok(oben > renteEuroProMonat(ende.mit.p50));
  }
});

test('Pizza zeigt Eigenbeitrag und Nettoauszahlung pro Monat', () => {
  const beispiel = simuliere(VORGABEN);
  const rente = renteEuroProMonat(beispiel.ende.mit.p50);
  const { heute, morgen, faktor } = pizzamengen(VORGABEN.sparrateMonat, rente);
  assert.equal(heute, 15);
  assert.equal(morgen.toFixed(2), '34.02');
  assert.equal(faktor, 1);
  assert.deepEqual(pizzamengen(5, 1.32), { heute: 0.5, morgen: 0.132, faktor: 1 });
});

test('Beide Phasen behalten bei großen Beträgen denselben Maßstab', () => {
  for (const auszahlung of [400, 401, 801, 2001, 5256.16, 10000]) {
    const { heute, morgen, faktor } = pizzamengen(300, auszahlung);
    assert.ok(heute <= 40 && morgen <= 40);
    assert.ok(Math.abs(heute * faktor - 30) < 1e-8);
    assert.ok(Math.abs(morgen * faktor - auszahlung / 10) < 1e-8);
  }
});

test('Die Rangfolge umfasst alle simulierten Nettoergebnisse', () => {
  const r = simuliere(VORGABEN);
  assert.equal(r.sortiertMit.length, 2000);
  assert.ok(r.sortiertMit.every((v, i, a) => !i || a[i - 1] <= v));
  for (const [q, index] of [['p10', 199], ['p50', 999], ['p90', 1799]]) {
    const s = szenario(r, q);
    assert.equal(s.netto, r.sortiertMit[index]);
    assert.equal(s.rang, (index + 1) / 20);
    assert.equal(s.hoehe, s.netto / r.sortiertMit.at(-1));
  }
});

test('Szenariowechsel vergleicht dieselben Quantile beider Sparpläne', () => {
  for (const eingabe of [VORGABEN, { jahre: 5, sparrateMonat: 5 },
    { sparrateMonat: 300, steuerAlter: 0.42, aktienquote: 1, jahre: 45 }]) {
    const r = simuliere(eingabe);
    for (const q of ['p10', 'p50', 'p90']) {
      const s = szenario(r, q);
      assert.equal(s.brutto, r.band.mit[q].at(-1));
      assert.equal(s.netto, r.ende.mit[q]);
      assert.equal(s.monat, renteEuroProMonat(r.ende.mit[q]));
      assert.equal(s.differenz, r.ende.mit[q] - r.ende.ohne[q]);
    }
  }
});
