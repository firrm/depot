import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { rechenklassen } from '../js/rechenklassen.js';
import { VORGABEN } from '../js/modell.js';

const code = readFileSync(new URL('../js/statistik.js', import.meta.url), 'utf8');

const basis = 'https://firrm.github.io/depot/';
const ziel = 'https://matomo.firrm.posch.org/matomo.php';
const daten = rechenklassen({ ...VORGABEN, jahre: 17 }, VORGABEN, 300);

function vorschau({ url = basis, navigator = {}, matomoId = '42', fehler = false } = {}) {
  const window = new EventTarget();
  const aufrufe = [];
  const kapitel = new EventTarget();
  const rechnungen = new EventTarget();
  kapitel.disabled = rechnungen.disabled = true;
  const status = {};
  const bereich = { hidden: true };
  let seite;
  const document = {
    title: 'Depot',
    referrer: 'https://beispiel.de/kurs?kennung=123',
    querySelectorAll: ziel => ziel === '[data-statistik]' ? [bereich] : [status],
    querySelector: ziel => ({
      'script[data-matomo-id]': { dataset: { matomoId } },
      '#kapitel-freigeben': kapitel,
      '#rechnungen-freigeben': rechnungen,
      '#rechner': { hidden: seite?.id !== 'rechner' },
      '.seite:not([hidden])': seite,
    })[ziel],
  };
  async function fetch(url, optionen) {
    aufrufe.push({ url, optionen, werte: Object.fromEntries(optionen.body) });
    if (fehler) throw new Error('Offline');
    return { ok: true };
  }
  runInNewContext(code, { window, document, navigator, location: new URL(url),
    URL, URLSearchParams, fetch, AbortController });
  function wechsel(id) {
    seite = id && { id };
    window.dispatchEvent(new Event('hashchange'));
  }
  function rechnung(detail = daten) {
    window.dispatchEvent(new CustomEvent('depot:rechnung', { detail }));
  }
  function setze(feld, aktiv) {
    feld.checked = aktiv;
    feld.dispatchEvent(new Event('change'));
  }
  return { aufrufe, wechsel, rechnung, setze, kapitel, rechnungen, status, bereich, window };
}

test('Nur konfigurierte Website-IDs auf der Depotseite zulassen', () => {
  for (const fall of [
    { url: 'http://localhost:8000/depot/' }, { url: 'https://firrm.github.io/' },
    { navigator: { doNotTrack: '1' } }, { navigator: { globalPrivacyControl: true } },
    { matomoId: '' }, { matomoId: '0' }, { matomoId: '1&rec=1' },
  ]) {
    const v = vorschau(fall);
    assert.ok(v.kapitel.disabled && v.rechnungen.disabled && v.bereich.hidden);
    v.setze(v.kapitel, true);
    v.setze(v.rechnungen, true);
    v.wechsel('rechner');
    v.rechnung();
    assert.equal(v.aufrufe.length, 0);
  }
});

test('Keine Anfrage vor der Freigabe', () => {
  const v = vorschau();
  assert.equal(v.bereich.hidden, false);
  assert.equal(v.kapitel.checked, false);
  assert.equal(v.rechnungen.checked, false);
  v.wechsel('rechner');
  v.rechnung();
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

test('Eine gruppierte Rechnung sendet nur ein Matomo-Ereignis', () => {
  const v = vorschau({ url: basis + '?privat=123#rechner' });
  v.setze(v.rechnungen, true);
  v.rechnung();
  v.wechsel('rechner');
  assert.equal(v.aufrufe.length, 0);
  v.rechnung({ ...daten, kinderJahre: [12, 14] });
  v.rechnung();
  assert.equal(v.aufrufe.length, 1);
  const { url, optionen, werte } = v.aufrufe[0];
  assert.equal(url, ziel);
  assert.equal(optionen.credentials, 'omit');
  assert.equal(optionen.referrerPolicy, 'no-referrer');
  assert.equal(optionen.redirect, 'error');
  assert.equal(optionen.method, 'POST');
  assert.equal(optionen.mode, 'cors');
  assert.deepEqual(werte, {
    idsite: '42', rec: '1', apiv: '1', send_image: '0', ca: '1',
    url: basis + '#rechner', e_c: 'Vorsorgedepot', e_a: 'Rechnung',
    e_n: 'v1|150–199|15–19|75|2.5|20|0|30–39|10–19|Eigene Kosten|300–399|jahre',
  });
  v.setze(v.rechnungen, false);
  assert.equal(optionen.signal.aborted, true);
  v.rechnung({ ...daten, nettoMonat: '400–499' });
  assert.equal(v.aufrufe.length, 1);
});

test('Nur freigegebene Kapitel zählen, ohne Parameter und fremde Verweise', () => {
  const v = vorschau({ url: basis + '?privat=123#rechner' });
  v.wechsel('zulage');
  v.wechsel('rechner');
  v.setze(v.kapitel, true);
  v.rechnung();
  v.wechsel('rechner');
  v.wechsel('anbieter');
  v.wechsel();
  v.setze(v.kapitel, false);
  v.wechsel('rechner');
  assert.deepEqual(v.aufrufe.map(({ werte: w }) => [w.url, w.urlref, w.action_name]), [
    [basis + '#rechner', undefined, 'Depot'],
    [basis + '#anbieter', basis + '#rechner', 'Depot'],
    [basis, basis + '#anbieter', 'Depot'],
  ]);
});

test('Getrennter Widerruf, erneute Freigabe und Seitenende', () => {
  const v = vorschau();
  v.wechsel('rechner');
  v.setze(v.rechnungen, true);
  v.setze(v.kapitel, true);
  v.setze(v.kapitel, false);
  v.rechnung();
  assert.deepEqual(v.aufrufe.map(a => a.werte.e_a), [undefined, 'Rechnung']);
  assert.ok(!v.aufrufe[1].optionen.signal.aborted);
  v.setze(v.kapitel, true);
  assert.equal(v.aufrufe[2].werte.urlref, undefined);
  v.window.dispatchEvent(new Event('pagehide'));
  v.rechnung({ ...daten, kinder: '1' });
  assert.ok(v.aufrufe.every(a => a.optionen.signal.aborted));
  assert.equal(v.rechnungen.checked, false);
  assert.equal(v.aufrufe.length, 3);
});

test('Netzwerkfehler schalten beide Freigaben aus', async () => {
  const v = vorschau({ fehler: true });
  v.setze(v.kapitel, true);
  await new Promise(resolve => setImmediate(resolve));
  assert.ok(v.kapitel.disabled && v.rechnungen.disabled);
  assert.ok(!v.kapitel.checked && !v.rechnungen.checked);
  assert.match(v.status.textContent, /nicht erreichbar/);
});
