import { VORGABEN, PIZZA, noetigeRendite, zulageWertReal } from './modell.js';
import { kostenUeberLaufzeit, kostenplan } from './anbieter.js';

const zahl = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 0 });
const dezimal = new Intl.NumberFormat('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const prozent = wert => dezimal.format(wert * 100) + ' %';

export function foerdervergleich(kosten, aktion = null) {
  const anbieter = { kosten_dauerhaft: kosten, aktion };
  const { ohne, mit } = noetigeRendite({ ...VORGABEN, kostenJahr: kostenplan(anbieter) });
  const zulagePizzen = zulageWertReal(VORGABEN) / PIZZA;
  const kostenPizzen = kostenUeberLaufzeit(anbieter, VORGABEN).pizzen;
  return { ohne, mit, zulagePizzen, kostenPizzen, kostenanteil: kostenPizzen / zulagePizzen };
}

export function zeigeZulage(kosten, anbieter) {
  const bild = document.querySelector('.foerdervergleich');
  const regler = bild.querySelector('#gebuehren');
  const text = (id, wert) => { bild.querySelector('#' + id).textContent = wert; };

  regler.value = String(kosten * 100);
  const anzeige = (kosten * 100).toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 4 }) + ' %';
  text('plan-info', anbieter ? `Kostenplan von ${anbieter.name}. Verschieben ersetzt ihn durch einen festen Satz.` : '');
  const { ohne, mit, zulagePizzen, kostenPizzen, kostenanteil } = foerdervergleich(kosten, anbieter?.aktion);
  const vorteil = dezimal.format((ohne - mit) * 100);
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
