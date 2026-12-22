import { VORGABEN, PIZZA, noetigeRendite, zulageWertReal } from './modell.js';
import { kostenUeberLaufzeit } from './anbieter.js';

const zahl = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 0 });
const dezimal = new Intl.NumberFormat('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const prozent = wert => dezimal.format(wert * 100) + ' %';

export function foerdervergleich(kosten) {
  const { ohne, mit } = noetigeRendite({ ...VORGABEN, kosten });
  const zulagePizzen = zulageWertReal(VORGABEN) / PIZZA;
  const anbieter = { kosten_dauerhaft: kosten, aktion: null };
  const kostenPizzen = kostenUeberLaufzeit(anbieter, VORGABEN).pizzen;
  return { ohne, mit, zulagePizzen, kostenPizzen, kostenanteil: kostenPizzen / zulagePizzen };
}

export function starteZulage() {
  const bild = document.querySelector('.foerdervergleich');
  const regler = bild.querySelector('#gebuehren');
  const text = (id, wert) => { bild.querySelector('#' + id).textContent = wert; };

  function aktualisiere() {
    const kosten = regler.valueAsNumber / 100;
    const { ohne, mit, zulagePizzen, kostenPizzen, kostenanteil } = foerdervergleich(kosten);
    const vorteil = dezimal.format((ohne - mit) * 100);
    regler.style.setProperty('--fuell', regler.valueAsNumber / regler.max * 100 + '%');
    regler.setAttribute('aria-valuetext', prozent(kosten));
    text('gebuehren-satz', prozent(kosten));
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
  }

  regler.addEventListener('input', aktualisiere);
  aktualisiere();
  bild.querySelector('#gebuehren-wahl').hidden = false;
}
