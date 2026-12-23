// §§ 84–86 EStG ab 2027
// https://www.recht.bund.de/bgbl/1/2026/156/regelungstext.pdf?__blob=publicationFile#page=4
// https://www.bundesfinanzministerium.de/Content/DE/FAQ/reform-der-privaten-altersvorsorge.html
export const FOERDERUNG = {
  mindest: 120,
  stufe1: { bis: 360, satz: 0.5 },
  stufe2: { bis: 1800, satz: 0.25 },
  kindBis: 300,
  bonus: 200,
  gefoerdertBis: 1800,
  hoechstEinzahlung: 6840,
  kostendeckel: 0.01,
};

// Zulagen eines Beitragsjahres in Euro
export function zulage({ eigenbeitrag, kinder = 0, bonus = false }) {
  const f = FOERDERUNG;
  if (eigenbeitrag < f.mindest) return { grund: 0, kind: 0, bonus: 0, summe: 0 };
  const grund =
    f.stufe1.satz * Math.min(eigenbeitrag, f.stufe1.bis) +
    f.stufe2.satz * Math.max(0, Math.min(eigenbeitrag, f.stufe2.bis) - f.stufe1.bis);
  const kind = kinder * Math.min(eigenbeitrag, f.kindBis);
  const b = bonus ? f.bonus : 0;
  return { grund, kind, bonus: b, summe: grund + kind + b };
}
