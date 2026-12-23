function klasse(wert, breite, grenze) {
  if (wert >= grenze) return grenze + '+';
  const start = Math.floor(wert / breite) * breite;
  return start + '–' + (start + breite - 1);
}

// Nur die freigegebenen Modellwerte gruppieren.
export function rechenklassen(e, vorgabe, monat, anbieter) {
  const felder = ['sparrateMonat', 'jahre', 'aktienquote', 'inflation', 'kosten',
    'kinder', 'steuerHeute', 'steuerAlter'];
  const abweichend = felder.filter(feld => e[feld] !== vorgabe[feld]);
  if (anbieter) abweichend.push('anbieter');
  return {
    sparrate: klasse(e.sparrateMonat, 50, 250),
    laufzeit: klasse(e.jahre, 5, 40),
    aktienProzent: Math.round(e.aktienquote * 100),
    inflationProzent: Math.round(e.inflation * 1000) / 10,
    kostenBasispunkte: Math.round(e.kosten * 10000),
    kinder: e.kinder < 2 ? String(e.kinder) : '2+',
    steuerHeute: klasse(Math.round(e.steuerHeute * 100), 10, 40),
    steuerAlter: klasse(Math.round(e.steuerAlter * 100), 10, 40),
    anbieter: anbieter ?? 'Eigene Kosten',
    nettoMonat: klasse(monat, 100, 1000),
    abweichend: abweichend.join(',') || 'keine',
  };
}
