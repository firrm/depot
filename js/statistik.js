const kapitel = document.querySelector('#kapitel-freigeben');
const rechnungen = document.querySelector('#rechnungen-freigeben');
const produktiv = location.origin === 'https://firrm.github.io' &&
  ['/depot/', '/depot/index.html'].includes(location.pathname);
const widerspruch = navigator.doNotTrack === '1' || navigator.globalPrivacyControl;
let zaehlen = false;
let auswerten = false;
let geladen = false;
let skript, zuletzt, letzteRechnung;

function widerrufeAlles() {
  zaehlen = kapitel.checked = false;
  auswerten = rechnungen.checked = false;
  zuletzt = letzteRechnung = undefined;
}

function deaktiviere(text) {
  widerrufeAlles();
  kapitel.disabled = rechnungen.disabled = true;
  for (const status of document.querySelectorAll('.statistik [role=status]')) {
    status.textContent = text;
  }
}

function zaehleKapitel() {
  if (!geladen || !zaehlen) return;
  const seite = document.querySelector('.seite:not([hidden])');
  const url = '/depot/' + (seite ? '#' + seite.id : '');
  if (url === zuletzt) return;
  window.umami.track(({ website, hostname, title }) => ({
    website, hostname, title, url, referrer: zuletzt ?? '',
  }));
  zuletzt = url;
}

function meldeRechnung({ detail }) {
  if (!geladen || !auswerten || document.querySelector('#rechner').hidden) return;
  const schluessel = JSON.stringify(detail);
  if (letzteRechnung === schluessel) return;
  window.umami.track(({ website, hostname, title }) => ({
    website, hostname, title, url: '/depot/#rechner', name: 'rechnung', data: detail,
  }));
  letzteRechnung = schluessel;
}

function ladeUmami() {
  if (skript) return;
  skript = document.createElement('script');
  skript.src = 'https://stats.pnp.tf/app.js';
  skript.referrerPolicy = 'no-referrer';
  skript.dataset.websiteId = '6de79adb-eddd-41b1-bd97-8b47e49116ea';
  skript.dataset.domains = 'firrm.github.io';
  skript.dataset.doNotTrack = 'true';
  skript.dataset.autoTrack = 'false';
  skript.onerror = () => deaktiviere('Umami ist nicht verfügbar. Die Statistik bleibt aus.');
  skript.onload = () => {
    if (!window.umami?.track) return skript.onerror();
    geladen = true;
    zaehleKapitel();
  };
  document.head.append(skript);
}

widerrufeAlles();
if (!produktiv || widerspruch) {
  deaktiviere(widerspruch
    ? 'Dein Browser widerspricht der Statistik. Sie bleibt ausgeschaltet.'
    : 'In der Vorschau bleibt die Statistik ausgeschaltet.');
} else {
  kapitel.disabled = rechnungen.disabled = false;
  kapitel.addEventListener('change', () => {
    zaehlen = kapitel.checked;
    zuletzt = undefined;
    if (zaehlen) {
      ladeUmami();
      zaehleKapitel();
    }
  });
  rechnungen.addEventListener('change', () => {
    auswerten = rechnungen.checked;
    letzteRechnung = undefined;
    if (auswerten) ladeUmami();
  });
  window.addEventListener('pagehide', widerrufeAlles);
  window.addEventListener('hashchange', zaehleKapitel);
  window.addEventListener('depot:rechnung', meldeRechnung);
}
