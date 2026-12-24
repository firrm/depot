import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');

test('Kapitel und Navigation folgen derselben Reihenfolge', () => {
  const seiten = [...html.matchAll(/<section class="seite\b[^"]*" id="([^"]+)"/g)].map(m => m[1]);
  assert.deepEqual(seiten, ['verschieben', 'inflation', 'risiko', 'steuern', 'zulage', 'rechner', 'anbieter', 'achten']);
  const nav = html.match(/<nav class="kapitel"[^>]*>([\s\S]*?)<\/nav>/)[1];
  const links = [...nav.matchAll(/href="#([^"]+)"><b>(\d+)<\/b>/g)];
  assert.deepEqual(links.map(m => m[1]), seiten);
  assert.deepEqual(links.map(m => Number(m[2])), seiten.map((_, i) => i + 1));
});

test('Direktlinks haben eindeutige Ziele', () => {
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
  const ziele = new Set(ids);
  assert.equal(ziele.size, ids.length);
  for (const [, ziel] of html.matchAll(/href="#([^"]+)"/g)) {
    assert.ok(ziele.has(ziel), ziel);
  }
  const depot = html.match(/<section [^>]*id="zulage"[^>]*>([\s\S]*?)<\/section>/)[1];
  for (const id of ['was', 'gebuehren', 'auszug']) assert.ok(depot.includes(`id="${id}"`), id);
});

test('Risiko und Rechner zeigen dieselben Szenarien und Gesichter', () => {
  const erwartet = ['Schlecht', 'Mittel', 'Gut'];
  for (const id of ['risiko', 'szenarien']) {
    const teil = html.split(`id="${id}"`)[1].split('</table>')[0];
    const symbole = [...teil.matchAll(/<use href="#(schlecht|mittel|gut)"\s*\/><\/svg>(\w+)/g)];
    assert.deepEqual(symbole.map(m => m[2]), [...erwartet, ...erwartet]);
    for (const [, symbol, text] of symbole) assert.equal(symbol, text.toLowerCase());
  }
});

test('Nur externe Links öffnen ein neues Fenster', () => {
  const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
  for (const [, tag, ziel] of (html + app).matchAll(/(<a\b[^>]*\bhref="([^"]+)"[^>]*>)/g)) {
    if (/^https?:\/\//.test(ziel) || ziel.startsWith('${maskiere(')) {
      assert.match(tag, /target="_blank"/, ziel);
      assert.match(tag, /rel="[^"]*\bnoopener\b[^"]*"/, ziel);
      assert.match(tag, /aria-describedby="extern-hinweis"/, ziel);
    } else {
      assert.doesNotMatch(tag, /target="_blank"/, ziel);
    }
  }
  assert.match(html, /id="extern-hinweis"/);
});

test('Der Footer nennt die aktuelle Website-Version', () => {
  const { version } = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
  const footer = html.match(/<footer\b[^>]*>([\s\S]*?)<\/footer>/)[1];
  assert.match(version, /^\d+\.\d+\.\d+$/);
  assert.equal(footer.match(/id="version">([^<]+)</)[1], version);
});
