import { test } from 'node:test';
import assert from 'node:assert/strict';
import { steuerbeispiel } from '../js/steuern.js';
import { VORGABEN, jahresbudget, simuliere, deterministisch, noetigeRendite,
  zulageWertReal, zulageAlsRendite, steuergrenze } from '../js/modell.js';
import { foerdervergleich } from '../js/zulage.js';

const nah = (a, b) => assert.ok(Math.abs(a - b) < 1e-7, `${a} ≠ ${b}`);

test('Einmalanlage vergleicht dieselbe Pizza am Schnittpunkt', () => {
  const beispiel = steuerbeispiel(0.30, 0.06, 30);
  nah(beispiel.brutto * 0.70, 10);
  nah(beispiel.normal, 2.17281122436);
  nah(beispiel.grenze, 0.44453072709);
  for (const heute of [0, 0.3, 0.45]) {
    for (const rendite of [0, 0.06, 0.10]) {
      for (const jahre of [2, 30, 45]) {
        const { vorsorge, normal, grenze } = steuerbeispiel(heute, rendite, jahre);
        nah(vorsorge * (1 - grenze), normal);
        assert.ok(grenze >= heute && grenze <= 0.6);
        if (!rendite) nah(grenze, heute);
      }
    }
  }
});

test('Nur der Vorteil oberhalb der Zulage mindert den Verzicht', () => {
  const jahr = steuerHeute => jahresbudget({ ...VORGABEN, steuerHeute }, 1);
  nah(jahr(540 / 2340).verzicht, 1800);
  nah(jahr(0.30).verzicht, 1638);
  nah(jahr(0.42).verzicht, 1357.2);
  const mehr = jahresbudget({ ...VORGABEN, sparrateMonat: 300 }, 1);
  nah(mehr.verzicht, 3600 - 162);
  for (const kennzahl of [zulageWertReal, zulageAlsRendite]) {
    nah(kennzahl({ steuerHeute: 0 }), kennzahl({ steuerHeute: 0.42 }));
  }
});

test('Kinderzulage, Erstattung und Anschaffungskosten wechseln jahresgenau', () => {
  const e = { kinder: 1, kinderJahre: [1], jahre: 2, sigmaOverride: 0, pfade: 3 };
  const r = simuliere(e);
  assert.deepEqual(r.jahreswerte.map(j => j.verzicht), [1800, 1638]);
  nah(r.verzichtReal, 1800 + 1638 / 1.025);
  nah(r.verzichtReal, r.eingezahltReal - r.erstattungReal);
  const faktor = 1.06 * 0.998;
  const brutto = (1800 * faktor + 1638) * faktor;
  const netto = brutto - (brutto - 3438) * 0.7 * 0.15;
  nah(r.band.ohne.p50.at(-1), brutto / 1.025 ** 2);
  nah(r.ende.ohne.p50, netto / 1.025 ** 2);
  nah(deterministisch(e, 0.06, false), netto);
});

test('Beide Renditehürden zielen auf denselben realen Verzicht', () => {
  const e = { dynamik: true, kinder: 1, kinderJahre: [5], pfade: 3 };
  const ziel = simuliere(e).verzichtReal;
  const h = noetigeRendite(e);
  nah(deterministisch(e, h.mit, true) / 1.025 ** 30, ziel);
  nah(deterministisch(e, h.ohne, false) / 1.025 ** 30, ziel);
});

test('Kosten verschieben die Steuergrenze im Sparplan', () => {
  for (const [kosten, grenze] of [[0.002, 0.3732072371], [0.01, 0.2694080012]]) {
    nah(foerdervergleich(kosten).grenze, grenze);
    const delta = steuerAlter => {
      const e = { kosten, steuerAlter };
      return deterministisch(e, 0.06, true) - deterministisch(e, 0.06, false);
    };
    const schnitt = steuergrenze({ kosten }, 0.06);
    nah(delta(schnitt), 0);
    assert.ok(delta(schnitt - 0.01) > 0);
    assert.ok(delta(schnitt + 0.01) < 0);
  }
  assert.equal(steuergrenze({ kosten: 0.1 }, 0.06), null);
});
