import { satz } from './kostenanzeige.js';
import { VORGABEN, PIZZA, noetigeRendite, steuergrenze, portfolio, zulageWertReal } from './modell.js';
import { kostenUeberLaufzeit, kostenplan } from './anbieter.js';

const zahl = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 0 });
const dezimal = new Intl.NumberFormat('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const prozent = wert => dezimal.format(wert * 100) + ' %';

export function foerdervergleich(kosten, aktion = null, aktienquote = VORGABEN.aktienquote, monat_euro = 0) {
  const anbieter = { kosten_dauerhaft: kosten, aktion, monat_euro };
  const beispiel = { ...VORGABEN, aktienquote, kostenJahr: kostenplan(anbieter) };
  const { ohne, mit } = noetigeRendite(beispiel);
  const grenze = steuergrenze(beispiel, portfolio(aktienquote).mu);
  const zulagePizzen = zulageWertReal(beispiel) / PIZZA;
  const kostenPizzen = kostenUeberLaufzeit(anbieter, beispiel).pizzen;
  return { ohne, mit, grenze, zulagePizzen, kostenPizzen, kostenanteil: kostenPizzen / zulagePizzen };
}

export function zeigeZulage({ kosten, aktienquote }, anbieter) {
  const bild = document.querySelector('.foerdervergleich');
  const regler = bild.querySelector('#gebuehren');
  const text = (id, wert) => { bild.querySelector('#' + id).textContent = wert; };

  regler.value = String(kosten * 100);
  const anzeige = satz(kosten);
  const { ohne, mit, grenze, zulagePizzen, kostenPizzen, kostenanteil } = foerdervergleich(kosten, anbieter?.aktion, aktienquote, anbieter?.monat_euro);
  bild.querySelector('#grenz-vergleich').hidden = bild.querySelector('#grenz-tipp').hidden = grenze === null;
  bild.querySelector('#grenz-fehlt').hidden = grenze !== null;
  if (grenze !== null) text('foerder-grenze', prozent(grenze));
  text('grenz-rendite', prozent(portfolio(aktienquote).mu));
  text('beispiel-quote', zahl.format(aktienquote * 100) + ' % Aktien');
  text('beispiel-rendite', prozent(portfolio(aktienquote).mu) + ' erwartete Jahresrendite vor Kosten und Steuern');
  const vorteil = dezimal.format(Math.abs(ohne - mit) * 100);
  text('zins-richtung', ohne < mit ? 'mehr' : 'weniger');
  regler.style.setProperty('--fuell', regler.valueAsNumber / regler.max * 100 + '%');
  regler.setAttribute('aria-valuetext', anzeige);
  text('gebuehren-satz', anzeige);
  text('zins-ohne', prozent(ohne));
  text('zins-mit', prozent(mit));
  text('zins-differenz', vorteil + (vorteil === '1,00' ? ' Prozentpunkt' : ' Prozentpunkte'));

  // Gemeinsame Skala bis vier Prozent
  bild.style.setProperty('--ohne', ohne / 0.04 * 100 + '%');
  bild.style.setProperty('--mit', mit / 0.04 * 100 + '%');
  bild.style.setProperty('--anteil', (1 - kostenanteil) * 100 + '%');
  text('zulage-rest', dezimal.format(PIZZA * (1 - kostenanteil)) + ' €');
  text('zulage-pizzen', zahl.format(zulagePizzen));
  text('kosten-pizzen', zahl.format(kostenPizzen) + ' Pizzen');
  text('kosten-anteil', zahl.format(kostenanteil * 100) + ' %');
  bild.querySelector('#gebuehren-wahl').hidden = false;
}
