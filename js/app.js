import {
  VORGABEN, PIZZA, KINDERJAHRE_VORGABE, simuliere, noetigeRendite, zulageAlsRendite, renteEuroProMonat,
  zulageWertReal,
} from './modell.js';
import { FOERDERUNG } from './foerderung.js';
import { pruefe, dauerKosten, kostenUeberLaufzeit, kostenplan, stand, freigegeben, bestaetigte, maskiere } from './anbieter.js';
import { zeichneBand, zeichneVerteilung } from './grafik.js';
import { starteKonsum } from './konsum.js';
import { starteRisiko } from './risiko.js';
import { START_JAHR, auszahlungsjahr, monatsband, szenario, foerderungImStartjahr, kinderdauer, pizzaVergleich, pizzamengen } from './rechner.js';
import { starteZulage } from './zulage.js';

const zahl = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 0 });
const prozent = (x, stellen = 1) => `${(x * 100).toLocaleString('de-DE', { minimumFractionDigits: stellen, maximumFractionDigits: stellen })} %`;
const pizzen = (euro) => zahl.format(euro / PIZZA);
const euro = wert => zahl.format(wert) + ' €';
const geld = new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' });
const monatsbetrag = wert => Number.isInteger(wert) ? euro(wert) : geld.format(wert);
const kostenFormat = new Intl.NumberFormat('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 4 });
const satz = (x) => `${kostenFormat.format(x * 100)} %`;

const $ = (sel, wurzel = document) => wurzel.querySelector(sel);
const $$ = (sel, wurzel = document) => [...wurzel.querySelectorAll(sel)];
const form = $('#eingaben');

let anbieterDaten = null;
let gewaehlt = null;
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
    for (let j = 1; j <= Number(form.elements.jahre.max); j++) {
      auswahl.add(new Option(String(j), String(j), j === KINDERJAHRE_VORGABE));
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
    kosten: Number(f.get('kosten')) / 100,
    kinder: Number(f.get('kinder')),
    kinderJahre: f.getAll('kinderJahre').map(Number),
    unter25: f.get('unter25') === 'on',
  };
  if (gewaehlt) e.kostenJahr = kostenplan(gewaehlt, undefined, e.aktienquote);
  return e;
}

function zeigeRegler() {
  const dauer = gewaehlt && dauerKosten(gewaehlt, Number(form.elements.aktienquote.value));
  if (gewaehlt) form.elements.kosten.value = String(dauer * 100);
  const quote = form.elements.aktienquote.valueAsNumber;
  $('#risiko-info').textContent = `${prozent(quote, 0)} Aktien · ${prozent(1 - quote, 0)} Anleihen`;
  const text = {
    aktienquote: (v) => prozent(v, 0),
    sparrate: (v) => `${zahl.format(v)} €`,
    jahre: (v) => `in ${v} Jahren · ${auszahlungsjahr(v)}`,
    inflation: (v) => prozent(v / 100),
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

function eingezahltVerlauf(jahreswerte) {
  const reihe = [0];
  for (const jahr of jahreswerte) reihe.push(reihe.at(-1) + jahr.beitragReal);
  return reihe;
}

function zeigeBand(r) {
  const eingezahlt = eingezahltVerlauf(r.jahreswerte);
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
  $('#auszug-titel').textContent = `Auszug: ${zahl.format(e.sparrateMonat)} € im Monat, ${aq} % Aktien, mittlerer Verlauf, in Pizzen`;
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
  $('#grundbetrag').textContent = monatsbetrag(monatlich);
  for (const marke of $$('.ratenwahl button')) {
    marke.setAttribute('aria-pressed', String(Number(marke.dataset.rate) === rate));
  }
  const extra = $('#zusatzfoerderung');
  extra.hidden = !(kind || bonus);
  const teile = [];
  if (kind) teile.push(`Davon anfangs ${monatsbetrag(kind / 12)} Kinderzulage pro Monat.`);
  if (bonus) teile.push(`Dazu einmalig ${euro(bonus)} zum Berufseinstieg.`);
  extra.textContent = teile.join(' ');
  const kinder = e.kinder === 1 ? '1 Kind' : e.kinder + ' Kinder';
  $('#familie-kurz').textContent = `${kinder} · ${e.unter25 ? 'Unter 25' : 'Ab 25 Jahren'}`;
  $('#annahmen-kurz').textContent = `${$('[data-zeige="kosten"]').textContent} Kosten · ${prozent(e.steuerAlter, 0)} Steuer · ${prozent(e.inflation)} Inflation`;
  for (const select of $$('select[name="kinderJahre"]:enabled', form)) {
    const n = kinderdauer(Number(select.value), e.jahre);
    select.parentElement.querySelector('small').textContent = `Davon zählen ${n} ${n === 1 ? 'Jahr' : 'Jahre'}.`;
  }
}

function zeichnePizzen(feld, menge) {
  const ns = 'http://www.w3.org/2000/svg';
  feld.replaceChildren();
  // Größere Mengen in Achtelstücken zeigen
  if (menge >= 1) menge = Math.round(menge * 8) / 8;
  for (let i = 0; i < menge; i++) {
    const bild = document.createElementNS(ns, 'svg');
    bild.setAttribute('viewBox', '0 0 108 108');
    const pizza = document.createElementNS(ns, 'use');
    pizza.setAttribute('href', '#pizza');
    bild.append(pizza);
    if (menge - i < 1) bild.style.setProperty('--anteil', (menge - i) * 100 + '%');
    feld.append(bild);
  }
}

function zeigeKonsumvergleich(e, monatsrate) {
  const { heute, morgen, faktor } = pizzamengen(e.sparrateMonat, monatsrate);
  const groesste = Math.max(heute, morgen);
  const spalten = Math.max(1, Math.ceil(Math.sqrt(1.6 * groesste)));
  const raster = $('.phasen');
  raster.style.setProperty('--spalten', spalten);
  raster.style.setProperty('--reihen', Math.max(1, Math.ceil(groesste / spalten)));
  zeichnePizzen($('#pizza-heute'), heute);
  zeichnePizzen($('#pizza-morgen'), morgen);
  setze('beitrag', euro(e.sparrateMonat));
  setze('verzicht', pizzaVergleich(e.sparrateMonat));
  setze('pizza', pizzaVergleich(monatsrate));
  setze('spardauer', e.jahre + ' Jahre');
  const massstab = $('#pizzamassstab');
  massstab.textContent = faktor === 1 ? '1 Pizza = 10 € in heutiger Kaufkraft'
    : `1 Symbol = ${faktor} Pizzen · 1 Pizza = 10 €`;
}

function zeigeAuszahlung(e, r) {
  const netto = r.ende.mit.p50;
  const monatsrate = renteEuroProMonat(netto);
  const band = monatsband(r.ende.mit);
  setze('unten', geld.format(band.unten));
  setze('oben', geld.format(band.oben));
  setze('rente', geld.format(monatsrate));
  zeigeKonsumvergleich(e, monatsrate);
  setze('kapital', euro(netto));
  setze('eingezahlt', euro(r.eingezahltReal));
  const status = $('#rechner-status');
  const meldung = `${euro(e.sparrateMonat)} Sparrate, ${monatsbetrag(foerderungImStartjahr(e).monatlich)} monatliche Zulage, ${geld.format(monatsrate)} monatlich nach Steuer im mittleren Verlauf.`;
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
  const satz = `Im ${beschreibung} Verlauf bekommst du <b>${geld.format(monat)} pro Monat</b>.`;
  $('#rangtext').innerHTML = erklaerung + ' ' + satz;
  if (ansagen) $('#rechner-status').textContent = `${euro(netto)} nach Steuer. ${$('#rangtext').textContent}`;

  const spalte = ['p10', 'p50', 'p90'].indexOf(q) + 1;
  for (const zeile of $$('.ergebnistabelle tr')) {
    [...zeile.cells].forEach((zelle, i) => zelle.classList.toggle('auswahl', i === spalte));
  }
  setze('differenz', Math.abs(differenz) < 0.5
    ? `Im ${beschreibung} Verlauf ergeben beide Sparpläne gleich viel.`
    : `Im ${beschreibung} Verlauf bringt das Depot <b>${euro(Math.abs(differenz))} ${differenz > 0 ? 'mehr' : 'weniger'}</b> als der Sparplan ohne Zulage.`);
}

function rechne() {
  const e = leseEingaben();
  const r = simuliere(e);
  for (const art of ['mit', 'ohne']) {
    for (const q of ['p10', 'p50', 'p90']) {
      const wert = r.ende[art][q];
      const zelle = $(`[data-e="${art}.${q}"]`);
      zelle.textContent = euro(wert);
      if (wert < r.eingezahltReal) {
        const hinweis = document.createElement('small');
        hinweis.textContent = 'Verlust';
        zelle.append(hinweis);
      }
      zelle.classList.toggle('rot', wert < r.eingezahltReal);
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
  const vergleich = `ohne Zulage ${prozent(huerde.ohne)}, Inflation ${prozent(e.inflation)}`;
  setze('huerde', huerde.mit === null || huerde.mit < -1e-10
    ? `unter 0 %<small>Die Zulagen allein halten deine Kaufkraft. ${vergleich}</small>`
    : `${prozent(Math.max(0, huerde.mit))}<small>${vergleich}</small>`);
  const aufschlag = r.zulageSumme > 0 ? zulageAlsRendite(e) : 0;
  setze('zulagerendite', `+${(aufschlag * 100).toLocaleString('de-DE', { maximumFractionDigits: 1, minimumFractionDigits: 1 })} <span class="wort">Prozentpunkte</span><small>Rendite pro Jahr, vor Kosten und Steuer</small>`);
  zeigeAuszug(e, r);

  zeigeBand(r);
  $('#grafik-text').textContent = `Mittlerer Verlauf vor Steuer Ende ${START_JAHR - 1 + e.jahre}. Vorsorgedepot ${euro(r.band.mit.p50.at(-1))}, `
    + `Sparplan ohne Zulage ${euro(r.band.ohne.p50.at(-1))}. Eingezahlt in heutiger Kaufkraft ${euro(r.eingezahltReal)}.`;
  $('#kostenquelle').hidden = !gewaehlt;
  $('#kostenquelle').textContent = gewaehlt ? `Gerechnet mit ${gewaehlt.name}` : '';

  zeigeVergleich(e);
}

// Kosten über die Laufzeit vergleichen
function zeigeVergleich(e) {
  const ziel = $('#vergleich');
  if (!anbieterDaten) return;
  const liste = anbieterDaten.anbieter;
  const basis = { ...e, kostenJahr: undefined };
  const zulagePizzen = zulageWertReal(basis) / PIZZA;
  ziel.replaceChildren();

  const best = bestaetigte(liste)
    .map((a) => ({ a, k: kostenUeberLaufzeit(a, basis) }))
    .sort((x, y) => x.k.pizzen - y.k.pizzen);
  const offen = liste.filter((a) => a.status !== 'bestaetigt');
  const zeigeBest = freigegeben(liste);

  if (zeigeBest) {
    const legende = document.createElement('p');
    legende.className = 'zulage-legende';
    legende.innerHTML = `<i aria-hidden="true"></i> <span>Gelbe Marke: Wert deiner Zulagen bei Rentenbeginn, <b>${zahl.format(zulagePizzen)} Pizzen</b>. Violetter Balken: was dich die Kosten über ${e.jahre} Jahre kosten. Tippe einen Anbieter an, um mit ihm zu rechnen.</span>`;
    ziel.append(legende);
  } else {
    const p = document.createElement('p');
    p.className = 'hinweis';
    p.textContent = 'Der volle Vergleich folgt im Januar 2027, sobald genug Anbieter ihre Kosten selbst veröffentlicht haben. Bis dahin hilft dir die Liste unter „Worauf achten?“.';
    ziel.append(p);
  }

  const tabelle = document.createElement('table');
  tabelle.className = 'buchung anbieterpreise';
  tabelle.innerHTML = '<caption class="unsichtbar">Anbieter nach Kosten über deine Laufzeit</caption>'
    + '<thead><tr><th scope="col">Anbieter</th><th scope="col">Kosten pro Jahr</th>'
    + '<th scope="col">kostet dich</th><th scope="col">von der Zulage</th></tr></thead>';

  if (zeigeBest) {
    const skala = Math.max(zulagePizzen, ...best.map((b) => b.k.pizzen)) * 1.08 || 1;
    const tbody = document.createElement('tbody');
    for (const { a, k } of best) {
      const tr = document.createElement('tr');
      if (gewaehlt?.name === a.name) tr.className = 'gewaehlt';
      const anteil = zulagePizzen > 0 ? `${zahl.format((k.pizzen / zulagePizzen) * 100)} %` : '–';
      tr.innerHTML = `<th scope="row"><button type="button" class="anbieter-wahl" data-name="${maskiere(a.name)}" aria-pressed="${gewaehlt?.name === a.name}">${maskiere(a.name)}</button>`
        + `<span class="a-typ">${maskiere(a.typ)}</span><span class="a-hinweis">${maskiere(a.hinweis ?? '')}</span></th>`
        + `<td class="a-kosten">${satz(dauerKosten(a, e.aktienquote))}${aktionText(a)}</td>`
        + `<td class="a-wert">${zahl.format(k.pizzen)} <small class="a-einheit">Pizzen</small><span class="a-skala" aria-hidden="true"><span class="a-balken" style="width:${(k.pizzen / skala) * 100}%"></span><span class="a-zulage" style="left:${(zulagePizzen / skala) * 100}%"></span></span></td>`
        + `<td class="a-anteil">${anteil}</td>`;
      tr.querySelector('button').addEventListener('click', () => waehle(a));
      tbody.append(tr);
    }
    tabelle.append(tbody);
  }

  if (offen.length) {
    const tbody = document.createElement('tbody');
    tbody.className = 'angekuendigt';
    tbody.innerHTML = '<tr class="zwischenkopf"><th scope="rowgroup" colspan="4">Angekündigt, noch nicht bestätigt <small>Dauerhafte Kosten fehlen auf der Anbieterseite, deshalb ohne Rechnung.</small></th></tr>';
    for (const a of offen) {
      const tr = document.createElement('tr');
      tr.innerHTML = `<th scope="row"><span class="a-name">${maskiere(a.name)}</span><span class="a-typ">${maskiere(a.typ)}</span></th>`
        + `<td colspan="3"><span class="a-hinweis">${maskiere(a.hinweis ?? '')} <a href="${maskiere(a.quelle)}" rel="noopener">Quelle</a></span></td>`;
      tbody.append(tr);
    }
    tabelle.append(tbody);
  }
  ziel.append(tabelle);

  const quellen = document.createElement('p');
  quellen.className = 'quelle';
  quellen.innerHTML = 'Quellen: ' + best.map(({ a }) => `<a href="${maskiere(a.quelle)}" rel="noopener">${maskiere(a.name)}</a>`).join(' · ')
    + '. „Kostet dich“: alle laufenden Kosten des Standardprodukts über deine Laufzeit, in Pizzen, real, vor Steuer, bei erwarteter Rendite. Freiwillige Erstattungen ohne Enddatum sind nicht eingerechnet.';
  ziel.append(quellen);
}

function aktionText(a) {
  if (!a.aktion) return '';
  if (a.aktion.freiwillig) return `<small>derzeit erstattet auf ${satz(a.aktion.kosten)}, ohne Zusage</small>`;
  const bis = a.aktion.bis ? ` bis ${datum(a.aktion.bis)}` : '';
  const betrag = a.aktion.bis_betrag ? `, bis ${zahl.format(a.aktion.bis_betrag)} €` : '';
  return `<small>Aktion ${satz(a.aktion.kosten)}${bis}${betrag}</small>`;
}

function datum(iso) {
  return new Date(iso).toLocaleDateString('de-DE', { month: '2-digit', year: 'numeric' });
}

function waehle(a) {
  gewaehlt = gewaehlt?.name === a.name ? null : a;
  zeigeRegler();
  zeigeFoerderung(leseEingaben());
  rechne();
  if (!gewaehlt) {
    $(`.anbieter-wahl[data-name="${CSS.escape(a.name)}"]`)?.focus();
    return;
  }
  location.hash = 'rechner';
}

async function ladeAnbieter() {
  const standText = $('#stand');
  try {
    const antwort = await fetch('anbieter.json', { cache: 'no-cache' });
    if (!antwort.ok) throw new Error(String(antwort.status));
    const daten = await antwort.json();
    const fehler = pruefe(daten);
    if (fehler.length) throw new Error(fehler[0]);
    anbieterDaten = daten;
    const s = stand(daten.anbieter);
    standText.textContent = `Stand der Anbieterdaten: ${s.datum.toLocaleDateString('de-DE')}. Bestätigte Kosten stammen von der Seite des Anbieters.`;
    if (s.veraltet) {
      standText.classList.add('veraltet');
      standText.textContent += ' Achtung: Diese Daten sind älter als sieben Monate und möglicherweise veraltet.';
    }
    rechne();
  } catch {
    standText.textContent = '';
    $('#vergleich').innerHTML = '<p class="hinweis">Anbieterdaten nicht geladen. Der Rechner funktioniert trotzdem. Lade die Seite neu oder versuche es später.</p>';
  }
}

function starteNavigation() {
  const links = $$('.kapitel a');
  const seiten = $$('.seite');
  const bereiche = $$('.bereiche a');
  const titel = document.title;

  function setzeZiel(link, ziel) {
    link.href = ziel?.hash ?? '#start';
    $('span', link).textContent = ziel ? $('span', ziel).textContent : 'Zur Startseite';
  }

  function zeigeSeite() {
    const ziel = document.getElementById(location.hash.slice(1));
    const seite = ziel?.closest('.seite');
    const index = seiten.indexOf(seite);
    if (seite?.id === 'risiko' && $('#spannweiten').hidden) starteRisiko();
    $('#start').hidden = !!seite;
    $('.weg').hidden = $('.weiter').hidden = !seite;
    for (const kapitel of seiten) kapitel.hidden = kapitel !== seite;

    for (const link of [...links, ...bereiche]) link.removeAttribute('aria-current');
    if (seite) {
      links[index].setAttribute('aria-current', 'step');
      const bereich = bereiche.findLast(link =>
        seiten.findIndex(kapitel => '#' + kapitel.id === link.hash) <= index);
      bereich.setAttribute('aria-current', 'location');
      setzeZiel($('#zurueck'), links[index - 1]);
      setzeZiel($('#vor'), links[index + 1]);
    }

    const kopf = seite ? $('h2', seite) : $('#frage');
    document.title = seite ? kopf.textContent + ' · Vorsorgedepot' : titel;
    const fokus = ziel && ziel !== seite && seite ? ziel : kopf;
    if (location.hash || document.activeElement !== document.body) {
      fokus.tabIndex = -1;
      fokus.focus({ preventScroll: true });
    }
    if (fokus !== kopf) fokus.scrollIntoView();
    else window.scrollTo(0, 0);
  }

  $('.sprung').addEventListener('click', (event) => {
    event.preventDefault();
    $('#inhalt').focus();
  });
  window.addEventListener('hashchange', zeigeSeite);
  zeigeSeite();
}

let warte;
form.addEventListener('input', (ereignis) => {
  if (ereignis.target.name === 'szenario') {
    zeigeSzenario(letzteSimulation, true);
    return;
  }
  if (ereignis.target.name === 'kinder') zeigeKinderjahre();
  if (ereignis.target.name === 'kosten') gewaehlt = null;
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
$('#beispiel-reset').addEventListener('click', () => {
  clearTimeout(warte);
  gewaehlt = null;
  form.reset();
  for (const fach of $$('details', form)) fach.open = fach.id === 'annahmen';
  zeigeKinderjahre();
  zeigeRegler();
  zeigeFoerderung(leseEingaben());
  rechne();
});
$('#beispiel-reset').hidden = false;

// Grafik bei Breitenwechsel neu zeichnen
new ResizeObserver(() => { if (letzteSimulation) zeigeBand(letzteSimulation); }).observe($('#grafik'));

zeigeKinderjahre();
zeigeRegler();
zeigeFoerderung(leseEingaben());
starteZulage();
rechne();
starteNavigation();
ladeAnbieter();
starteKonsum();
