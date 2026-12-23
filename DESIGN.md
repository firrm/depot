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

## Overview

**Creative North Star: "Der Linienplan"**

Auf Weiß treffen drei Linien an einer Pizza zusammen. Jede führt direkt zu einem Ziel. Wer ein Kapitel öffnet, sieht dieselben Strecken als Reihe nummerierter Haltestellen. Der gefüllte Kreis zeigt den Standort.

Im Sparbeispiel wandert ein Teil des heutigen Konsums ins Alter. Im Vergleich zeigt die Pizza, wie viel Kaufkraft die Kosten aufzehren. Im Rechner zeigen Pizzen, wie viel Konsum du von der Ansparphase in die Auszahlungsphase verschiebst.

**Key Characteristics:**

- Drei gleichrangige Einstiege, acht direkt verlinkte Haltestellen.
- Inter Display Bold, dunkle Tinte und offene Flächen.
- Eine Pizza entspricht 10 € heutiger Kaufkraft.

## Colors

Die Palette **Tinte** verbindet dunkle Schrift auf Weiß mit drei gut unterscheidbaren Strecken.

### Primary

- **Tinte** (#073c46) trägt Text, Achsen, Standort, Knöpfe, Kopf und Fuß.
- **Blau** (#106f87) führt durch die Erklärung. Es kennzeichnet Links, Reglerwerte und den Verlauf mit Zulage.

### Secondary

- **Gelb** (#f5b928) führt zum Rechner und markiert Reglergriffe, Zulagen und den gewählten Zeitpunkt.
- **Grün** (#329e65) führt zum Vergleich und zeichnet Kostenbalken sowie das Band ohne Zulage.

### Neutral

- **Papier** (#ffffff) bildet den Grund und die helle Schrift auf Tinte.
- **Schiefer** (#32636d) setzt Quellen, Einheiten und Hilfen zurück. **Linie** (#c7ddda) trennt Zeilen und zeichnet das Raster.
- **Mint** (#dbf2e6) hinterlegt Summen und Auswahl. **Hellgelb** (#ffedba) hebt Zulagen und Hinweise hervor.

### Named Rules

**Die Regel für Portfoliodaten.** Verlustrot und dunkles Gewinngrün bleiben den Portfoliodaten vorbehalten. Verlustrot (#a62232) markiert Werte unter dem realen Konsumverzicht. Gewinngrün (#006746) zeigt im Risikovergleich den Zuwachs an Kaufkraft. Beim Aktienanteil verläuft die Risikoskala von Grün über Gelb zu Rot. „Weniger Risiko“ und „Mehr Risiko“ benennen die Richtung auch ohne Farbe.

## Typography

Inter Display Bold setzt Überschriften und das große Monatsergebnis. Inter Regular und Bold setzen Texte, Tabellen und Reglerwerte mit Tabellenziffern. Beide Familien liegen lokal als WOFF2 vor. Formeln nutzen die Mathematikschrift des Systems.

### Hierarchy

- Die Einstiegsfrage steht auf zwei Zeilen. Bei 390 px Breite misst sie knapp 49 px, ab 60rem gilt die große Variante. Kapitel und Untertitel folgen mit derselben Stärke (700) und etwas mehr Zeilenabstand.
- Zielnamen (700) wachsen ab 60rem auf 2rem. Darunter erklärt eine Zeile in Stärke 400 den nächsten Schritt.
- Ein Vorspann eröffnet das Beispiel. Im Lesetext begrenzen 68ch die Zeile. Hilfen und Legenden bleiben mit 0.9375rem dicht am zugehörigen Wert.

**Die Regel für Zahlen.** Verwende Tabellenziffern und deutsche Zahlenformate. Richte Messwerte rechtsbündig aus und nenne die Einheit am Wert oder direkt bei der Tabelle.

## Layout

Die Seite beginnt einspaltig. Der Plan nutzt bis zu 34rem und reicht auf schmalen Geräten bis zum Rand. Kopf, Kapitel, Navigation und Fuß teilen sich die zentrierte Breite von höchstens 72rem. Zwischen Absätzen liegt 1em, zwischen Kapitelblöcken zunächst 1.75rem.

| Breite | Anpassung |
| --- | --- |
| bis 28rem | Halte messen 2rem, die Stufenwahl setzt 0.875rem große Schrift. |
| bis 34rem | Konditionen stehen untereinander. Im Ergebnis steht der Zeilenname über drei Werten. |
| ab 36rem | Die vier Pizzen des Inflationsbeispiels stehen in einer Reihe. |
| bis 48rem | Je Anbieter stehen Name und Hinweis über drei beschrifteten Messwerten. |
| ab 58rem | Text und Beispiel teilen sich zwei gleiche Spalten mit 5 % Abstand. Der Rechner teilt Eingaben und Ergebnis im Verhältnis 2 zu 3 mit 6 % Abstand. |
| ab 60rem | Frage und Plan stehen nebeneinander (1.1fr und 1fr, 4 % Abstand). Der Fuß wird zweispaltig. |
| über 64rem | Die Kapitelnamen erscheinen unter den Nummern. Auf kleineren Geräten öffnet die aktuelle Kapitelangabe eine beschriftete Übersicht. |

Im Druck beginnt jedes Kapitel auf einer neuen Seite. Die Wege zwischen den Kapiteln entfallen.

## Elevation & Depth

Alles liegt auf einer Ebene. Minte Zeilen, gelbe Markierungen und Trennlinien gliedern die Seite. Transparente Bänder lassen die Verläufe im Diagramm auch bei Überlagerung erkennen.

### Shadow Vocabulary

**Die Fokusregel.** Der einzige Schatten bildet den inneren gelben Fokusring (`0 0 0 3px var(--gelb)`). Außen folgt eine 3px starke Kontur in Tinte mit 3px Abstand.

## Shapes

Kreise markieren Halte, Reglergriffe und Messpunkte. Knöpfe, Tabellen, Eingabefelder und Hinweise sind rechteckig. Feine Linien (1px) trennen Zeilen, stärkere Linien (2px) schließen Tabellenköpfe ab und leiten zum nächsten Kapitel über.

## Components

### Einstieg und Kapitel

Der weiße Kopf zeigt auf der Startseite die unveränderte FiRRM-Marke 07M, in den Kapiteln das Symbol. Beide führen zusammen mit dem Seitentitel zum Einstieg. Über 32rem steht rechts der Monat. Der Linienplan kombiniert eine SVG-Zeichnung mit drei ganzflächig verlinkten Zeilen (mindestens 5.7rem hoch, ab 60rem 6.5rem). Bei Hover und Tastaturfokus füllt sich der Halt in Streckenfarbe und der Text wird unterstrichen.

Im Kapitel unterstreicht die Streckenfarbe den aktiven Bereich (`aria-current="location"`) und den Bereich unter dem Zeiger. Die Halte 1 bis 5 sind blau, 6 gelb, 7 und 8 grün. Hover füllt den Kreis mit Tinte. Der Standort (`aria-current="step"`) trägt zusätzlich eine äußere Kontur und einen fetten Namen.

### Vor und zurück

Der nächste Schritt ist ein dunkler Link mit heller Schrift, bei Hover blau. Der Rückweg bleibt ein Textlink mit umgekehrtem Pfeil und Unterstreichung bei Hover. Beide sind mindestens 3rem hoch. An den Enden führt der Weg zurück zum Einstieg. Beim Kapitelwechsel folgt der Fokus dem Ziel und alle Eingaben bleiben erhalten.

### Kaufkraft und Laufzeit

Blau zeigt heutigen Konsum und Rente. Eine gestrichelte Kontur zeigt den Verzicht, Gelb die spätere Anlage. Bei „Mit Sparen“ zeichnet sich der Pfeil in 550 ms. Nach 200 ms blendet die Grafik den Ertrag über 350 ms ein. Bei reduzierter Bewegung steht das Ergebnis sofort da.

„Selbst testen“ übernimmt die 5 € aus „Mit Sparen“. Die voreingestellte nominale Rendite von rund 4,90 % verdoppelt deren Kaufkraft in 30 Jahren im Beispiel. Der Zeitregler verschiebt den gelben Punkt auf der blauen Kurve und aktualisiert den Ergebnissatz. Im Inflationsbeispiel bleibt der Durchmesser gleich. Die sichtbaren Pizzastücke zeigen die verbleibende Kaufkraft. Eine gestrichelte Kontur markiert die fehlenden Stücke.

### Rendite und Risiko

Alle drei Anlagen teilen eine Skala in Pizzen vor persönlichen Steuern. Die gestrichelte Linie markiert die reale Einzahlung. Offene Kreise zeigen das 10. und 90. Perzentil, ein gefüllter Punkt den Median. Beim Wechsel des Verlaufs wandert die Pizza in 440 ms zum gewählten Wert. Bei reduzierter Bewegung springt sie direkt dorthin. Bis 23rem bleiben drei Skalenwerte sichtbar. Die Tabelle lässt sich aufklappen. Schalter und Tabelle verwenden dieselben Gesichter und Szenarionamen wie der Rechner. Die hellgelbe Spalte folgt der Auswahl im jeweiligen Kapitel.

Das μ-σ-Diagramm unter „Weitere Details“ zeigt nominale Jahreswerte. Der gelbe Punkt folgt dem Regler für den Aktienanteil. Die horizontale Achse misst die Standardabweichung, die vertikale die erwartete Rendite.

### Steuern

Von einer Pizza führen zwei Linien zum Vorsorgedepot (4a, blau) und zum normalen Depot (4b, grau gestrichelt). Dieselben Linien zeigen die Kaufkraft nach Steuern. Der gelbe Punkt markiert den Schnittpunkt. Die drei Regler verändern das Beispiel unabhängig vom Rechner.

### Depot und Zulage

„Zulage“ verbindet die Jahresrechnung mit dem Renditevergleich. Der Kostenregler verschiebt auch den Schnittpunkt des Sparplans. Förderregeln und Depotauszug lassen sich einzeln aufklappen. Der Auszug folgt den Eingaben im Rechner. Beispiel und Rechner teilen sich Aktienquote und Kostenplan. Dieselbe Quote bestimmt die erwartete Rendite und die gewichteten Fondskosten. Im Lehrbeispiel bleiben 150 € monatlich und 30 Jahre Laufzeit fest.

### Eingaben

Über dem Regler stehen links die Frage und rechts der blaue Wert. Der gelbe Griff mit dunklem Rand läuft auf einer 0.4rem starken Spur innerhalb einer 2.75rem hohen Bedienfläche. Der blaue Abschnitt folgt dem Wert. Im Rechner startet die Berechnung 150 ms nach der letzten Eingabe.

Die Stufenwahl verbindet gleich breite Radiofelder. Hover tönt ein Feld mintfarben, die aktive Stufe erscheint hell auf Tinte. Für Kinder und Restjahre dienen native Auswahllisten, für die Altersfrage ein Kontrollkästchen. Passt das angegebene Alter nicht zur Auszahlung mit 67, erklärt ein Hinweis den Konflikt. Ein Knopf setzt die Laufzeit auf 43 Jahre. Direkt bei der Altersfrage steht, wie die Laufzeit den Bonus beeinflusst.

### Ergebnisse und Diagramm

Direkt unter der Sparrate steht die auf einen Monat umgerechnete Zulage des ersten Jahres. Für jedes Ende eines Kindergeldanspruchs innerhalb der Sparzeit zeigen Text und Statusmeldung die neue Monatszulage mit Jahr. Der einmalige Bonus steht separat. Die wählbaren Marken bei 10 €, 30 € und 150 € sitzen am Regler. Die unterstrichenen Beträge bieten mindestens 44 Pixel hohe Bedienflächen. Ihre Position folgt dem Mittelpunkt des Griffs. Gelb markiert den gewählten Schwellenwert. Die Laufzeit nennt auch das erste Auszahlungsjahr.

Der Risikoregler rastet bei fünf Aktienanteilen ein. Über der Farbspur steht die Aktienquote, darunter die Aufteilung in Aktien und Anleihen oder Geldmarkt. Die Spanne der monatlichen Nettoauszahlungen steht direkt unter der mittleren Auszahlung.

Über der Kurve steht die monatliche Auszahlung nach Steuer in heutiger Kaufkraft. Darunter folgen die Spanne für acht von zehn Simulationen, das Nettokapital bei Rentenbeginn, sein Unterschied zum normalen Depot bei gleichem Verzicht und die Dauer des Auszahlplans. Der Vergleich bleibt beim mittleren Verlauf. Das Diagramm nennt das letzte Sparjahr und das erste Auszahlungsjahr. Auf schmalen Bildschirmen folgen Auszahlung und Kurve direkt auf Sparrate und Laufzeit. Kosten, Steuern und Inflation stehen über den Familienangaben und sind zunächst aufgeklappt. Mobil begleitet eine kompakte Zeile mit Nettozahlung und Spanne die weiteren Regler. Der Pizzavergleich folgt dort unter den Eingaben. Am Desktop bleibt die Nettozahlung beim Scrollen in einer Kurzfassung sichtbar. Auf großen Bildschirmen stehen Verteilung und Tabelle nebeneinander unter beiden Spalten. Nach dem Zurücksetzen stellt „Rückgängig“ alle Eingaben samt Anbieterwahl bis zur nächsten Eingabe wieder her.

Unter der Kurve zeigt die Pizzagrafik den Konsum pro Tag oder Woche. Im schmalen SVG mit 480 Einheiten Breite verwenden die Phasen und der Pfeil 21 Einheiten Schriftgröße, die Balkentitel 19. Wie in Kapitel 1 reicht das Gehalt im Beispiel für zwei Pizzen am Tag, die Rente für eine halbe. Der Eigenbeitrag abzüglich Erstattung mindert den heutigen Konsum, die mittlere Nettoauszahlung ergänzt die Rente. Beide Balken nutzen denselben Maßstab und zeigen unter der Achse weitere Ausgaben. Für die Umrechnung hat jeder Monat 30 Tage. Über zwölf Pizzen pro Abschnitt steht eine Pizza mit Multiplikator für die Menge.

Die Szenarien ordnen 2.000 simulierte Depotwerte nach Steuer von klein nach groß. Jedes der zehn Felder umfasst 200 Ergebnisse. Die Höhe zeigt das Kapital, die horizontale Position den Rang. Der gelbe Punkt markiert die Auswahl. Die Anteile unterhalb und oberhalb der Auswahl stehen in Prozent unter der Grafik.

„Schlecht“, „Mittel“ und „Gut“ wechseln zwischen dem 10., 50. und 90. Perzentil. Gesichter mit unterschiedlichem Ausdruck begleiten die Begriffe im Schalter und in der Tabelle. Im aktiven Schalter erscheint das Gesicht gelb. Die Auswahl aktualisiert die Monatszahlung im Szenario, den Übergang von brutto zu netto und den Vergleich mit dem Sparplan ohne Zulage. Die gewählte Spalte erscheint hellgelb. Die Hauptauszahlung über der Depotkurve zeigt weiterhin den mittleren Verlauf.

Die Tabelle zeigt die Kaufkraft bei Rentenbeginn nach Steuer. Unter „schlecht“, „mittel“ und „gut“ stehen das 10., 50. und 90. Perzentil. Die Depotzeile liegt auf Mint. Liegt der Wert unter dem realen Konsumverzicht, ergänzt der Rechner die Zahl um „Verlust“.

Der Verlauf zeigt reale Werte vor Steuer. Die blaue Linie zeigt den Median des Vorsorgedepots. Die gestrichelte petrolfarbene Linie zeigt den Median des Sparplans ohne Zulage. Ihre Bänder reichen vom 10. bis zum 90. Perzentil (16 % und 13 % Deckkraft). Die gepunktete Linie in Schiefer zeigt den kumulierten Konsumverzicht. Legende und Textalternative ergänzen die Grafik.

### Anbietervergleich und Hinweise

Der grüne Balken zeigt Gebühren und entgangene Erträge vor Steuer, die gelbe Marke den Wert der Zulagen. Beträge unter einer Pizza erscheinen in Euro und Cent. Positive Anteile unter einem Prozent erscheinen als „< 1 %“. Bei Hover und Auswahl wird der unterstrichene Anbietername dunkler. Die Auswahl (`aria-pressed`) hinterlegt die Zeile mintfarben und übernimmt den Kostenplan in den Rechner. Im Vergleich und an beiden Kostenreglern stehen Aktionszeitraum und Folgesatz in getrennten Zeilen. Wer den Kostenregler bewegt, löst die Auswahl. Abwählen in der Liste stellt den zuvor eingestellten Satz wieder her. Fehlen Zulagen, entfallen gelbe Marke und Anteilsspalte. Die Quellen stehen an jedem Angebot und als direkt verlinkte Liste unter der Methodik. Die Vergleichsbasis nennt Inflation und erwartete Bruttorendite. Die Legende nennt den Pizzakurs, die Zeilen ergänzen Pizzabeträge um heutige Euro.

Der volle Vergleich setzt acht bestätigte Angebote aus mindestens drei Typen und mindestens einen Versicherer in der Übersicht voraus. Angekündigte Angebote stehen in Schiefer ohne berechnete Werte. Ein hellgelber Hinweis kennzeichnet den Ladevorgang, Fehler und abgelaufene Prüffristen gemäß PRODUCT.md. Bei Ladefehlern lädt ein Knopf nur die Anbieterdaten erneut. Die Eingaben bleiben erhalten. Quellen und Stand bleiben beim Vergleich. Über der Liste stehen die Auswahlkriterien im Aufklapptext und der Hinweis zur fehlenden Empfehlung.

### Weitere Details

Ein natives Aufklappelement zwischen zwei feinen Linien hält Formeln und Vorlesungshinweise beim Beispiel. Die Zusammenfassung hat oben und unten je 1rem Platz und wird bei Hover blau. Im offenen Abschnitt gilt die Breite der Lesespalte.

## Do's and Don'ts

### Do:

- **Do** zeige den Standort mit Nummer, Füllung und Kontur.
- **Do** verbinde jede Grafik mit Einheit und Textalternative.
- **Do** unterscheide die drei Verläufe auch durch ihre Strichart.

### Don't:

- **Don't** verwende Verlustrot oder Gewinngrün für Navigation, Kosten, Status oder Fehlermeldungen.
- **Don't** trenne zusammengehörige Werte durch schwebende Karten.
- **Don't** kennzeichne Anbieter mit Logos, Siegeln oder Siegerplätzen.
