import {
  VORGABEN, PIZZA, simuliere, noetigeRendite, zulageAlsRendite, rentePizzenProMonat, jahresBeitraege, zulageImJahr,
} from './modell.js';
import { FOERDERUNG } from './foerderung.js';
import { pruefe, kostenUeberLaufzeit, kostenplan, stand, freigegeben, bestaetigte } from './anbieter.js';
import { zeichneBand } from './grafik.js';

const START_JAHR = 2027;
const zahl = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 0 });
const prozent = (x, stellen = 1) => `${(x * 100).toLocaleString('de-DE', { minimumFractionDigits: stellen, maximumFractionDigits: stellen })} %`;
const pizzen = (euro) => zahl.format(euro / PIZZA);

const $ = (sel, wurzel = document) => wurzel.querySelector(sel);
const $$ = (sel, wurzel = document) => [...wurzel.querySelectorAll(sel)];
const form = $('#eingaben');

let anbieterDaten = null;
let gewaehlt = null;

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
    unter25: f.get('unter25') === 'on',
  };
  if (gewaehlt) e.kostenJahr = kostenplan(gewaehlt);
  return e;
}

function zeigeRegler() {
  const text = {
    sparrate: (v) => `${zahl.format(v)} €`,
    jahre: (v) => `${v} Jahre`,
    inflation: (v) => prozent(v / 100),
    steuer: (v) => `${v} %`,
    kosten: (v) => prozent(v / 100, 2),
  };
  for (const [name, format] of Object.entries(text)) {
    const input = form.elements[name];
    $(`[data-zeige="${name}"]`).textContent = format(Number(input.value));
    const anteil = (input.value - input.min) / (input.max - input.min);
    input.style.setProperty('--fuell', `${anteil * 100}%`);
  }
}

function setze(schluessel, text) {
  for (const knoten of $$(`[data-e="${schluessel}"]`)) knoten.innerHTML = text;
}

function stempeln(knoten, text) {
  if (!knoten) return;
  if (text) knoten.innerHTML = text;
  knoten.classList.remove('druck');
  void knoten.offsetWidth;
  knoten.classList.add('druck');
}

function eingezahltVerlauf(e) {
  const { beitrag } = jahresBeitraege(e);
  const reihe = [0];
  for (let t = 1; t <= e.jahre; t++) reihe.push(reihe[t - 1] + beitrag / (1 + e.inflation) ** (t - 1));
  return reihe;
}

function zeigeAuszug(e, r) {
  const { beitrag } = jahresBeitraege(e);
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
    const z = zulageImJahr(e, t);
    tr.innerHTML = `<td>${START_JAHR - 1 + t}</td><td>${pizzen(beitrag)}</td>`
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
  for (const art of ['mit', 'ohne']) for (const q of ['p10', 'p50', 'p90']) setze(`${art}.${q}`, pizzen(r.ende[art][q]));
  setze('eingezahlt', pizzen(r.eingezahltReal));

  const huerde = noetigeRendite(e);
  setze('zulage', r.zulageSumme > 0
    ? `${zahl.format(r.zulageSumme)} €<small>real ${pizzen(r.zulageReal)} Pizzen</small>`
    : '0 €');
  setze('huerde', `${prozent(huerde.mit)}<small>ohne Zulage ${prozent(huerde.ohne)}, Inflation ${prozent(e.inflation)}</small>`);
  const aufschlag = r.zulageSumme > 0 ? zulageAlsRendite(e) : 0;
  setze('zulagerendite', `+${(aufschlag * 100).toLocaleString('de-DE', { maximumFractionDigits: 1, minimumFractionDigits: 1 })} Prozentpunkte<small>Rendite pro Jahr, vor Kosten und Steuer</small>`);
  setze('rente', `${zahl.format(rentePizzenProMonat(r.ende.mit.p50))} Pizzen im Monat<small>Auszahlplan von 67 bis 85</small>`);

  zeigeAuszug(e, r);
  zeigeHinweis(e);

  const eingezahlt = eingezahltVerlauf(e);
  zeichneBand($('#grafik'), r.band, { startJahr: START_JAHR, eingezahlt });
  $('#grafik-text').textContent = `Im mittleren Verlauf wächst das Vorsorgedepot bis ${START_JAHR - 1 + e.jahre} auf ${pizzen(r.band.mit.p50.at(-1))} Pizzen, `
    + `ohne Zulage auf ${pizzen(r.band.ohne.p50.at(-1))}. Eingezahlt sind real ${pizzen(r.eingezahltReal)} Pizzen.`;
  stempeln($('#stempel'), gewaehlt ? `Gerechnet mit ${gewaehlt.name}` : 'Gerechnet');

  zeigeVergleich(e, r);
}

// Anbieter nach Kosten zeigen
function zeigeVergleich(e, r) {
  const ziel = $('#vergleich');
  if (!anbieterDaten) return;
  const liste = anbieterDaten.anbieter;
  const basis = { ...e, kostenJahr: undefined };
  const zulagePizzen = r.zulageReal / PIZZA;
  ziel.replaceChildren();

  const best = bestaetigte(liste)
    .map((a) => ({ a, k: kostenUeberLaufzeit(a, basis) }))
    .sort((x, y) => x.k.pizzen - y.k.pizzen);

  if (freigegeben(liste)) {
    const skala = Math.max(zulagePizzen, ...best.map((b) => b.k.pizzen)) * 1.08 || 1;
    const legende = document.createElement('p');
    legende.className = 'zulage-legende';
    legende.innerHTML = `<i aria-hidden="true"></i> Gelbe Marke: deine Zulagen über ${e.jahre} Jahre, real ${zahl.format(zulagePizzen)} Pizzen. Roter Balken: was dich die Kosten kosten. Tippe einen Anbieter an, um mit ihm zu rechnen.`;
    ziel.append(legende);
    const ul = document.createElement('ul');
    ul.className = 'anbieterliste';
    for (const { a, k } of best) {
      const li = document.createElement('li');
      const knopf = document.createElement('button');
      knopf.type = 'button';
      knopf.className = 'anbieter';
      knopf.setAttribute('aria-pressed', String(gewaehlt?.name === a.name));
      const anteil = k.pizzen / zulagePizzen;
      const aktion = a.aktion ? ` · Aktion ${prozent(a.aktion.kosten, 2)}${a.aktion.bis ? ` bis ${datum(a.aktion.bis)}` : ''}${a.aktion.bis_betrag ? `, bis ${zahl.format(a.aktion.bis_betrag)} €` : ''}` : '';
      knopf.innerHTML = `<span class="a-name">${a.name}</span>`
        + `<span class="a-wert">${zahl.format(k.pizzen)} Pizzen</span>`
        + `<span class="a-skala" aria-hidden="true"><span class="a-balken" style="width:${(k.pizzen / skala) * 100}%"></span><span class="a-zulage" style="left:${(zulagePizzen / skala) * 100}%"></span></span>`
        + `<span class="a-meta">${a.typ} · danach ${prozent(a.kosten_dauerhaft, 2)} pro Jahr${aktion}`
        + `${a.bedingungen ? ` · ${a.bedingungen}` : ''}`
        + `${zulagePizzen > 0 ? ` · frisst ${Math.round(anteil * 100)} % der Zulage` : ''}</span>`;
      knopf.addEventListener('click', () => waehle(a));
      li.append(knopf);
      ul.append(li);
    }
    ziel.append(ul);
  } else {
    ziel.innerHTML = '<p class="hinweis">Der volle Vergleich folgt im Januar 2027, sobald genug Anbieter ihre Kosten selbst veröffentlicht haben. Bis dahin hilft dir die Liste unter „Worauf achten“.</p>';
  }

  const offen = liste.filter((a) => a.status !== 'bestaetigt');
  if (offen.length) {
    const h = document.createElement('h3');
    h.className = 'angekuendigt-titel';
    h.textContent = 'Angekündigt, noch nicht bestätigt';
    const p = document.createElement('p');
    p.textContent = 'Diese Anbieter nennen ihre dauerhaften Kosten noch nicht vollständig auf der eigenen Seite. Deshalb stehen sie nicht im Vergleich.';
    const ul = document.createElement('ul');
    ul.className = 'angekuendigt';
    for (const a of offen) {
      const li = document.createElement('li');
      li.innerHTML = `<b>${a.name}</b> · ${a.typ}${a.notiz ? ` · ${a.notiz}` : ''} <a href="${a.quelle}" rel="noopener">Quelle</a>`;
      ul.append(li);
    }
    ziel.append(h, p, ul);
  }

  const quellen = document.createElement('p');
  quellen.className = 'quelle';
  quellen.innerHTML = 'Quellen: ' + best.map(({ a }) => `<a href="${a.quelle}" rel="noopener">${a.name}</a>`).join(' · ')
    + '. Kosten = alle laufenden Kosten des Standardprodukts (Servicegebühr und Fonds) über deine Laufzeit, real, vor Steuer, bei erwarteter Rendite.';
  ziel.append(quellen);
}

function datum(iso) {
  return new Date(iso).toLocaleDateString('de-DE', { month: '2-digit', year: 'numeric' });
}

function waehle(a) {
  gewaehlt = gewaehlt?.name === a.name ? null : a;
  if (gewaehlt) {
    const regler = form.elements.kosten;
    regler.value = String(Math.round(a.kosten_dauerhaft * 10000) / 100);
  }
  zeigeRegler();
  rechne();
  if (gewaehlt) $('#rechner').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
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
    standText.textContent = `Stand der Anbieterdaten: ${s.datum.toLocaleDateString('de-DE')}. Jeder Eintrag ist auf der Seite des Anbieters geprüft.`;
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
}

function beobachteRegister() {
  const links = new Map($$('.register a').map((a) => [a.getAttribute('href').slice(1), a]));
  const beob = new IntersectionObserver((eintraege) => {
    for (const e of eintraege) {
      if (!e.isIntersecting) continue;
      for (const a of links.values()) a.removeAttribute('aria-current');
      links.get(e.target.id)?.setAttribute('aria-current', 'true');
    }
  }, { rootMargin: '-40% 0px -55% 0px' });
  for (const id of links.keys()) {
    const ziel = document.getElementById(id);
    if (ziel) beob.observe(ziel);
  }
}

let warte;
form.addEventListener('input', (ereignis) => {
  if (ereignis.target.name === 'kosten') gewaehlt = null;
  zeigeRegler();
  clearTimeout(warte);
  warte = setTimeout(rechne, 150);
});
form.addEventListener('submit', (e) => e.preventDefault());

zeigeRegler();
fuelleHuerde();
rechne();
beobachteRegister();
ladeAnbieter();
