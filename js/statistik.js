const kapitel = document.querySelector('#kapitel-freigeben');
const rechnungen = document.querySelector('#rechnungen-freigeben');
const matomoUrl = 'https://matomo.firrm.posch.org/matomo.php';
const { matomoId } = document.querySelector('script[data-matomo-id]').dataset;
const produktiv = location.origin === 'https://firrm.github.io' &&
  ['/depot/', '/depot/index.html'].includes(location.pathname);
const widerspruch = navigator.doNotTrack === '1' || navigator.globalPrivacyControl;
const basis = 'https://firrm.github.io/depot/';
let zaehlen, auswerten, zuletzt, letzteRechnung;

function widerrufeAlles() {
  zaehlen?.abort();
  auswerten?.abort();
  kapitel.checked = rechnungen.checked = false;
  zaehlen = auswerten = zuletzt = letzteRechnung = undefined;
}

async function sende(freigabe, daten) {
  const body = new URLSearchParams({
    idsite: matomoId, rec: '1', apiv: '1', send_image: '0', ...daten,
  });
  try {
    const antwort = await fetch(matomoUrl, {
      method: 'POST', body, mode: 'cors', credentials: 'omit',
      referrerPolicy: 'no-referrer', redirect: 'error', signal: freigabe.signal,
    });
    if (antwort.ok) return;
  } catch {
    // Widerruf und Netzwerkfehler getrennt behandeln.
  }
  if (freigabe.signal.aborted) return;
  widerrufeAlles();
  kapitel.disabled = rechnungen.disabled = true;
  for (const status of document.querySelectorAll('.statistik [role=status]')) {
    status.textContent = 'Matomo ist nicht erreichbar. Die Statistik bleibt aus.';
  }
}

function zaehleKapitel() {
  if (!zaehlen) return;
  const seite = document.querySelector('.seite:not([hidden])');
  const url = basis + (seite ? '#' + seite.id : '');
  if (url === zuletzt) return;
  const daten = { url, action_name: document.title };
  if (zuletzt) daten.urlref = zuletzt;
  sende(zaehlen, daten);
  zuletzt = url;
}

// Feste Reihenfolge für den Matomo-Export.
function rechenprofil(d) {
  return [
    'v1', d.sparrate, d.laufzeit, d.aktienProzent, d.inflationProzent,
    d.kostenBasispunkte, d.kinder, d.steuerHeute, d.steuerAlter,
    d.anbieter.replaceAll('|', '/'), d.nettoMonat, d.abweichend,
  ].join('|');
}

function meldeRechnung({ detail }) {
  if (!auswerten || document.querySelector('#rechner').hidden) return;
  const profil = rechenprofil(detail);
  if (letzteRechnung === profil) return;
  sende(auswerten, {
    url: basis + '#rechner', ca: '1', e_c: 'Vorsorgedepot', e_a: 'Rechnung', e_n: profil,
  });
  letzteRechnung = profil;
}

widerrufeAlles();
if (produktiv && !widerspruch && /^[1-9]\d*$/.test(matomoId)) {
  for (const element of document.querySelectorAll('[data-statistik]')) element.hidden = false;
  kapitel.disabled = rechnungen.disabled = false;
  kapitel.addEventListener('change', () => {
    zaehlen?.abort();
    zaehlen = kapitel.checked ? new AbortController() : undefined;
    zuletzt = undefined;
    zaehleKapitel();
  });
  rechnungen.addEventListener('change', () => {
    auswerten?.abort();
    auswerten = rechnungen.checked ? new AbortController() : undefined;
    letzteRechnung = undefined;
  });
  window.addEventListener('pagehide', widerrufeAlles);
  window.addEventListener('hashchange', zaehleKapitel);
  window.addEventListener('depot:rechnung', meldeRechnung);
}
