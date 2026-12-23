---
name: Das Vorsorgedepot
description: Ein Linienplan verbindet Erklärung, Rechner und Anbietervergleich. Die Pizza misst heutige Kaufkraft.
colors:
  tinte: "#073c46"
  blau: "#106f87"
  gelb: "#f5b928"
  gruen: "#329e65"
  papier: "#ffffff"
  sekundaer: "#32636d"
  linie: "#c7ddda"
  hell: "#dbf2e6"
  marker: "#ffedba"
  verlust: "#a62232"
  gewinn: "#006746"
typography:
  display:
    fontFamily: "Inter Display, Inter, Arial, sans-serif"
    fontSize: "clamp(2.35rem, 12.5vw, 4rem)"
    fontWeight: 700
    lineHeight: 0.99
    letterSpacing: "-0.04em"
  display-gross:
    fontFamily: "Inter Display, Inter, Arial, sans-serif"
    fontSize: "clamp(3.75rem, 6.45vw, 5.125rem)"
    fontWeight: 700
    lineHeight: 0.99
    letterSpacing: "-0.04em"
  headline:
    fontFamily: "Inter Display, Inter, Arial, sans-serif"
    fontSize: "clamp(2.15rem, 4.4vw, 3.625rem)"
    fontWeight: 700
    lineHeight: 1.02
    letterSpacing: "-0.035em"
  title:
    fontFamily: "Inter Display, Inter, Arial, sans-serif"
    fontSize: "clamp(1.75rem, 3.2vw, 2.625rem)"
    fontWeight: 700
    lineHeight: 1.02
    letterSpacing: "-0.035em"
  ziel:
    fontFamily: "Inter Display, Inter, Arial, sans-serif"
    fontSize: "1.7rem"
    fontWeight: 700
    lineHeight: 1.18
    letterSpacing: "-0.025em"
  body:
    fontFamily: "Inter, Arial, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.55
  vorspann:
    fontFamily: "Inter, Arial, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 400
    lineHeight: 1.42
  label:
    fontFamily: "Inter, Arial, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.45
  zahl:
    fontFamily: "Inter, Arial, sans-serif"
    fontSize: "1rem"
    fontWeight: 700
  formel:
    fontFamily: "math, serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.7
rounded:
  rund: "50%"
spacing:
  rand: "clamp(1rem, 5.65vw, 4rem)"
  breite: "72rem"
  lesespalte: "68ch"
  absatz: "1em"
  seite: "1.75rem"
  feld: "1.1rem"
components:
  linienplan:
    textColor: "{colors.tinte}"
    typography: "{typography.ziel}"
    padding: "0.8rem 5.65% 0.8rem 23.85%"
  halt:
    backgroundColor: "{colors.papier}"
    textColor: "{colors.tinte}"
    rounded: "{rounded.rund}"
    size: "2.25rem"
  halt-aktiv:
    backgroundColor: "{colors.tinte}"
    textColor: "{colors.papier}"
  knopf:
    backgroundColor: "{colors.tinte}"
    textColor: "{colors.papier}"
    padding: "0.8rem 1rem"
  knopf-hover:
    backgroundColor: "{colors.blau}"
  zurueck:
    textColor: "{colors.tinte}"
  regler:
    textColor: "{colors.blau}"
    typography: "{typography.zahl}"
  stufenwahl:
    textColor: "{colors.tinte}"
    padding: "0.5rem 0.1rem"
  stufenwahl-aktiv:
    textColor: "{colors.papier}"
    backgroundColor: "{colors.tinte}"
  auswahl:
    backgroundColor: "{colors.papier}"
    padding: "0.55rem"
  buchung:
    textColor: "{colors.tinte}"
    padding: "0.8rem 0.35rem"
  anbieter-wahl:
    textColor: "{colors.blau}"
    padding: "0.55rem 0"
  hinweis:
    backgroundColor: "{colors.marker}"
    textColor: "{colors.tinte}"
    padding: "1rem"
  studi:
    textColor: "{colors.tinte}"
    padding: "1rem 0"
---

# Design System: Das Vorsorgedepot

<!-- impeccable:design-map -->
Name: Das Vorsorgedepot
Colors: primary: tinte #073c46; secondary: gelb #f5b928; tertiary: verlust #a62232; neutral: papier #ffffff; primary: blau #106f87; secondary: gruen #329e65; tertiary: gewinn #006746 (+4 more in the sidecar)
Fonts: Inter Display (display, display-gross, headline, title, ziel); Inter (body, vorspann, label, zahl); math (formel)
Type sizes: display clamp(2.35rem, 12.5vw, 4rem), display-gross clamp(3.75rem, 6.45vw, 5.125rem), headline clamp(2.15rem, 4.4vw, 3.625rem), title clamp(1.75rem, 3.2vw, 2.625rem), ziel 1.7rem (+5 more in the frontmatter)
Spacing: rand clamp(1rem, 5.65vw, 4rem), breite 72rem, lesespalte 68ch, absatz 1em, seite 1.75rem, feld 1.1rem
Radius: rund 50%
North Star: "Der Linienplan"
Don't:
- Don't verwende Verlustrot oder Gewinngrün für Navigation, Kosten, Status oder Fehlermeldungen.
- Don't trenne zusammengehörige Werte durch schwebende Karten.
- Don't kennzeichne Anbieter mit Logos, Siegeln oder Siegerplätzen.
Do:
- Do zeige den Standort mit Nummer, Füllung und Kontur.
- Do verbinde jede Grafik mit Einheit und Textalternative.
- Do unterscheide die drei Verläufe auch durch ihre Strichart.
Components (19): Einstieg und Kapitel, Vor und zurück, Kaufkraft und Laufzeit, Rendite und Risiko, Steuern, Depot und Zulage, Eingaben, Ergebnisse und Diagramm, Anbietervergleich und Hinweise, Weitere Details, Linienplan, Kapitel und Standort, Selbst rechnen, Rückweg, Regler, Stufenwahl, Kinder mit Kindergeld, Depotentwicklung, Anbieter wählen
Full: .impeccable/design-full.md (read a section when you need its detail)
