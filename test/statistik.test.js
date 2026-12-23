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
  const skripte = [];
  const kapitel = new EventTarget();
  const rechnungen = new EventTarget();
  const status = {};
  let seite;
  const document = {
    createElement: () => ({ dataset: {} }),
    head: { append: element => skripte.push(element) },
    referrer: 'https://beispiel.de/kurs?kennung=123',
    querySelectorAll: () => [status],
    querySelector: ziel => ({
      '#kapitel-freigeben': kapitel,
      '#rechnungen-freigeben': rechnungen,
      '#rechner': { hidden: seite?.id !== 'rechner' },
      '.seite:not([hidden])': seite,
    })[ziel],
  };
  window.umami = {
    track: bauen => aufrufe.push(bauen({
      website: 'test', hostname: 'firrm.github.io', title: 'Depot',
      url, referrer: document.referrer, screen: '360x800', language: 'de',
    })),
  };
  runInNewContext(code, { window, document, navigator, location: new URL(url), URL });
  function wechsel(id) {
    seite = id && { id };
    window.dispatchEvent(new Event('hashchange'));
  }
  function rechnung(detail) {
    window.dispatchEvent(new CustomEvent('depot:rechnung', { detail }));
  }
  function setze(feld, aktiv) {
    feld.checked = aktiv;
    feld.dispatchEvent(new Event('change'));
  }
  return { skripte, aufrufe, wechsel, rechnung, setze, kapitel, rechnungen, status, window };
}

test('Lokale Aufrufe, fremde Pfade und Widerspruch laden kein Umami', () => {
  for (const v of [
    vorschau('http://localhost:8000/depot/'), vorschau('https://firrm.github.io/'),
    vorschau(undefined, { doNotTrack: '1' }), vorschau(undefined, { globalPrivacyControl: true }),
  ]) {
    assert.ok(v.kapitel.disabled && v.rechnungen.disabled);
    v.setze(v.kapitel, true);
    assert.equal(v.skripte.length, 0);
  }
});

test('Vor der Freigabe lädt kein Skript', () => {
  const v = vorschau();
  assert.equal(v.kapitel.checked, false);
  assert.equal(v.rechnungen.checked, false);
  v.wechsel('rechner');
  v.rechnung({});
  assert.equal(v.skripte.length, 0);
  assert.deepEqual(v.aufrufe, []);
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

test('Rechenfreigabe erlaubt keine Kapitelstatistik', () => {
  const v = vorschau('https://firrm.github.io/depot/?privat=123');
  const daten = rechenklassen({ ...VORGABEN, jahre: 17 }, VORGABEN, 300);
  v.setze(v.rechnungen, true);
  v.skripte[0].onload();
  v.rechnung(daten);
  v.wechsel('rechner');
  assert.equal(v.aufrufe.length, 0);
  v.rechnung(daten);
  v.rechnung({ ...daten });
  assert.equal(v.aufrufe.length, 1);
  assert.deepEqual({ ...v.aufrufe[0] }, {
    website: 'test', hostname: 'firrm.github.io', title: 'Depot',
    name: 'rechnung', url: '/depot/#rechner', data: daten,
  });
  v.setze(v.rechnungen, false);
  v.rechnung({ ...daten, nettoMonat: '400–499' });
  assert.equal(v.aufrufe.length, 1);
});

test('Kapitelfreigabe zählt erst ab Zustimmung und ohne Rechnungen', () => {
  const v = vorschau('https://firrm.github.io/depot/?privat=123#rechner');
  v.wechsel('zulage');
  v.wechsel('rechner');
  v.setze(v.kapitel, true);
  const [skript] = v.skripte;
  assert.equal(skript.src, 'https://stats.pnp.tf/app.js');
  assert.equal(skript.dataset.autoTrack, 'false');
  skript.onload();
  v.rechnung({});
  v.wechsel('rechner');
  v.wechsel('anbieter');
  v.wechsel();
  v.setze(v.kapitel, false);
  v.wechsel('rechner');
  assert.deepEqual(v.aufrufe.map(a => [a.url, a.referrer]), [
    ['/depot/#rechner', ''],
    ['/depot/#anbieter', '/depot/#rechner'],
    ['/depot/', '/depot/#anbieter'],
  ]);
});

test('Widerruf während des Ladens und erneute Freigabe', () => {
  const v = vorschau();
  v.setze(v.kapitel, true);
  v.setze(v.kapitel, false);
  v.skripte[0].onload();
  assert.equal(v.aufrufe.length, 0);
  v.wechsel('rechner');
  v.setze(v.rechnungen, true);
  v.setze(v.kapitel, true);
  v.setze(v.kapitel, false);
  v.rechnung({});
  assert.equal(v.skripte.length, 1);
  assert.deepEqual(v.aufrufe.map(a => a.name), [undefined, 'rechnung']);
  v.window.dispatchEvent(new Event('pagehide'));
  v.rechnung({ kinder: '1' });
  assert.equal(v.rechnungen.checked, false);
  assert.equal(v.aufrufe.length, 2);
});

test('Bei einem Ladefehler bleiben beide Freigaben aus', () => {
  const v = vorschau();
  v.setze(v.kapitel, true);
  v.skripte[0].onerror();
  assert.ok(v.kapitel.disabled && v.rechnungen.disabled);
  assert.ok(!v.kapitel.checked && !v.rechnungen.checked);
  assert.match(v.status.textContent, /nicht verfügbar/);
  assert.equal(v.aufrufe.length, 0);
});
