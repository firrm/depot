// Nur die veröffentlichte Depotseite messen.
if (location.origin === 'https://firrm.github.io' &&
    ['/depot/', '/depot/index.html'].includes(location.pathname) &&
    navigator.doNotTrack !== '1' && !navigator.globalPrivacyControl) {
  const skript = document.createElement('script');
  skript.src = 'https://stats.pnp.tf/app.js';
  skript.referrerPolicy = 'no-referrer';
  skript.dataset.websiteId = '6de79adb-eddd-41b1-bd97-8b47e49116ea';
  skript.dataset.domains = 'firrm.github.io';
  skript.dataset.doNotTrack = 'true';
  skript.dataset.autoTrack = 'false';

  // Nur sichtbare Kapitel, keine rohen URLs.
  let zuletzt;
  function zaehleKapitel() {
    const kapitel = document.querySelector('.seite:not([hidden])');
    const url = '/depot/' + (kapitel ? '#' + kapitel.id : '');
    if (url === zuletzt) return;
    const referrer = zuletzt ?? (document.referrer ? new URL(document.referrer).origin : '');
    window.umami?.track(daten => ({ ...daten, url, referrer }));
    zuletzt = url;
  }

  skript.onload = () => {
    zaehleKapitel();
    window.addEventListener('hashchange', zaehleKapitel);
    let letzteRechnung;
    window.addEventListener('depot:rechnung', ({ detail }) => {
      const schluessel = JSON.stringify(detail);
      if (zuletzt !== '/depot/#rechner' || letzteRechnung === schluessel) return;
      window.umami?.track(({ website, hostname, title }) => ({
        website, hostname, title, url: zuletzt, name: 'rechnung', data: detail,
      }));
      letzteRechnung = schluessel;
    });
  };
  document.head.append(skript);
}
