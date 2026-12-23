import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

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
    track: bauen => aufrufe.push(bauen({ url, referrer: document.referrer })),
  };
  runInNewContext(code, { window, document, navigator, location: new URL(url), URL });
  function wechsel(id) {
    kapitel = id && { id };
    window.dispatchEvent(new Event('hashchange'));
  }
  return { skript, aufrufe, wechsel };
}

test('Lokale Aufrufe, fremde Pfade und Widerspruch laden kein Umami', () => {
  assert.equal(vorschau('http://localhost:8000/depot/').skript, undefined);
  assert.equal(vorschau('https://firrm.github.io/').skript, undefined);
  assert.equal(vorschau(undefined, { doNotTrack: '1' }).skript, undefined);
  assert.equal(vorschau(undefined, { globalPrivacyControl: true }).skript, undefined);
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
