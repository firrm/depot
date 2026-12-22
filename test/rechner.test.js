import { test } from 'node:test';
import assert from 'node:assert/strict';
import { VORGABEN, simuliere, renteEuroProMonat, rentePizzenProMonat } from '../js/modell.js';
import { bonusMoeglich, auszahlungsjahr, monatsband, szenario, konsumphasen, foerderungImStartjahr, pizzaAnzahl, kinderdauer, zulagenwechsel } from '../js/rechner.js';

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

test('Monatszulage wechselt nur innerhalb der Sparzeit', () => {
  const e = { ...VORGABEN, kinder: 4, kinderJahre: [3, 5, 1, 3], jahre: 5 };
  assert.deepEqual(zulagenwechsel(e), [
    { jahr: 2028, monatlich: 120 },
    { jahr: 2030, monatlich: 70 },
  ]);
  assert.deepEqual(zulagenwechsel({ ...e, sparrateMonat: 5 }), []);
  assert.deepEqual(zulagenwechsel({ ...e, kinder: 1, kinderJahre: [1] }),
    [{ jahr: 2028, monatlich: 45 }]);
});

test('Steuern können die Reihenfolge der Sparpläne umkehren', () => {
  const r = simuliere({ steuerAlter: 0.3, kosten: 0.008 });
  assert.ok(r.band.mit.p50.at(-1) > r.band.ohne.p50.at(-1));
  assert.equal(Math.round(szenario(r, 'p50').differenz), -5317);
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
  assert.equal(pizzaAnzahl(0.132), '0,13 Pizzen');
  assert.equal(pizzaAnzahl(1), '1 Pizza');
  assert.equal(pizzaAnzahl(34.021), '34,02 Pizzen');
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

test('Tag und Woche verbinden Kapitel 1 mit dem Depot', () => {
  const beispiel = simuliere(VORGABEN);
  const rente = renteEuroProMonat(beispiel.ende.mit.p50);
  const tag = konsumphasen(150, rente, 1);
  assert.equal(tag.sparen, 5);
  assert.equal(pizzaAnzahl(tag.verzicht), '½ Pizza');
  assert.equal(pizzaAnzahl(tag.heute), '1½ Pizzen');
  assert.equal(pizzaAnzahl(tag.rente), '½ Pizza');
  assert.equal(pizzaAnzahl(tag.depot), '1,13 Pizzen');
  assert.equal(pizzaAnzahl(tag.morgen), '1,63 Pizzen');
  const woche = konsumphasen(150, rente, 7);
  assert.equal(woche.sparen, 35);
  assert.equal(pizzaAnzahl(woche.morgen), '11,44 Pizzen');
  assert.equal(woche.netto.toFixed(2), '79.38');
});

test('Beide Konsumbudgets stimmen auch an den Grenzen', () => {
  for (const tage of [1, 7]) {
    for (const rate of [5, 10, 30, 150, 300]) {
      for (const geld of [0.63, 1.32, 5256.16]) {
        const m = konsumphasen(rate, geld, tage);
        assert.equal(m.heute + m.verzicht, tage * 2);
        assert.equal(m.morgen, m.rente + m.depot);
        assert.equal(m.rente, tage / 2);
        assert.ok(m.heute >= 0);
        assert.ok(Math.abs(m.depot * 10 - geld / 30 * tage) < 1e-8);
      }
    }
  }
  assert.equal(pizzaAnzahl(0.002), '< 0,01 Pizzen');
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

test('Startalter unter 25 und Auszahlung mit 67', () => {
  for (const jahre of [5, 30, 42]) assert.equal(bonusMoeglich(jahre), false);
  for (const jahre of [43, 45]) assert.equal(bonusMoeglich(jahre), true);
});
