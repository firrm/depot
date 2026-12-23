import {
  VORGABEN, PIZZA, KINDERJAHRE_VORGABE, simuliere, noetigeRendite, zulageAlsRendite, renteEuroProMonat,
  zulageWertReal, portfolio, aktienImJahr, jahresBeitraege,
} from './modell.js';
import { satz, kostenbetrag, zulagenanteil, kostenstufen } from './kostenanzeige.js';
import { FOERDERUNG } from './foerderung.js';
import { pruefe, dauerKosten, kostenUeberLaufzeit, kostenplan, stand, freigegeben, bestaetigte, maskiere } from './anbieter.js';
import { zeichneBand, zeichneVerteilung, markiereSzenario } from './grafik.js';
import { starteKonsum } from './konsum.js';
import { starteSteuern } from './steuern.js';
import { starteRisiko } from './risiko.js';
import { bonusMoeglich, START_JAHR, auszahlungsjahr, monatsband, szenario, foerderungImStartjahr, kinderdauer, konsumphasen, zulagenwechsel } from './rechner.js';
import { zeichnePhasen } from './phasen.js';
import { zeigeZulage } from './zulage.js';
import { rechenklassen } from './rechenklassen.js?v=1';

const zahl = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 0 });
const prozent = (x, stellen = 1) => `${(x * 100).toLocaleString('de-DE', { minimumFractionDigits: stellen, maximumFractionDigits: stellen })} %`;
const pizzen = (euro) => zahl.format(euro / PIZZA);
const euro = wert => zahl.format(wert) + ' €';
const geld = new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' });
const monatsbetrag = wert => Number.isInteger(wert) ? euro(wert) : geld.format(wert);
const $ = (sel, wurzel = document) => wurzel.querySelector(sel);
const $$ = (sel, wurzel = document) => [...wurzel.querySelectorAll(sel)];
const form = $('#eingaben');

let anbieterDaten = null;
let gewaehlt = null;
let eigeneKosten = form.elements.kosten.value;
let letzteSimulation = null;

function zeigeKinderjahre() {
  const anzahl = Number(form.elements.kinder.value);
  const gruppe = $('#kindergeld');
  $('#kindergeld-hilfe').hidden = !anzahl;
  const felder = $$('select[name="kinderJahre"]', gruppe);
  felder.forEach((feld, i) => {
    feld.disabled = feld.parentElement.hidden = i >= anzahl;
  });
  for (let i = felder.length; i < anzahl; i++) {
    const zeile = document.createElement('div');
    zeile.className = 'feld zeile restjahre';
    const label = document.createElement('label');
    const auswahl = document.createElement('select');
    auswahl.id = label.htmlFor = `e-kind-${i + 1}`;
    label.textContent = `Kind ${i + 1} · Restjahre`;
    auswahl.name = 'kinderJahre';
    const dauer = document.createElement('small');
    dauer.id = auswahl.id + '-dauer';
    dauer.className = 'feldhilfe';
    auswahl.setAttribute('aria-describedby', 'kindergeld-hilfe ' + dauer.id);
    const sonderfall = document.createElement('optgroup');
    sonderfall.label = 'Sonderfälle über 25 Jahre';
    for (let j = 1; j <= Number(form.elements.jahre.max); j++) {
      if (j === 26) auswahl.append(sonderfall);
      (j > 25 ? sonderfall : auswahl).append(new Option(String(j), String(j), j === KINDERJAHRE_VORGABE));
    }
    auswahl.value = String(KINDERJAHRE_VORGABE);
    zeile.append(label, auswahl, dauer);
    gruppe.append(zeile);
  }
}

// Formular in Eingaben übersetzen
function leseEingaben() {
  const f = new FormData(form);
  const e = {
    ...VORGABEN,
    sparrateMonat: Number(f.get('sparrate')),
    jahre: Number(f.get('jahre')),
    inflation: Number(f.get('inflation')) / 100,
    aktienquote: Number(f.get('aktienquote')),
    steuerAlter: Number(f.get('steuer')) / 100,
    steuerHeute: Number(f.get('heute')) / 100,
    bisAlter: Number(f.get('ende')),
    umschichten: f.has('umschichten'),
    geldmarkt: f.get('ruhig') === 'geldmarkt',
    dynamik: f.has('dynamik'),
    kosten: Number(f.get('kosten')) / 100,
    kinder: Number(f.get('kinder')),
    kinderJahre: f.getAll('kinderJahre').map(Number),
    unter25: f.has('unter25') && bonusMoeglich(Number(f.get('jahre'))),
  };
  if (gewaehlt) {
    e.kosten = dauerKosten(gewaehlt, e.aktienquote);
    e.kostenJahr = kostenplan(gewaehlt, undefined, e.aktienquote);
  }
  return e;
}

function bedingungen(a) {
  return [a.aktion?.nur_standard && 'Aktion nur im Standarddepot.',
    a.aktion?.extern && 'Externe Erstattung bleibt unberücksichtigt.',
    a.wechsel_euro && `Anbieterwechsel in den ersten fünf Jahren ${geld.format(a.wechsel_euro)}.`,
    a.bedingungen].filter(Boolean).join(' ');
}

function anbieterHinweis(a) {
  const link = (url, text) => `<a href="${maskiere(url)}" target="_blank" rel="noopener noreferrer" aria-describedby="extern-hinweis" aria-label="${text} für ${maskiere(a.name)}">${text}</a>`;
  return `<span class="a-hinweis">${maskiere(a.hinweis)} ${maskiere(bedingungen(a))}
    ${link(a.quelle, 'Quelle')} ${a.zweitquelle ? link(a.zweitquelle, 'Weitere Quelle') : ''}</span>`;
}

function kostenname() {
  return gewaehlt ? `Kosten von ${gewaehlt.name} · deine eigene Modellmischung` : '';
}

function zeigeKostenplan(dauer) {
  const aktiv = !!gewaehlt;
  $('#plan-wahl').hidden = aktiv;
  for (const text of $$('.plan-ersatz')) text.hidden = !aktiv;
  for (const plan of $$('.kostenplan')) {
    plan.hidden = !aktiv;
    const label = $('label', plan.parentElement);
    label.textContent = aktiv ? 'Regulärer Satz pro Jahr' : 'Depotkosten pro Jahr';
    plan.replaceChildren();
    if (!aktiv) continue;
    const name = document.createElement('b');
    name.textContent = kostenname();
    plan.append(name);
    const stufen = kostenstufen(dauer, gewaehlt.aktion);
    if (gewaehlt.monat_euro) stufen.push(`Plus ${geld.format(gewaehlt.monat_euro)} monatlich`);
    for (const stufe of [...stufen, gewaehlt.hinweis, bedingungen(gewaehlt)].filter(Boolean)) {
      const zeile = document.createElement('span');
      zeile.textContent = stufe;
      plan.append(zeile);
    }
  }
}

function zeigeRegler() {
  const dauer = gewaehlt && dauerKosten(gewaehlt, Number(form.elements.aktienquote.value));
  if (gewaehlt) form.elements.kosten.value = String(dauer * 100);
  zeigeKostenplan(dauer);
  const e = leseEingaben();
  const quote = e.aktienquote;
  $('#pfad').textContent = e.umschichten
    ? 'Standarddepot · letzte fünf Jahre höchstens 50 % Aktien, letzte zwei höchstens 30 %. Das normale Depot behält seine Quote.'
    : 'Beide Sparpläne behalten die gewählte Aktienquote.';
  $('#dynamik-info').textContent = e.dynamik
    ? `Im letzten Sparjahr ${geld.format(jahresBeitraege(e, e.jahre).beitrag / 12)} monatlich, höchstens 570 €.`
    : 'Die Sparrate bleibt in Euro gleich.';
  $('#risiko-info').textContent = `${prozent(quote, 0)} Aktien · ${prozent(1 - quote, 0)} ${e.geldmarkt ? 'Geldmarkt' : 'Anleihen'}`;
  const text = {
    aktienquote: (v) => prozent(v, 0),
    sparrate: (v) => `${zahl.format(v)} €`,
    jahre: (v) => `in ${v} Jahren · ${auszahlungsjahr(v)}`,
    inflation: (v) => prozent(v / 100),
    heute: (v) => `${v} %`,
    steuer: (v) => `${v} %`,
    kosten: (v) => satz(dauer ?? v / 100),
  };
  for (const [name, format] of Object.entries(text)) {
    const input = form.elements[name];
    const wert = format(Number(input.value));
    const ausgabe = $(`[data-zeige="${name}"]`);
    if (ausgabe.textContent !== wert) ausgabe.textContent = wert;
    if (input.getAttribute('aria-valuetext') !== wert) input.setAttribute('aria-valuetext', wert);
    const anteil = (input.value - input.min) / (input.max - input.min);
    input.style.setProperty('--fuell', `${anteil * 100}%`);
  }
}

function setze(schluessel, text) {
  for (const knoten of $$(`[data-e="${schluessel}"]`)) {
    if (knoten.innerHTML !== text) knoten.innerHTML = text;
  }
}

function verzichtVerlauf(jahreswerte) {
  const reihe = [0];
  for (const jahr of jahreswerte) reihe.push(reihe.at(-1) + jahr.verzichtReal);
  return reihe;
}

function zeigeBand(r) {
  const eingezahlt = verzichtVerlauf(r.jahreswerte);
  zeichneBand($('#grafik'), r.band, { startJahr: START_JAHR, eingezahlt });
}

function zeigeAuszug(e, r) {
  const zeilen = [1, 2, 3].filter((t) => t < e.jahre).concat(e.jahre);
  const tbody = $('#auszug tbody');
  tbody.replaceChildren();
  zeilen.forEach((t, i) => {
    if (i === zeilen.length - 1 && e.jahre > 4) {
      const luecke = document.createElement('tr');
      luecke.className = 'luecke';
      luecke.innerHTML = '<td colspan="4">…</td>';
      tbody.append(luecke);
    }
    const tr = document.createElement('tr');
    if (t === e.jahre) tr.className = 'summe';
    const { beitragReal, zulageReal: z } = r.jahreswerte[t - 1];
    tr.innerHTML = `<td>${START_JAHR - 1 + t}</td><td>${pizzen(beitragReal)}</td>`
      + `<td class="gelb">${z ? `+${pizzen(z)}` : '0'}</td>`
      + `<td>${t === e.jahre ? '≈ ' : ''}${pizzen(r.band.mit.p50[t])}</td>`;
    tbody.append(tr);
  });
  const aq = Math.round(e.aktienquote * 100);
  $('#auszug-titel').textContent = `${zahl.format(e.sparrateMonat)} € monatlich · ${aq} % Aktien · ${gewaehlt ? gewaehlt.name : satz(e.kosten) + ' Kosten'} · mittlerer Verlauf in Pizzen`;
}

function zeigeFoerderung(e) {
  const { monatlich, kind, bonus } = foerderungImStartjahr(e);
  const rate = e.sparrateMonat;
  const { mindest, stufe1, stufe2 } = FOERDERUNG;
  const start = mindest / 12;
  const wechsel = stufe1.bis / 12;
  const grenze = stufe2.bis / 12;
  const hoch = prozent(stufe1.satz, 0);
  const niedrig = prozent(stufe2.satz, 0);
  let text;
  if (rate < start) {
    text = `Für die Zulage fehlen monatlich ${euro(start - rate)}. Im Jahr brauchst du ${euro(mindest)}.`;
  } else if (rate <= wechsel) {
    text = `Du erhältst ${hoch} auf deine ${euro(rate)} im Monat. Für den Teil über ${euro(wechsel)} gibt es ${niedrig}.`;
  } else if (rate <= grenze) {
    text = `${hoch} auf die ersten ${euro(wechsel)} pro Monat. ${niedrig} auf weitere ${euro(rate - wechsel)}.`;
  } else {
    text = `Höchstbetrag erreicht. ${euro(rate - grenze)} pro Monat sparst du ohne zusätzliche Grundzulage.`;
  }
  $('#foerderstufe').textContent = text;
  $('#grundbetrag').textContent = monatsbetrag(monatlich) + ' monatlich';
  for (const marke of $$('.ratenwahl button')) {
    marke.setAttribute('aria-pressed', String(Number(marke.dataset.rate) === rate));
  }
  const extra = $('#zusatzfoerderung');
  extra.hidden = !(kind || bonus);
  const teile = [];
  if (kind) teile.push(`Davon anfangs ${monatsbetrag(kind / 12)} Kinderzulage pro Monat.`);
  for (const stufe of zulagenwechsel(e)) {
    teile.push(`Ab ${stufe.jahr} insgesamt ${monatsbetrag(stufe.monatlich)} monatlich.`);
  }
  if (bonus) teile.push(`Dazu einmalig ${euro(bonus)} zum Berufseinstieg.`);
  extra.textContent = teile.join(' ');
  const kinder = e.kinder === 1 ? '1 Kind' : e.kinder + ' Kinder';
  const konflikt = form.elements.unter25.checked && !e.unter25;
  $('.bonus-korrektur').hidden = $('#laufzeit-bonus').hidden = !konflikt;
  let hinweis = '';
  if (konflikt) {
    hinweis = `Bei Rentenbeginn mit 67 wärst du anfangs ${67 - e.jahre}. Unter 25 brauchst du hier mindestens 43 Sparjahre. Bis dahin rechnen wir ohne Bonus.`;
  } else if (e.unter25) {
    hinweis = bonus ? `${e.jahre} Sparjahre · ${euro(bonus)} einmaliger Bonus`
      : `${e.jahre} Sparjahre · Bonus erst ab ${euro(start)} monatlich`;
  }
  if ($('#bonus-hilfe').textContent !== hinweis) $('#bonus-hilfe').textContent = hinweis;
  const alter = konflikt ? 'Laufzeit prüfen' : e.unter25 ? 'Unter 25' : 'Ohne Berufseinsteigerbonus';
  $('#familie-kurz').textContent = `${kinder} · ${alter}`;
  $('#annahmen-kurz').textContent = `${gewaehlt?.name ?? $('[data-zeige="kosten"]').textContent + ' Kosten'} · ${prozent(e.steuerHeute, 0)} heute · ${prozent(e.steuerAlter, 0)} im Alter · ${prozent(e.inflation)} Inflation`;
  for (const select of $$('select[name="kinderJahre"]:enabled', form)) {
    const n = kinderdauer(Number(select.value), e.jahre);
    select.parentElement.querySelector('small').textContent = `Davon zählen ${n} ${n === 1 ? 'Jahr' : 'Jahre'}.`;
  }
}

function zeigeKonsumvergleich(e, monatsrate, verzicht) {
  const tage = Number(form.elements.pizzatage.value);
  const mengen = konsumphasen(verzicht, monatsrate, tage);
  const zeit = tage === 1 ? 'am Tag' : 'pro Woche';
  zeichnePhasen($('#phasenbild'), mengen, zeit);
  setze('spardauer', e.jahre + ' Jahren');
  setze('verzicht', monatsbetrag(mengen.sparen) + ' ' + zeit);
  setze('ausgabe', monatsbetrag(mengen.netto) + ' ' + zeit);
}

function zeigeAuszahlung(e, r) {
  const netto = r.ende.mit.p50;
  const monatsrate = renteEuroProMonat(netto, e.bisAlter);
  const band = monatsband(r.ende.mit, e.bisAlter);
  setze('ende', String(e.bisAlter));
  setze('dauer', String(e.bisAlter - 67));
  setze('monate', String(12 * (e.bisAlter - 67)));
  setze('erstattung', euro(r.erstattungReal));
  setze('unten', geld.format(band.unten));
  setze('oben', geld.format(band.oben));
  setze('rente', geld.format(monatsrate));
  const verzicht = r.jahreswerte[0].verzicht / 12;
  setze('normalrate', monatsbetrag(verzicht));
  setze('eigenrate', monatsbetrag(e.sparrateMonat));
  zeigeKonsumvergleich(e, monatsrate, verzicht);
  setze('kapital', euro(netto));
  const delta = szenario(r, 'p50').differenz;
  const vergleich = $('#nettovergleich');
  vergleich.innerHTML = Math.abs(delta) < 0.5
    ? 'Gleich viel wie im normalen Depot.'
    : `<b>${euro(Math.abs(delta))} ${delta > 0 ? 'mehr' : 'weniger'}</b> als im normalen Depot.`;
  const start = auszahlungsjahr(e.jahre);
  $('#jahreswechsel').textContent = `Stand Ende ${start - 1} · Auszahlung ab ${start}`;
  const { mu, sigma } = portfolio(e.aktienquote, e);
  $('#marktwerte').textContent = `${prozent(e.aktienquote, 0)} Aktien als Zielquote, im letzten Sparjahr ${prozent(aktienImJahr(e, e.jahre), 0)}. Erwartete Jahresrendite der Zielmischung μ vor Kosten und Steuern ${prozent(mu)}. Jährliche Standardabweichung σ ${prozent(sigma, 2)}.`;
  setze('eingezahlt', euro(r.verzichtReal));
  const status = $('#rechner-status');
  const meldung = [
    kostenname(),
    `${euro(e.sparrateMonat)} Sparrate. Zulage im ersten Jahr umgerechnet ${$('#grundbetrag').textContent}.`,
    $('#zusatzfoerderung').textContent,
    `Im mittleren Verlauf monatlich ${geld.format(monatsrate)} nach Steuer bis ${e.bisAlter}.`,
    `Anfangs ${monatsbetrag(verzicht)} monatlich im normalen Depot.`,
    `Zusätzliche Steuererstattung über die Sparzeit ${euro(r.erstattungReal)}.`,
    `Kapital bei Rentenbeginn ${euro(netto)}. ${vergleich.textContent}`,
  ].join(' ');
  if (status.textContent !== meldung) status.textContent = meldung;
}

function zeigeSzenario(r, ansagen = false) {
  const q = form.elements.szenario.value;
  const { rang, netto, brutto, differenz, monat, hoehe } = szenario(r, q);
  const bild = $('.rangbild');
  bild.style.setProperty('--rang', rang + '%');
  bild.style.setProperty('--hoehe', hoehe * 100 + '%');
  $$('#verteilung path').forEach((teil, i) => teil.classList.toggle('darunter', i < rang / 10));
  $('#darunter').textContent = rang + ' % darunter';
  $('#darueber').textContent = (100 - rang) + ' % darüber';
  setze('szenariowert', euro(netto));
  setze('brutto', euro(brutto));

  const erklaerung = {
    p10: 'Etwa 1 von 10 Ergebnissen liegt noch niedriger.',
    p50: 'Die Hälfte der Ergebnisse liegt darunter, die andere Hälfte darüber.',
    p90: 'Etwa 1 von 10 Ergebnissen liegt noch höher.',
  }[q];
  const beschreibung = { p10: 'schlechten', p50: 'mittleren', p90: 'guten' }[q];
  const satz = `Im ${beschreibung} Verlauf bekommst du <b>${geld.format(monat)} pro Monat bis ${r.bisAlter}</b>.`;
  const bezug = q === 'p50' ? '' : ` Im mittleren Verlauf sind es ${geld.format(renteEuroProMonat(r.ende.mit.p50, r.bisAlter))} pro Monat.`;
  $('#rangtext').innerHTML = erklaerung + ' ' + satz + bezug;
  if (ansagen) $('#rechner-status').textContent = `${euro(netto)} nach Steuer. ${$('#rangtext').textContent}`;

  markiereSzenario($('#szenarien .ergebnistabelle'), q);
  setze('differenz', Math.abs(differenz) < 0.5
    ? `Im ${beschreibung} Verlauf ergeben beide Sparpläne gleich viel.`
    : `Im ${beschreibung} Verlauf bringt das Depot <b>${euro(Math.abs(differenz))} ${differenz > 0 ? 'mehr' : 'weniger'}</b> als das normale Depot.`);
}

const vorgabe = leseEingaben();
let statistikTimer;
const freigabe = $('#rechnungen-freigeben');
freigabe.addEventListener('change', () => clearTimeout(statistikTimer));
window.addEventListener('pagehide', () => clearTimeout(statistikTimer));

function planeAuswertung() {
  clearTimeout(statistikTimer);
  if (!freigabe.checked || freigabe.disabled) return;
  statistikTimer = setTimeout(() => {
    if (!freigabe.checked || freigabe.disabled || $('#rechner').hidden || document.hidden) return;
    const e = leseEingaben();
    const monat = renteEuroProMonat(letzteSimulation.ende.mit.p50, e.bisAlter);
    const detail = rechenklassen(e, vorgabe, monat, gewaehlt?.name);
    window.dispatchEvent(new CustomEvent('depot:rechnung', { detail }));
  }, 5000);
}

function rechne() {
  const e = leseEingaben();
  zeigeZulage(e, gewaehlt);
  const r = simuliere(e);
  for (const art of ['mit', 'ohne']) {
    for (const q of ['p10', 'p50', 'p90']) {
      const wert = r.ende[art][q];
      const zelle = $(`[data-e="${art}.${q}"]`);
      zelle.textContent = euro(wert);
      if (wert < r.verzichtReal) {
        const hinweis = document.createElement('small');
        hinweis.textContent = 'Verlust';
        zelle.append(hinweis);
      }
      zelle.classList.toggle('rot', wert < r.verzichtReal);
    }
  }
  letzteSimulation = r;
  zeigeAuszahlung(e, r);
  zeichneVerteilung($('#verteilung'), r.sortiertMit);
  zeigeSzenario(r);

  const huerde = noetigeRendite(e);
  setze('zulage', r.zulageSumme > 0
    ? `${euro(r.zulageReal)}<small>nominal ${euro(r.zulageSumme)}</small>`
    : '0 €');
  const vergleich = `normales Depot ${prozent(huerde.ohne)}, Inflation ${prozent(e.inflation)}`;
  setze('huerde', huerde.mit === null || huerde.mit < -1e-10
    ? `unter 0 %<small>Die Förderung erhält deine Kaufkraft. ${vergleich}</small>`
    : `${prozent(Math.max(0, huerde.mit))}<small>${vergleich}</small>`);
  const aufschlag = r.zulageSumme > 0 ? zulageAlsRendite(e) : 0;
  setze('zulagerendite', `+${(aufschlag * 100).toLocaleString('de-DE', { maximumFractionDigits: 1, minimumFractionDigits: 1 })} <span class="wort">Prozentpunkte</span><small>Bei 5 % Referenzrendite, vor Kosten und Steuer</small>`);
  zeigeAuszug(e, r);

  zeigeBand(r);
  $('#grafik-text').textContent = `Mittlerer Verlauf vor Steuer Ende ${START_JAHR - 1 + e.jahre}. Vorsorgedepot ${euro(r.band.mit.p50.at(-1))}, `
    + `Normales Depot ${euro(r.band.ohne.p50.at(-1))}. Konsumverzicht in heutiger Kaufkraft ${euro(r.verzichtReal)}.`;
  const gleichlauf = $('#gleichlauf');
  gleichlauf.hidden = !r.band.mit.p50.every((v, i) => Math.abs(v - r.band.ohne.p50[i]) < 0.005);
  if (!gleichlauf.hidden) $('#grafik-text').textContent += ' ' + gleichlauf.textContent;
  $('#kostenquelle').hidden = !gewaehlt;
  $('#kostenname').textContent = kostenname();
  $('#zum-angebot').hash = gewaehlt ? 'aktive-kosten' : 'anbieter';

  zeigeVergleich(e);
}

// Kosten über die Laufzeit vergleichen
function zeigeVergleich(e) {
  const ziel = $('#vergleich');
  if (!anbieterDaten) return;
  const liste = anbieterDaten.anbieter;
  const basis = { ...e, kostenJahr: undefined };
  const zulagePizzen = zulageWertReal(basis) / PIZZA;
  const mitZulage = zulagePizzen > 0;
  const spalten = mitZulage ? 4 : 3;
  const familie = e.kinder === 1 ? '1 Kind' : e.kinder + ' Kinder';
  const rest = e.kinder ? ' (' + e.kinderJahre.map(j => kinderdauer(j, e.jahre)).join(' / ') + ' J.)' : '';
  const bonus = foerderungImStartjahr(e).bonus ? 'mit Bonus' : 'ohne Bonus';
  const markt = portfolio(e.aktienquote, e);
  $('#vergleichswerte').innerHTML = `
    <p><b>Sparplan</b> ${euro(e.sparrateMonat)} monatlich · ${e.jahre} Jahre · ${e.dynamik ? 'mit Inflationsausgleich' : 'feste Rate'}</p>
    <p><b>Familie</b> ${familie}${rest} · ${bonus}</p>
    <p><b>Markt</b> ${prozent(e.aktienquote, 0)} Aktien · ${e.geldmarkt ? 'Geldmarkt' : 'Anleihen'} · ${e.umschichten ? 'mit' : 'ohne'} Umschichtung · ${prozent(e.inflation)} Inflation · ${prozent(markt.mu)} erwartete Bruttorendite der Zielmischung</p>`;
  $('.vergleichsbasis').hidden = false;
  $('#ohne-zulage').hidden = mitZulage;
  ziel.replaceChildren();

  const best = bestaetigte(liste)
    .map((a) => ({ a, k: kostenUeberLaufzeit(a, basis) }))
    .sort((x, y) => x.k.pizzen - y.k.pizzen);
  const offen = liste.filter((a) => a.status !== 'bestaetigt');
  const zeigeBest = freigegeben(liste);

  if (zeigeBest) {
    const legende = document.createElement('p');
    legende.className = 'zulage-legende';
    const marke = mitZulage
      ? `Die gelbe Marke zeigt den Wert deiner Zulagen bei Rentenbeginn (<b>${zahl.format(zulagePizzen)} Pizzen</b>). ` : '';
    const einheit = best.some(({ k }) => k.euroReal < PIZZA)
      ? 'Beträge unter einer Pizza zeigen wir in Euro. ' : '';
    legende.innerHTML = `<b>1 Pizza = ${euro(PIZZA)}</b> in heutiger Kaufkraft. <b>Der grüne Balken</b> zeigt Gebühren und entgangene Erträge vor Steuer. `
      + einheit + marke + 'Übernimm nur die Kosten. Deine Modellmischung bleibt gleich und kann vom Produkt abweichen.';
    ziel.append(legende);
  } else {
    const p = document.createElement('p');
    p.className = 'hinweis';
    p.textContent = 'Der volle Vergleich folgt im Januar 2027, sobald genug Anbieter ihre Kosten selbst veröffentlicht haben. Bis dahin hilft dir die Liste unter „Worauf achten?“.';
    ziel.append(p);
  }

  const tabelle = document.createElement('table');
  tabelle.className = 'buchung anbieterpreise';
  tabelle.classList.toggle('ohne-zulage', !mitZulage);
  tabelle.innerHTML = '<caption class="unsichtbar">Anbieter nach Kosten über deine Laufzeit</caption>'
    + '<thead><tr><th scope="col">Anbieter</th><th scope="col">Kosten pro Jahr</th>'
    + '<th scope="col">Kostet dich</th>'
    + (mitZulage ? '<th scope="col">Von der Zulage</th>' : '') + '</tr></thead>';

  if (zeigeBest) {
    const skala = Math.max(zulagePizzen, ...best.map((b) => b.k.pizzen)) * 1.08 || 1;
    const tbody = document.createElement('tbody');
    for (const { a, k } of best) {
      const tr = document.createElement('tr');
      const aktiv = gewaehlt?.name === a.name;
      if (aktiv) tr.className = 'gewaehlt';
      const abwahl = aktiv ? `<span class="abwahl">Auswahl aufheben · zurück zu ${satz(Number(eigeneKosten) / 100)}</span>` : '<span class="abwahl">Kosten übernehmen</span>';
      const marke = mitZulage ? `<span class="a-zulage" style="left:${(zulagePizzen / skala) * 100}%"></span>` : '';
      const anteil = mitZulage ? zulagenanteil(k.pizzen / zulagePizzen) : '';
      const stufen = kostenstufen(dauerKosten(a, e.aktienquote), a.aktion);
      const betrag = k.euroReal >= PIZZA ? `<small>${euro(k.euroReal)}</small>` : '';
      tr.innerHTML = `<th scope="row"><button type="button" class="anbieter-wahl" data-name="${maskiere(a.name)}" aria-pressed="${aktiv}">${maskiere(a.name)}${abwahl}</button>`
        + `<span class="a-typ">${maskiere(a.typ)} · Zertifikat ${maskiere(a.zertifikat)}</span>${anbieterHinweis(a)}</th>`
        + `<td class="a-kosten"><small>${maskiere(a.kostenart)}</small>${maskiere(stufen[0])}${a.monat_euro ? `<small>+ ${geld.format(a.monat_euro)} monatlich</small>` : ''}${stufen[1] ? `<small>${maskiere(stufen[1])}</small>` : ''}</td>`
        + `<td class="a-wert">${maskiere(kostenbetrag(k.euroReal))}${betrag}<span class="a-skala" aria-hidden="true"><span class="a-balken" style="width:${(k.pizzen / skala) * 100}%"></span>${marke}</span></td>`
        + (mitZulage ? `<td class="a-anteil">${maskiere(anteil)}</td>` : "");
      if (aktiv) tr.querySelector('button').id = 'aktive-kosten';
      tr.querySelector('button').addEventListener('click', () => waehle(a));
      tbody.append(tr);
    }
    tabelle.append(tbody);
  }

  if (offen.length) {
    const tbody = document.createElement('tbody');
    tbody.className = 'angekuendigt';
    tbody.innerHTML = `<tr class="zwischenkopf"><th scope="rowgroup" colspan="${spalten}">Weitere Angebote ohne Rechnung <small>Regulärer Preis oder Zertifikatszuordnung noch offen.</small></th></tr>`;
    for (const a of offen) {
      const tr = document.createElement('tr');
      tr.innerHTML = `<th scope="row"><span class="a-name">${maskiere(a.name)}</span><span class="a-typ">${maskiere(a.typ)} · ${maskiere(a.kostenart)}${a.zertifikat ? ' · Zertifikat ' + maskiere(a.zertifikat) : ''}</span></th>`
        + `<td colspan="${spalten - 1}">${anbieterHinweis(a)}</td>`;
      tbody.append(tr);
    }
    tabelle.append(tbody);
  }
  ziel.append(tabelle);

  if (!zeigeBest) return;
  const methodik = document.createElement('p');
  methodik.className = 'quelle';
  methodik.innerHTML = '<b>So rechnen wir.</b> Wir starten im Januar 2027 und gewichten die Fondskosten jedes Jahr nach deiner Modellmischung. '
    + 'Die TER erfasst laufende Fondskosten. Ein Entgelt kann einzelne Leistungen betreffen. Nur Effektivkosten bilden die Kosten der Ansparphase nach einheitlicher Methode ab. '
    + '„Kostet dich“ umfasst laufende Gebühren und entgangene Erträge. '
    + 'Wir rechnen mit erwarteter Rendite in heutiger Kaufkraft vor Steuer. '
    + 'Aktionen setzen erfüllte Bedingungen voraus. Wir verrechnen Erstattungen im Depot im selben Jahr und feste Monatsgebühren gesammelt am Jahresende. Freiwillige und externe Erstattungen bleiben außen vor. Zusätzliche Transaktionskosten, Wechselgebühren und Kosten der Auszahlung rechnen wir nicht gesondert ein.';
  ziel.append(methodik);
}

$('#abwahl').addEventListener('click', () => waehle(gewaehlt, true));

function waehle(a, imRechner = false) {
  verwerfeSicherung();
  gewaehlt = gewaehlt?.name === a.name ? null : a;
  planeAuswertung();
  if (!gewaehlt) form.elements.kosten.value = eigeneKosten;
  zeigeRegler();
  zeigeFoerderung(leseEingaben());
  rechne();
  if (!gewaehlt) {
    if (imRechner) $('#rechner-t').focus();
    else $(`.anbieter-wahl[data-name="${CSS.escape(a.name)}"]`)?.focus();
    return;
  }
  history.replaceState({ anbieter: a.name, position: window.scrollY }, '');
  location.hash = 'rechner';
}

async function ladeAnbieter() {
  const standText = $('#stand');
  const ziel = $('#vergleich');
  const erneut = $('#erneut');
  if (erneut) {
    erneut.disabled = true;
    erneut.textContent = 'Lade Anbieterdaten …';
  }
  try {
    const antwort = await fetch('anbieter.json', { cache: 'no-cache' });
    if (!antwort.ok) throw new Error(String(antwort.status));
    const daten = await antwort.json();
    const fehler = pruefe(daten);
    if (fehler.length) throw new Error(fehler[0]);
    anbieterDaten = daten;
    $('.quellenliste').innerHTML = daten.anbieter.map(a =>
      `<li><a href="${maskiere(a.quelle)}" target="_blank" rel="noopener noreferrer" aria-describedby="extern-hinweis">${maskiere(a.name)}</a></li>`).join('');
    $('#anbieterquellen').hidden = false;
    const s = stand(daten.anbieter);
    standText.textContent = `Stand der Anbieterdaten: ${s.datum.toLocaleDateString('de-DE')}.`;
    if (s.veraltet) {
      standText.classList.add('veraltet');
      standText.textContent += ' Prüffrist abgelaufen. Bitte kontrolliere die aktuellen Anbieterpreise.';
    }
    rechne();
    if (location.hash === '#quellen') {
      $('#quellen').focus({ preventScroll: true });
      $('#quellen').scrollIntoView();
    } else if (erneut && !$('#anbieter').hidden) {
      standText.tabIndex = -1;
      standText.focus();
    }
  } catch {
    standText.textContent = '';
    ziel.innerHTML = '<div class="hinweis">Anbieterdaten fehlen. Deine Eingaben bleiben erhalten.'
      + '<button id="erneut" class="knopf" type="button">Anbieterdaten erneut laden</button></div>';
    $('#erneut').addEventListener('click', ladeAnbieter);
    if (erneut || location.hash === '#quellen') $('#erneut').focus();
  }
}

function starteNavigation() {
  const links = $$('.kapitel a');
  const seiten = $$('.seite');
  const bereiche = $$('.bereiche a');
  const titel = document.title;

  const wahl = $('.kapitelwahl');
  wahl.hidden = false;
  function zeigeKapitel(offen) {
    wahl.setAttribute('aria-expanded', String(offen));
    $('#kapitelaktion').textContent = offen ? 'Schließen' : 'Alle Kapitel';
  }
  wahl.addEventListener('click', () => zeigeKapitel(wahl.getAttribute('aria-expanded') !== 'true'));
  $('.kapitel').addEventListener('keydown', event => {
    if (event.key === 'Escape' && wahl.getAttribute('aria-expanded') === 'true') {
      zeigeKapitel(false);
      wahl.focus();
    }
  });
  for (const link of links) {
    link.addEventListener('click', () => {
      if (link.hash === location.hash) zeigeSeite();
    });
  }

  function setzeZiel(link, ziel) {
    link.href = ziel?.hash ?? '#start';
    $('span', link).textContent = ziel ? $('span', ziel).textContent : 'Zur Startseite';
  }

  function zeigeSeite() {
    if (['#was', '#was-t'].includes(location.hash)) {
      history.replaceState(history.state, '', '#zulage');
    }
    const ziel = document.getElementById(location.hash.slice(1))
      ?? (location.hash === '#aktive-kosten' ? $('#anbieter') : null);
    const fach = ziel?.closest('details');
    if (fach) fach.open = true;
    const seite = ziel?.closest('.seite');
    if (seite?.id !== 'rechner') clearTimeout(statistikTimer);
    const index = seiten.indexOf(seite);
    if (seite?.id === 'risiko' && $('#spannweiten').hidden) starteRisiko();
    if (ziel?.id === 'risiko-details') {
      const regler = $('#mix-quote');
      regler.value = form.elements.aktienquote.valueAsNumber * 100;
      regler.dispatchEvent(new Event('input'));
    }
    $('#start').hidden = !!seite;
    $('.weg').hidden = $('.weiter').hidden = !seite;
    for (const kapitel of seiten) kapitel.hidden = kapitel !== seite;

    for (const link of [...links, ...bereiche]) link.removeAttribute('aria-current');
    if (seite) {
      links[index].setAttribute('aria-current', 'step');
      $('#standort').textContent = `${index + 1} von ${seiten.length} · ${$('span', links[index]).textContent}`;
      zeigeKapitel(false);
      const bereich = bereiche.findLast(link =>
        seiten.findIndex(kapitel => '#' + kapitel.id === link.hash) <= index);
      bereich.setAttribute('aria-current', 'location');
      setzeZiel($('#zurueck'), links[index - 1]);
      setzeZiel($('#vor'), links[index + 1]);
    }

    const kopf = seite ? $('h2', seite) : $('#frage');
    document.title = seite ? kopf.textContent + ' · Vorsorgedepot' : titel;
    const rueckkehr = seite?.id === 'anbieter' && history.state?.anbieter;
    if (rueckkehr) {
      const knopf = $(`.anbieter-wahl[data-name="${CSS.escape(rueckkehr)}"]`);
      if (knopf) {
        window.scrollTo(0, history.state.position);
        knopf.focus({ preventScroll: true });
        knopf.scrollIntoView({ block: 'nearest' });
        return;
      }
    }
    let fokus = ziel && ziel !== seite && seite ? ziel : kopf;
    if (ziel?.id === 'quellen' && !anbieterDaten) fokus = $('#erneut') ?? $('#stand');
    if (location.hash || document.activeElement !== document.body) {
      if (fokus.tabIndex < 0) fokus.tabIndex = -1;
      fokus.focus({ preventScroll: true });
    }
    if (fokus !== kopf) fokus.scrollIntoView();
    else window.scrollTo(0, 0);
  }

  $('.sprung').addEventListener('click', (event) => {
    event.preventDefault();
    const titel = $('.seite:not([hidden]) h2') ?? $('#frage');
    titel.tabIndex = -1;
    titel.focus();
  });
  window.addEventListener('hashchange', zeigeSeite);
  zeigeSeite();
}

let warte;
form.addEventListener('input', (ereignis) => {
  verwerfeSicherung();
  if (ereignis.target.name === 'pizzatage') {
    const e = leseEingaben();
    zeigeKonsumvergleich(e, renteEuroProMonat(letzteSimulation.ende.mit.p50, e.bisAlter), letzteSimulation.jahreswerte[0].verzicht / 12);
    $('#rechner-status').textContent = $('#phasenbeschreibung').textContent;
    return;
  }
  if (ereignis.target.name === 'szenario') {
    zeigeSzenario(letzteSimulation, true);
    return;
  }
  if (ereignis.target.name === 'kinder') zeigeKinderjahre();
  planeAuswertung();
  if (ereignis.target.name === 'kosten') {
    gewaehlt = null;
    eigeneKosten = form.elements.kosten.value;
    zeigeZulage(leseEingaben(), null);
  }
  zeigeRegler();
  zeigeFoerderung(leseEingaben());
  clearTimeout(warte);
  warte = setTimeout(rechne, 150);
});
form.addEventListener('submit', (e) => e.preventDefault());

// Markierungen am Griffmittelpunkt ausrichten
for (const marke of $$('.ratenwahl button')) {
  const { min, max } = form.elements.sparrate;
  const anteil = (marke.dataset.rate - min) / (max - min);
  marke.style.setProperty('--position', anteil * 100 + '%');
  marke.addEventListener('click', () => {
    form.elements.sparrate.value = marke.dataset.rate;
    form.elements.sparrate.dispatchEvent(new Event('input', { bubbles: true }));
  });
}
const reset = $('#beispiel-reset');
let sicherung;

function verwerfeSicherung() {
  if (!sicherung) return;
  sicherung = null;
  reset.textContent = 'Zurücksetzen';
}

reset.addEventListener('click', () => {
  clearTimeout(statistikTimer);
  clearTimeout(warte);
  if (sicherung) {
    ({ gewaehlt, eigeneKosten } = sicherung);
    for (const { feld, art, wert } of sicherung.felder) feld[art] = wert;
    verwerfeSicherung();
  } else {
    const felder = $$('input, select, details', form).map(feld => {
      const art = feld.matches('details') ? 'open' : feld.matches('[type=checkbox], [type=radio]') ? 'checked' : 'value';
      return { feld, art, wert: feld[art] };
    });
    sicherung = { gewaehlt, eigeneKosten, felder };
    reset.textContent = 'Rückgängig';
    gewaehlt = null;
    form.reset();
    eigeneKosten = form.elements.kosten.value;
    for (const fach of $$('details', form)) fach.open = fach.id === 'annahmen';
  }
  zeigeKinderjahre();
  zeigeRegler();
  zeigeFoerderung(leseEingaben());
  rechne();
});
reset.hidden = false;

// Kurzfassung bei herausgescrollter Monatszahlung
new IntersectionObserver(([eintrag]) => {
  $('.netto-kurz').hidden = eintrag.boundingClientRect.bottom > 0 || !eintrag.boundingClientRect.height;
}).observe($('.auszahlung'));

// Grafik bei Breitenwechsel neu zeichnen
new ResizeObserver(() => { if (letzteSimulation) zeigeBand(letzteSimulation); }).observe($('#grafik'));

zeigeKinderjahre();
zeigeRegler();
zeigeFoerderung(leseEingaben());
$('#gebuehren').addEventListener('input', event => {
  form.elements.kosten.value = event.target.value;
  form.elements.kosten.dispatchEvent(new Event('input', { bubbles: true }));
});
$('#bonus-laufzeit').addEventListener('click', () => {
  form.elements.jahre.value = '43';
  form.elements.jahre.dispatchEvent(new Event('input', { bubbles: true }));
  form.elements.unter25.focus();
});
$('#zum-minimum').addEventListener('click', () => {
  $('.ratenwahl [data-rate="10"]').click();
  location.hash = 'rechner';
});
rechne();
starteNavigation();
ladeAnbieter();
starteKonsum();
starteSteuern();
