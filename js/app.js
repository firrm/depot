import {
  VORGABEN, PIZZA, KINDERJAHRE_VORGABE, simuliere, noetigeRendite, zulageAlsRendite, rentePizzenProMonat,
  zulageWertReal,
} from './modell.js';
import { FOERDERUNG } from './foerderung.js';
import { pruefe, dauerKosten, kostenUeberLaufzeit, kostenplan, stand, freigegeben, bestaetigte, maskiere } from './anbieter.js';
import { zeichneBand } from './grafik.js';
import { starteKonsum } from './konsum.js';
import { starteRisiko } from './risiko.js';

const START_JAHR = 2027;
const zahl = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 0 });
const prozent = (x, stellen = 1) => `${(x * 100).toLocaleString('de-DE', { minimumFractionDigits: stellen, maximumFractionDigits: stellen })} %`;
const pizzen = (euro) => zahl.format(euro / PIZZA);
const kostenFormat = new Intl.NumberFormat('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 4 });
const satz = (x) => `${kostenFormat.format(x * 100)} %`;

const $ = (sel, wurzel = document) => wurzel.querySelector(sel);
const $$ = (sel, wurzel = document) => [...wurzel.querySelectorAll(sel)];
const form = $('#eingaben');

let anbieterDaten = null;
let gewaehlt = null;
let letzteGrafik = null;

function zeigeKinderjahre() {
  const anzahl = Number(form.elements.kinder.value);
  const gruppe = $('#kindergeld');
  $('#kindergeld-hilfe').hidden = !anzahl;
  const felder = $$('select[name="kinderJahre"]', gruppe);
  for (const feld of felder.slice(anzahl)) feld.parentElement.remove();
  for (let i = felder.length; i < anzahl; i++) {
    const zeile = document.createElement('div');
    zeile.className = 'feld zeile';
    const label = document.createElement('label');
    const auswahl = document.createElement('select');
    auswahl.id = label.htmlFor = `e-kind-${i + 1}`;
    label.textContent = `Kind ${i + 1} · Restjahre`;
    auswahl.name = 'kinderJahre';
    auswahl.setAttribute('aria-describedby', 'kindergeld-hilfe');
    for (let j = 1; j <= Number(form.elements.jahre.max); j++) {
      auswahl.add(new Option(String(j), String(j), j === KINDERJAHRE_VORGABE));
    }
    auswahl.value = String(KINDERJAHRE_VORGABE);
    zeile.append(label, auswahl);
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
  const text = {
    sparrate: (v) => `${zahl.format(v)} €`,
    jahre: (v) => `${v} Jahre`,
    inflation: (v) => prozent(v / 100),
    steuer: (v) => `${v} %`,
    kosten: (v) => satz(dauer ?? v / 100),
  };
  for (const [name, format] of Object.entries(text)) {
    const input = form.elements[name];
    const wert = format(Number(input.value));
    $(`[data-zeige="${name}"]`).textContent = wert;
    input.setAttribute('aria-valuetext', wert);
    const anteil = (input.value - input.min) / (input.max - input.min);
    input.style.setProperty('--fuell', `${anteil * 100}%`);
  }
}

function setze(schluessel, text) {
  for (const knoten of $$(`[data-e="${schluessel}"]`)) knoten.innerHTML = text;
}

function eingezahltVerlauf(jahreswerte) {
  const reihe = [0];
  for (const jahr of jahreswerte) reihe.push(reihe.at(-1) + jahr.beitragReal);
  return reihe;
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

function zeigeHinweis(e) {
  const hinweis = $('#hinweis-zulage');
  const jahr = 12 * e.sparrateMonat;
  let text = '';
  if (jahr < FOERDERUNG.mindest) text = 'Unter 10 € im Monat gibt es keine Zulage. Der Mindestbeitrag sind 120 € im Jahr.';
  else if (jahr > FOERDERUNG.gefoerdertBis) text = 'Über 150 € im Monat steigt die Grundzulage nicht weiter. Der Rest wird nur angelegt, nicht gefördert.';
  hinweis.textContent = text;
  hinweis.hidden = !text;
}

function rechne() {
  const e = leseEingaben();
  const r = simuliere(e);
  for (const art of ['mit', 'ohne']) {
    for (const q of ['p10', 'p50', 'p90']) {
      const wert = r.ende[art][q];
      const zelle = $(`[data-e="${art}.${q}"]`);
      zelle.textContent = pizzen(wert);
      if (wert < r.eingezahltReal) {
        const hinweis = document.createElement('small');
        hinweis.textContent = 'Verlust';
        zelle.append(hinweis);
      }
      zelle.classList.toggle('rot', wert < r.eingezahltReal);
    }
  }
  setze('eingezahlt', pizzen(r.eingezahltReal));

  const huerde = noetigeRendite(e);
  setze('zulage', r.zulageSumme > 0
    ? `${zahl.format(r.zulageSumme)} €<small>real ${pizzen(r.zulageReal)} Pizzen</small>`
    : '0 €');
  const vergleich = `ohne Zulage ${prozent(huerde.ohne)}, Inflation ${prozent(e.inflation)}`;
  setze('huerde', huerde.mit === null || huerde.mit <= 0
    ? `unter 0 %<small>Die Zulagen allein halten deine Kaufkraft. ${vergleich}</small>`
    : `${prozent(huerde.mit)}<small>${vergleich}</small>`);
  const aufschlag = r.zulageSumme > 0 ? zulageAlsRendite(e) : 0;
  setze('zulagerendite', `+${(aufschlag * 100).toLocaleString('de-DE', { maximumFractionDigits: 1, minimumFractionDigits: 1 })} <span class="wort">Prozentpunkte</span><small>Rendite pro Jahr, vor Kosten und Steuer</small>`);
  setze('rente', `${zahl.format(rentePizzenProMonat(r.ende.mit.p50))} <span class="wort">Pizzen im Monat</span><small>Auszahlplan von 67 bis 85</small>`);

  zeigeAuszug(e, r);
  zeigeHinweis(e);

  const eingezahlt = eingezahltVerlauf(r.jahreswerte);
  letzteGrafik = [r.band, { startJahr: START_JAHR, eingezahlt }];
  zeichneBand($('#grafik'), ...letzteGrafik);
  $('#grafik-text').textContent = `Im mittleren Verlauf wächst das Vorsorgedepot bis ${START_JAHR - 1 + e.jahre} vor Steuer auf ${pizzen(r.band.mit.p50.at(-1))} Pizzen, `
    + `ohne Zulage auf ${pizzen(r.band.ohne.p50.at(-1))}. Eingezahlt sind real ${pizzen(r.eingezahltReal)} Pizzen.`;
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

function fuelleHuerde() {
  const h = noetigeRendite(VORGABEN);
  const teuer = noetigeRendite({ ...VORGABEN, kosten: 0.01 });
  const werte = { ohne: h.ohne, mit: h.mit, teuer: teuer.mit };
  for (const [k, v] of Object.entries(werte)) $(`[data-wert="${k}"]`).textContent = prozent(v);
  const wert = zulageWertReal(VORGABEN) / PIZZA;
  const kosten = kostenUeberLaufzeit({ kosten_dauerhaft: 0.01, aktion: null }, VORGABEN).pizzen;
  $('[data-wert="zulagewert"]').textContent = zahl.format(Math.round(wert / 100) * 100);
  $('[data-wert="kosten1"]').textContent = zahl.format(Math.round(kosten / 100) * 100);
  $('[data-wert="anteil1"]').textContent = `${zahl.format(Math.round((kosten / wert) * 100))} %`;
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
  if (ereignis.target.name === 'kinder') zeigeKinderjahre();
  if (ereignis.target.name === 'kosten') gewaehlt = null;
  zeigeRegler();
  clearTimeout(warte);
  warte = setTimeout(rechne, 150);
});
form.addEventListener('submit', (e) => e.preventDefault());

// Grafik bei Breitenwechsel neu zeichnen
new ResizeObserver(() => { if (letzteGrafik) zeichneBand($('#grafik'), ...letzteGrafik); }).observe($('#grafik'));

zeigeKinderjahre();
zeigeRegler();
fuelleHuerde();
rechne();
starteNavigation();
ladeAnbieter();
starteKonsum();
