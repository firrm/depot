import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { pruefe, kostenUeberLaufzeit, stand, freigegeben } from '../js/anbieter.js';
import { VORGABEN } from '../js/modell.js';

const basis = {
  name: 'Test', typ: 'Neobroker', status: 'bestaetigt', kosten_dauerhaft: 0.0015, aktion: null,
  bedingungen: null, anlage: 'ETF', frei_waehlbar: true, quelle: 'https://example.org/', geprueft_am: '2026-12-21',
};

test('echte anbieter.json ist gültig', () => {
  const daten = JSON.parse(readFileSync(new URL('../anbieter.json', import.meta.url)));
  assert.deepEqual(pruefe(daten), []);
});

test('Eintrag ohne Quelle ist ungültig', () => {
  const { quelle, ...ohne } = basis;
  assert.notDeepEqual(pruefe({ schema: 1, anbieter: [ohne] }), []);
});

test('Status außerhalb der Liste ist ungültig', () => {
  assert.notDeepEqual(pruefe({ schema: 1, anbieter: [{ ...basis, status: 'vielleicht' }] }), []);
});

test('ohne Kosten keine Kosten', () => {
  const r = kostenUeberLaufzeit({ ...basis, kosten_dauerhaft: 0 }, VORGABEN);
  assert.equal(r.euroReal, 0);
  assert.equal(r.pizzen, 0);
});

test('Kosten in Pizzen sind Euro durch zehn', () => {
  const r = kostenUeberLaufzeit(basis, VORGABEN);
  assert.ok(r.euroReal > 0);
  assert.ok(Math.abs(r.pizzen - r.euroReal / 10) < 1e-9);
});

test('Aktion bis 2028 senkt die Kosten', () => {
  const mit = kostenUeberLaufzeit({ ...basis, aktion: { kosten: 0, bis: '2028-12-31', bis_betrag: null } }, VORGABEN);
  assert.ok(mit.euroReal < kostenUeberLaufzeit(basis, VORGABEN).euroReal);
});

test('Betragsgrenze verkleinert den Aktionsvorteil', () => {
  const aktion = { kosten: 0, bis: '2040-12-31', bis_betrag: null };
  const offen = kostenUeberLaufzeit({ ...basis, aktion }, VORGABEN);
  const begrenzt = kostenUeberLaufzeit({ ...basis, aktion: { ...aktion, bis_betrag: 20000 } }, VORGABEN);
  assert.ok(begrenzt.euroReal > offen.euroReal);
});

test('Stand ist veraltet nach sieben Monaten', () => {
  const liste = [{ ...basis, geprueft_am: '2026-12-01' }, { ...basis, geprueft_am: '2026-12-20' }];
  assert.equal(stand(liste, new Date('2027-08-02')).veraltet, true);
  const frisch = stand(liste, new Date('2027-06-30'));
  assert.equal(frisch.veraltet, false);
  assert.equal(frisch.datum.toISOString().slice(0, 10), '2026-12-01');
});

test('Freigabe braucht acht Bestätigte in drei Typen', () => {
  const acht = (typen) => Array.from({ length: 8 }, (_, i) => ({ ...basis, typ: typen[i % typen.length] }));
  assert.equal(freigegeben(acht(['Neobroker', 'Direktbank'])), false);
  assert.equal(freigegeben(acht(['Neobroker', 'Direktbank', 'Sparkasse'])), true);
  const unbestaetigt = acht(['Neobroker', 'Direktbank', 'Sparkasse']).map((a, i) => (i ? a : { ...a, status: 'angekuendigt' }));
  assert.equal(freigegeben(unbestaetigt), false);
});

test('freiwillige Erstattung zählt nicht als Dauerkosten', () => {
  const freiwillig = { ...basis, aktion: { kosten: 0, bis: null, bis_betrag: null, freiwillig: true } };
  assert.equal(kostenUeberLaufzeit(freiwillig, VORGABEN).euroReal, kostenUeberLaufzeit(basis, VORGABEN).euroReal);
});

test('Texte aus den Daten werden maskiert', async () => {
  const { maskiere } = await import('../js/anbieter.js');
  assert.equal(maskiere('<b>"x" & y</b>'), '&lt;b&gt;&quot;x&quot; &amp; y&lt;/b&gt;');
});

test('Quelle muss eine gültige https-Adresse sein', () => {
  assert.notDeepEqual(pruefe({ schema: 1, anbieter: [{ ...basis, quelle: 'https://exa mple.org/"x' }] }), []);
});

test('Prüfung erkennt ungültige Daten und Kosten', () => {
  const check = (a) => pruefe({ schema: 1, anbieter: [a] });
  assert.deepEqual(check({ ...basis, geprueft_am: '2028-02-29' }), []);
  for (const fehler of [
    { quelle: null }, { name: ' ' }, { geprueft_am: '2026-02-29' },
    { kosten_dauerhaft: { aktien: 0.01 } }, { kosten_dauerhaft: NaN },
    { aktion: { bis: null, kosten: -0.01 } },
    { aktion: { bis: '2028-13-01', kosten: 0 } },
    { aktion: { bis: null, kosten: 0, bis_betrag: -1 } },
  ]) assert.ok(check({ ...basis, ...fehler }).length, JSON.stringify(fehler));
  assert.ok(check(null).length);
});

test('Fondskosten gewichten Aktien und Anleihen', async () => {
  const { kostenplan } = await import('../js/anbieter.js');
  const daten = JSON.parse(readFileSync(new URL('../anbieter.json', import.meta.url)));
  for (const [name, aktien, anleihen] of [
    ['comdirect', 0.004, 0.0025], ['flatex', 0.0006, 0.0007], ['Consorsbank', 0.0012, 0.001],
  ]) {
    const a = daten.anbieter.find(a => a.name === name);
    for (const quote of [0, 0.25, 0.5, 0.75, 1]) {
      const erwartet = quote * aktien + (1 - quote) * anleihen;
      const plan = kostenplan(a, undefined, quote);
      assert.equal(plan(1, 10000), name === 'comdirect' ? erwartet : 0);
      assert.equal(plan(6, 10000), erwartet);
      const e = { aktienquote: quote };
      assert.deepEqual(kostenUeberLaufzeit(a, e),
        kostenUeberLaufzeit({ ...a, kosten_dauerhaft: erwartet }, e));
    }
  }
});
