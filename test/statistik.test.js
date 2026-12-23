import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { rechenklassen } from '../js/rechenklassen.js';
import { VORGABEN } from '../js/modell.js';

const code = readFileSync(new URL('../js/statistik.js', import.meta.url), 'utf8');

function vorschau(url = 'https://firrm.github.io/depot/', navigator = {}) {
  const window = new EventTarget();
  const aufrufe = [];
  let skript, kapitel;
  const document = {
    createElement: () => ({ dataset: {} }),
    head: { append: element => { skript = element; } },
    referrer: 'https://beispiel.de/kurs?kennung=123',
    querySelector: () => kapitel,
  };
  window.umami = {
    track: bauen => aufrufe.push(bauen({
      website: 'test', hostname: 'firrm.github.io', title: 'Depot',
      url, referrer: document.referrer, screen: '360x800', language: 'de',
    })),
  };
  runInNewContext(code, { window, document, navigator, location: new URL(url), URL });
  function wechsel(id) {
    kapitel = id && { id };
    window.dispatchEvent(new Event('hashchange'));
  }
  function rechnung(detail) {
    window.dispatchEvent(new CustomEvent('depot:rechnung', { detail }));
  }
  return { skript, aufrufe, wechsel, rechnung };
}

test('Lokale Aufrufe, fremde Pfade und Widerspruch laden kein Umami', () => {
  assert.equal(vorschau('http://localhost:8000/depot/').skript, undefined);
  assert.equal(vorschau('https://firrm.github.io/').skript, undefined);
  assert.equal(vorschau(undefined, { doNotTrack: '1' }).skript, undefined);
  assert.equal(vorschau(undefined, { globalPrivacyControl: true }).skript, undefined);
});

test('Nur ausgewählte Werte verlassen den Rechner, Beträge bleiben gruppiert', () => {
  const e = { ...VORGABEN, kinder: 3, kinderJahre: [12, 14, 17], unter25: true,
    sparrateMonat: 185, jahre: 43, steuerHeute: 29 / 100, steuerAlter: .42,
    kosten: .0029, inflation: .035 };
  assert.deepEqual(rechenklassen(e, VORGABEN, 399.97, 'Beispiel'), {
    sparrate: '150–199', laufzeit: '40+', aktienProzent: 75, inflationProzent: 3.5,
    kostenBasispunkte: 29, kinder: '2+', steuerHeute: '20–29', steuerAlter: '40+',
    anbieter: 'Beispiel', nettoMonat: '300–399',
    abweichend: 'sparrateMonat,jahre,inflation,kosten,kinder,steuerHeute,steuerAlter,anbieter',
  });
  const standard = rechenklassen(VORGABEN, VORGABEN, 1000);
  assert.equal(standard.nettoMonat, '1000+');
  assert.equal(standard.abweichend, 'keine');
  assert.equal(standard.steuerHeute, '30–39');
});

test('Rechnungen zählen einmal pro Änderung und nur im Rechner', () => {
  const { skript, aufrufe, wechsel, rechnung } = vorschau('https://firrm.github.io/depot/?privat=123');
  const daten = rechenklassen({ ...VORGABEN, jahre: 17 }, VORGABEN, 300);
  skript.onload();
  rechnung(daten);
  wechsel('rechner');
  assert.equal(aufrufe.length, 2);
  rechnung(daten);
  rechnung({ ...daten });
  assert.equal(aufrufe.length, 3);
  assert.deepEqual({ ...aufrufe.at(-1) }, {
    website: 'test', hostname: 'firrm.github.io', title: 'Depot',
    name: 'rechnung', url: '/depot/#rechner', data: daten,
  });
  rechnung({ ...daten, nettoMonat: '400–499' });
  assert.equal(aufrufe.length, 4);
});

test('Nur Kapitelwechsel zählen, ohne Parameter und fremde Verweispfade', () => {
  const { skript, aufrufe, wechsel } = vorschau('https://firrm.github.io/depot/?privat=123#rechner');
  assert.equal(skript.src, 'https://stats.pnp.tf/app.js');
  assert.equal(skript.dataset.autoTrack, 'false');
  wechsel('rechner');
  skript.onload();
  wechsel('rechner');
  wechsel('anbieter');
  wechsel();
  assert.deepEqual(aufrufe.map(a => [a.url, a.referrer]), [
    ['/depot/#rechner', 'https://beispiel.de'],
    ['/depot/#anbieter', '/depot/#rechner'],
    ['/depot/', '/depot/#anbieter'],
  ]);
});
