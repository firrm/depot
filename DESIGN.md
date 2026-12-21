---
name: Das Vorsorgedepot
description: Ein aufgeschlagenes Sparbuch, das rechnet – erklärt, gerechnet, verglichen, in Pizzen.
colors:
  einband: "#1f5c3f"
  einband-tief: "#153f2b"
  einband-hell: "#d6e6d8"
  seite: "#eef3ea"
  seite-tief: "#dfe9da"
  papier: "#fbfcf8"
  linie: "rgb(31 92 63 / .28)"
  tinte: "#161616"
  tinte-weich: "#3a4a40"
  stempel: "#5a2ca0"
  rot: "#c4281a"
  gelb: "#f2b705"
  gelb-hell: "#ffe48a"
typography:
  display:
    fontFamily: "Archivo, Arial Narrow, sans-serif"
    fontSize: "clamp(2.4rem, 8vw, 5.4rem)"
    fontWeight: 800
    lineHeight: 0.9
    letterSpacing: "-0.02em"
    fontVariation: "'wdth' 125"
  headline:
    fontFamily: "Archivo, Arial Narrow, sans-serif"
    fontSize: "clamp(1.9rem, 4.2vw, 3.1rem)"
    fontWeight: 800
    lineHeight: 1.02
    letterSpacing: "-0.01em"
    fontVariation: "'wdth' 112"
  headline-gross:
    fontFamily: "Archivo, Arial Narrow, sans-serif"
    fontSize: "clamp(2.2rem, 5vw, 4rem)"
    fontWeight: 800
    lineHeight: 1.02
    letterSpacing: "-0.01em"
    fontVariation: "'wdth' 112"
  title:
    fontFamily: "Archivo, Arial Narrow, sans-serif"
    fontSize: "0.95rem"
    fontWeight: 800
    lineHeight: 1.2
    fontVariation: "'wdth' 112"
  body:
    fontFamily: "Source Serif 4, Georgia, serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.6
  body-vorspann:
    fontFamily: "Source Serif 4, Georgia, serif"
    fontSize: "clamp(1.15rem, 2vw, 1.35rem)"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Archivo, Arial Narrow, sans-serif"
    fontSize: "0.85rem"
    fontWeight: 500
    lineHeight: 1.4
  label-spalte:
    fontFamily: "Archivo, Arial Narrow, sans-serif"
    fontSize: "0.72rem"
    fontWeight: 800
    letterSpacing: "0.12em"
    fontVariation: "'wdth' 112"
  zahl:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: "0.95rem"
    fontWeight: 700
    fontFeature: "'tnum' 1"
rounded:
  spur: "2px"
  klein: "4px"
  mittel: "6px"
  pille: "999px"
  rund: "50%"
spacing:
  rand: "clamp(1.25rem, 5vw, 4.5rem)"
  takt: "clamp(3.5rem, 8vw, 7rem)"
  mass: "66ch"
  spalte: "2.5rem"
components:
  knopf:
    backgroundColor: "{colors.einband}"
    textColor: "{colors.papier}"
    typography: "{typography.title}"
    rounded: "{rounded.pille}"
    padding: "0.9rem 1.5rem"
  knopf-hover:
    backgroundColor: "{colors.einband-tief}"
    textColor: "{colors.papier}"
  register-reiter:
    backgroundColor: "rgb(255 255 255 / .06)"
    textColor: "{colors.seite}"
    rounded: "0 0 6px 6px"
    padding: "0.7rem 0.95rem 0.65rem"
  register-reiter-aktiv:
    backgroundColor: "{colors.seite}"
    textColor: "{colors.einband}"
  posten:
    textColor: "{colors.stempel}"
    typography: "{typography.zahl}"
    rounded: "{rounded.rund}"
    size: "2.6rem"
  stempel:
    textColor: "{colors.stempel}"
    rounded: "{rounded.mittel}"
    padding: "0.55rem 1rem 0.5rem"
  buchung-kopf:
    backgroundColor: "{colors.papier}"
    textColor: "{colors.einband}"
    typography: "{typography.label-spalte}"
    padding: "0.6rem 0.8rem"
  buchung-zelle:
    backgroundColor: "{colors.papier}"
    textColor: "{colors.tinte}"
    typography: "{typography.zahl}"
    padding: "0.55rem 0.8rem"
  studi-kasten:
    backgroundColor: "{colors.papier}"
    textColor: "{colors.stempel}"
    rounded: "{rounded.mittel}"
    padding: "0.85rem 1.1rem"
  eingaben:
    backgroundColor: "{colors.papier}"
    rounded: "{rounded.mittel}"
    padding: "1.5rem"
  stufenwahl-aktiv:
    backgroundColor: "{colors.einband}"
    textColor: "{colors.papier}"
    padding: "0.55rem 0"
  huerde-mit:
    backgroundColor: "{colors.einband}"
    textColor: "{colors.papier}"
    rounded: "{rounded.klein}"
    padding: "0.9rem 1.2rem"
---

# Design System: Das Vorsorgedepot

## Overview

**Creative North Star: "Das Sparbuch"**

Die Seite ist ein aufgeschlagenes Sparbuch, das rechnet. Ein leinengrüner Einband trägt Kopf und Fuß als volle Flächen, dazwischen liegen blassgrüne Seiten mit feinem Guilloche-Sicherheitsmuster. Jede Zahl steht in einer Buchungsspalte mit Linien, jede Prüfung ist ein schräg gesetzter violetter Stempel, jeder Abschnitt ein gestempelter Posten mit Nummer. Die Währung ist die Pizza zu 10 € heutiger Kaufkraft; sie taucht als Illustration, als Achsenbeschriftung und als Einheit hinter jeder Zahl auf.

Die Stimmung ist „peppig, aber amtlich“: gestreckte, schwere Groteskschrift in Versalien für den Titel, ein Lese-Serif für den Fließtext, eine Buchungs-Mono ausschließlich für Zahlen. Die Fläche bleibt flach; Tiefe entsteht aus Tonstufen (Einband, Seite, Papier) und Linien, nicht aus Schatten. Ein einziger Abschnitt (die Zulage) kippt komplett ins Gelb, weil dort der Staat drauflegt.

Abgelehnt ist ausdrücklich der Ratgeber- und Vergleichsportal-Standard: weiße Karten, blauer Akzent, Schatten, Testsieger-Badges, Sterne, Prägeeffekte.

**Key Characteristics:**
- Einband-Grün als volle Fläche für Kopf, Register und Fuß, mit gewebter Leinentextur.
- Seiten in Guilloche-Grün, Inhalte auf Papierweiß in grün gerahmten Kästen.
- Zahlen immer in JetBrains Mono mit Tabellenziffern, Wörter nie.
- Stempelviolett als Material (Posten, Stempel, Studierenden-Kästen, Fokus), nicht als Dekorakzent.
- Rot nur für Kaufkraftverlust und Kosten, Gelb nur für die Zulage.
- Bewegung nur als Folge einer Rechnung: Stempel drückt, Buchungszeilen laufen nach.

## Colors

Grün auf Grün mit drei harten Signalfarben, jede mit genau einer Bedeutung.

### Primary
- **Leinen-Einband** (einband): Kopf- und Fußfläche, Rahmen aller Buchungstabellen, Rechnerkästen und Grafik, primärer Knopf, gewählte Stufe im Segmentschalter, Medianlinie und Band des Vorsorgedepots in der Grafik, Linkfarbe auf der Seite.
- **Einband tief** (einband-tief): Knopf-Hover, Trennlinie zwischen Titelblock und Register.
- **Einband hell** (einband-hell): Sekundärtext auf dem Einband (Ausgabezeile, Fußtext), Hervorhebung der gewählten Anbieterzeile.

### Secondary
- **Stempelviolett** (stempel): das Prüf- und Verweis-Material. Posten-Nummern, Stempel, Merkposten-Zähler, Rahmen und Titel der Studierenden-Kästen, Vorlesungsverweis, Link-Hover, Fokusring, Textcursor, aktive Registernummer. Violett steht nie als Flächenfarbe hinter Text (Ausnahme: der Formelgrund mit 6 % Deckkraft).

### Tertiary
- **Zulagen-Gelb** (gelb): alles, was der Staat drauflegt. Vollfläche der Zulagen-Seite (Posten 5), Textmarker, Reglerknopf, Zulagen-Strich im Anbieter-Balken, Trennpunkte der Ausgabezeile, Textauswahl, Sprunglink.
- **Gelb hell** (gelb-hell): Marker der Zulagen-Spalte in Buchungstabellen, Links und Registernummern auf dem Einband.
- **Tomatenrot** (rot): ausschließlich Verlust. Geschrumpfte Kaufkraft, Kostenbalken im Kontobuch, Hürde „mit Kosten“, eingezahlt-Linie der Grafik, veraltetes Datenstandsdatum, gestrichelter Rahmen von Hinweisen.

### Neutral
- **Seite** (seite): Seitengrund unter dem Guilloche-Muster; Text auf dem Einband.
- **Seite tief** (seite-tief): Reglerspur, Balkenskala, Scrollbar-Spur.
- **Papier** (papier): Grund aller Kästen (Buchung, Eingaben, Bon, Studi, Grafik, Hürden), Titelfarbe auf dem Einband.
- **Linie** (linie): Tabellenzeilen, Abschnittsgrenzen, Pünktchenführung der Konditionen, Achsenlinien.
- **Tinte** (tinte): Fließtext und Überschriften.
- **Tinte weich** (tinte-weich): Bildunterschriften, Quellen, Feldhilfen, Achsentexte, ausgegraute angekündigte Anbieter.

### Named Rules
**Die Ein-Bedeutungs-Regel.** Gelb heißt Zulage, Rot heißt Verlust, Violett heißt geprüft oder verwiesen. Eine Farbe, die inhaltlich etwas anderes markieren soll, gibt es in diesem System nicht. Gelb erscheint daneben nur in Bedienhilfen ohne Inhaltsaussage: Textauswahl, Sprunglink, Reglerdaumen, Fokusring auf dem Einband.

**Die Gelbe-Seite-Regel.** Genau ein Abschnitt pro Seite darf vollflächig gelb sein: der, in dem der Staat drauflegt. Auf Gelb werden Posten und Links tintenschwarz, Marker papierweiß.

**Die Pizza-ist-Illustration-Regel.** Die Pizza-Symbole tragen eigene Illustrationsfarben (Teig, Sauce, Käse, Basilikum); deren Rot ist Sauce, kein Verlustsignal, und wird nie als UI-Farbe übernommen.

## Typography

**Display Font:** Archivo (variabel, Gewicht 100–900, Breite 75–125 %), Fallback Arial Narrow
**Body Font:** Source Serif 4 (variabel, mit Kursiv, optische Größen automatisch), Fallback Georgia
**Label/Mono Font:** JetBrains Mono, Fallback ui-monospace, nur für Zahlen

**Character:** Eine gestreckte, schwere Grotesk wie auf einem Sparbuchdeckel trifft eine ruhige Lese-Serif; die Mono ist die Buchungsmaschine. Alle drei Schriften liegen selbst gehostet als woff2 (SIL OFL) im Projekt, keine CDNs.

### Hierarchy
- **Display** (Titel im Einband): Versalien, Breite 125 %, 800. Mobil (≤30rem) fest 2.15rem.
- **Headline** (Posten-Überschriften): Breite 112 %, 800, `text-wrap: balance`, Silbentrennung an. Die Auftaktfrage nutzt die größere Variante.
- **Title** (Tabellenköpfe in Kästen, Konditionsbegriffe, Hürden, Feldbeschriftungen, Studi-Summary): Archivo 800, Breite 105–112 %, 0.95–1.1rem.
- **Body** (Fließtext): Source Serif 4 400, Lesespalte max. 66ch; Vorspann größer. Kursiv nur für Fachbegriffe und Formelvariablen.
- **Label** (Bildunterschriften, Quellen, Ausgabezeile, Einheiten, Legenden): Archivo 500, 0.76–0.88rem, Tinte weich.
- **Spaltenkopf** (Buchungstabellen): Archivo 800, Breite 112 %, Versalien, 0.12em Sperrung; mobil 0.05em und kleiner.
- **Zahl** (Beträge, Prozente, Jahre, Posten-Nummern, Reglerwerte, Achsen): JetBrains Mono 400–700, Tabellenziffern, deutsche Zahlenformate.

### Named Rules
**Die Nur-Ziffern-Regel.** JetBrains Mono setzt Zahlen und ihre Zeichen (€, %, ±), nie Wortgruppen. Folgt einer Zahl ein Wort („Prozentpunkte“, „Pizzen im Monat“), wechselt das Wort zurück in Archivo.

**Die Breitenachsen-Regel.** Hierarchie in Archivo entsteht über `font-stretch` (100/105/112/118/125 %) zusammen mit dem Gewicht, nicht über weitere Familien. Je wichtiger, desto breiter.

## Layout

Einspaltig von 360 px aufwärts (mobil zuerst). Seitenrand `rand` und Abschnittstakt `takt` sind fluid; jeder Abschnitt ist eine „Seite“ mit Guilloche-Grund und unterer Linie.

- **Ab 64rem:** Posten-Nummer bekommt eine eigene 5rem-Randspalte links, Inhalt in Spalte 2. Auftakt zweispaltig (Lesetext 1.15fr, Buchungsauszug 1fr). Rechner zweispaltig: Eingaben 18–25rem und klebend (`sticky`, 1rem), Ergebnis rechts.
- **Ab 68.75rem (rechte Seite):** Abschnitte mit einer Abbildung oder Konditionsliste öffnen eine dritte Spalte (0.85fr, 3rem Abstand); die Abbildung steht dort über die ersten fünf Zeilen, 4.2rem nach unten versetzt wie eine gegenüberliegende Buchseite. Konditionen verlieren dann die Pünktchenführung und stapeln Begriff über Wert.
- **Ab 48rem:** Konditionen als Zeile mit 13rem Begriffsspalte und Pünktchenführung.
- **Ab 40rem:** Kaufkraft-Schwund in vier statt zwei Spalten.
- **Bis 40rem:** Das Kontobuch der Anbieter verliert den Tabellenkopf und wird zu Zeilenkarten im Raster (Name über volle Breite, Kosten links, Zulagenanteil rechts mit Zusatz „der Zulage“, Pizzenwert mit Balken über volle Breite).
- **Bis 30rem:** Buchungstabellen verdichten Schrift und Zellabstand; die Ergebnistabelle wird `table-layout: fixed` mit 34 % Kopfspalte; die Ausgabezeile stapelt ohne Trennpunkte; Register-Reiter und Kästen werden kompakter.
- **Druck:** Register, Eingaben und Knopf entfallen, Guilloche aus.

## Elevation & Depth

Flach. Tiefe entsteht aus der Tonfolge Einband → Seite → Papier, aus 2px-Rahmen in Einband-Grün und aus Linien, nicht aus Schatten. Die Einband-Fläche trägt eine gewebte Leinentextur aus zwei feinen Streifenverläufen, die Seiten ein grünes Guilloche-Muster mit 7,5 % Deckkraft; beides ist Material, kein Relief.

### Shadow Vocabulary
- **Knopf** (`box-shadow: 0 6px 14px -6px rgb(21 63 43 / .55)`): nur am primären Knopf „Selbst rechnen“.
- **Reglerknopf** (`box-shadow: 0 2px 5px rgb(21 63 43 / .35)`): nur am Daumen der Schieberegler.

### Named Rules
**Die Kein-Relief-Regel.** Außer den zwei greifbaren Bedienelementen oben bekommt nichts einen Schatten, keine Karte, keine Tabelle, kein Stempel. Keine Prägung, kein Emboss, keine Innenschatten.

## Shapes

Rechteckig mit leicht gebrochenen Ecken: Kästen und Stempel 6px, Formeln, Auswahlfeld und Hürden 4px, Spuren und Balken 2px. Rund sind nur Dinge, die gestempelt oder gegriffen werden: Posten-Nummern und Merkposten-Zähler als Kreise (um −8° gedreht), Reglerdaumen, der Pillen-Knopf. Register-Reiter hängen am Einband und sind nur unten gerundet. Linien sind Buchhaltungslinien: 2px Rahmen, 1px Zeilen, 3px Doppellinie über Summen, gepunktete Führungen, gestrichelte Linien für Unbestätigtes.

## Components

### Einband (Kopf und Fuß)
Volle Einband-Fläche mit Leinentextur. Kopf: Titel in Papierweiß, darunter die Ausgabezeile (Ausgabe · Gültigkeit · Währung) mit gelben Trennpunkten; Fuß: Lesespalte in Einband-hell, Hervorhebungen papierweiß. Links auf dem Einband in Gelb-hell, Hover weiß, Fokusring gelb.

### Register
Horizontale, waagrecht scrollbare Sprungleiste unter dem Titel, abgetrennt durch eine 2px-Linie in Einband-tief. Jeder Reiter: Nummer in Mono (Gelb-hell) plus Wort in Archivo 500 auf 6 % Weiß. Hover und aktueller Abschnitt: Reiter wird seitenfarben, Text grün, Nummer violett – der Reiter „zieht“ die Seite hoch.

### Posten
Abschnittsnummer als violetter Kreisstempel (2px Rand, Mono 700, −8° gedreht), ab 64rem 3.6rem groß in der Randspalte. Dieselbe Form zählt die Merkposten am Ende. Auf der gelben Seite tintenschwarz.

### Buchung (Tabellen)
Papiergrund, 2px Einband-Rahmen, Kopfzeile in Spaltenkopf-Schrift mit 2px Unterlinie, Zahlen rechtsbündig in Mono, Zebra mit 3,5 % Grün, Zulagen-Zellen mit gelb-hellem Marker (18–82 % Höhe), Auslassungszeile „…“ zentriert, Summenzeile fett mit 3px Doppellinie. Die Ergebnistabelle im Rechner verzichtet auf Rahmen und Zebra und hebt die Vorsorgedepot-Zeile grün hervor.

### Kontobuch (Anbietervergleich)
Eine Buchungstabelle mit Anbieter als Zeilenkopf: Name als unterstrichener Textknopf (Archivo 800, grün, Hover violett), darunter Typ und Hinweis. Spalten: dauerhafte Kosten, Kosten über die Laufzeit in Pizzen mit rotem Balken auf seite-tiefer Skala und einem gelben 3px-Strich (schwarz umrandet) an der Höhe der Zulagen, Anteil der Zulage. Gewählte Zeile in Einband-hell. Angekündigte, unbestätigte Anbieter folgen nach einem Zwischenkopf mit Doppellinie, gestrichelten Zeilenlinien und weicher Tinte, ohne Zahlen.

### Stempel
Violetter Rahmenstempel (3px, 6px Ecken) in breiter Archivo-Versal-Schrift, −7° gedreht, `mix-blend-mode: multiply`, 88 % Deckkraft, mit Rauschmaske für ungleichmäßigen Farbauftrag; Datum oder Einheit in Mono darunter. Kleine Variante sitzt auf der Oberkante des Ergebnis-Bons mit Papiergrund. **Druck:** Nach jeder Neuberechnung fällt der Stempel in 0.55s aus 145 % Größe, −12° und Unschärfe auf −7° (überschwingt auf 96 %).

### Gelbe Seite
Der Zulagen-Abschnitt als vollgelbe Seite ohne Guilloche. Darin die Hürden-Kästen: Papier mit 2px Tintenrahmen, Begriff links, Rendite rechts in großer Mono; „mit Zulage“ invertiert auf Einband-Grün, „mit Kosten“ mit roter Zahl.

### Studi-Kästen
Aufklappbare Kästen „Für Studierende“: Papiergrund, 2px violetter Rahmen, Summary in Archivo 800 violett mit einem gezeichneten Winkel, der sich beim Öffnen um 90° dreht; Inhalt unter einer gestrichelten violetten Linie. Formeln in Source Serif auf 6 % Violett, Variablen kursiv. Der Vorlesungsverweis steht als violettes Label am Ende.

### Rechner-Bedienung
Eingabekasten auf Papier mit 2px Einband-Rahmen. Feld-Kopf: Beschriftung Archivo 800 links, aktueller Wert in grüner Mono rechts. Schieberegler: 4px Spur, links gefüllt in Einband-Grün, rechts seite-tief, gelber Daumen mit grünem 3px-Ring. Aktienanteil als Segmentschalter mit fünf Stufen in Mono, gewählte Stufe grün gefüllt, Fokus als violetter Innenring. Auswahlfeld in Mono auf Seitengrund, Checkbox mit grüner Akzentfarbe.

### Ergebnis und Kennzahlen
Bon (Papier, grüner Rahmen) mit Kopfsatz, Ergebnistabelle und Einheitenzeile; darunter Kennzahlen als Raster mit grüner Oberlinie: Begriff als Label, Wert in Mono 700, Wortanteile und Erläuterung in Archivo.

### Grafik
Selbst gezeichnetes SVG auf Papier mit grünem Rahmen, Einheit = ein Pixel. Vorsorgedepot: grünes Band (18 %) zwischen schlechtem und gutem Verlauf, 3px grüne Medianlinie. Ohne Zulage: Tintenband (7 %), gestrichelte weiche Linie. Eingezahlt real: rote gepunktete Linie mit Beschriftung. Achsen in Mono 12px, Einheit „Pizzen“ oben links. Legende als Linienmuster in Archivo darunter.

### Knopf
Eine einzige primäre Aktion: Pille in Einband-Grün, Archivo 800 Breite 118 % in Versalien, Hover tiefer grün und 2px Anhebung. Die Nebenaktion daneben ist ein einfacher Textlink.

## Do's and Don'ts

### Do:
- **Do** schreibe jeden Betrag in Pizzen zu 10 € heutiger Kaufkraft und nenne die Einheit sichtbar neben der Zahl.
- **Do** setze Zahlen in Buchungsspalten mit Linien, rechtsbündig, in JetBrains Mono mit Tabellenziffern.
- **Do** verwende Stempelviolett als Material für Prüfungen, Nummerierung, Verweise und Fokus.
- **Do** markiere Zulagen gelb und Verluste rot, immer, und nur diese.
- **Do** stelle Abbildungen ab 68.75rem auf die rechte Seite und verdichte unter 30rem bzw. 40rem Tabellen statt horizontal zu scrollen.
- **Do** lass Bewegung nur aus einer Rechnung folgen (Stempeldruck, nachlaufende Buchungszeilen mit 45 ms Versatz) und schalte sie bei `prefers-reduced-motion: reduce` ab, ebenso das weiche Scrollen.
- **Do** zeige jedes Datum mit Prüfdatum; veralteter Stand wird rot und fett.

### Don't:
- **Don't** baue einen Vergleichsportal-Look: keine Badges, Testsieger, Sterne, Ranglisten-Medaillen, Anbieterlogos oder Affiliate-Knöpfe.
- **Don't** setze Schatten, Prägung oder Emboss auf Karten, Tabellen, Stempel oder Text; Tiefe kommt aus Tonstufen und Linien.
- **Don't** setze Wortgruppen in JetBrains Mono; nur Zahlen und ihre Zeichen.
- **Don't** nutze Gelb inhaltlich für etwas anderes als die Zulage (Bedienhilfen ausgenommen) oder Rot für etwas anderes als Verlust und Kosten.
- **Don't** ersetze die Pizza durch nominale Eurobeträge als Hauptgröße.
- **Don't** führe weiße Karten mit blauem Akzent oder ein Corporate Design (TU, FiRRM) ein.
