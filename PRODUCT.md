# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

delegated: statisches HTML/CSS/Vanilla-JS (ES-Module) im Stammverzeichnis von `firrm/depot`. GitHub Pages veröffentlicht die Seite unter https://firrm.github.io/depot/. Kein lokaler Build-Schritt, keine Laufzeit-CDNs.

## Users

- Finance-Laien, die verstehen wollen, ob und wie sich das neue Altersvorsorgedepot (Start 1.1.2027) für sie lohnt, und einen Anbieter suchen.
- Studierende der TU Dortmund (Vorlesungen des Lehrstuhls FiRRM: Investition & Finanzierung, Digital Finance), die Vorlesungsstoff an einem aktuellen, persönlich relevanten Fall sehen.

## Product Purpose

Eine Seite, drei Teile: Erklärung (Sparen = Konsum verschieben; nur oberhalb der Inflation; mehr Rendite heißt mehr Risiko, Steuern und Förderung verschieben den Vergleich), ein kleiner Rechner (monatliche Auszahlung und Kapital nach Steuer in heutigen Euro, Spanne schlecht/mittel/gut, Steuer im Alter als Regler) und ein Anbietervergleich über Kosten. Erfolg: Laien gehen mit einer begründeten Einschätzung und wissen, dass Kosten die Zulage auffressen können.

## Positioning

Neutrale Lehr-Seite eines Lehrstuhls statt Vergleichsportal: kein Vertrieb, keine Affiliate-Links, keine Testsieger. Die Pizza veranschaulicht Kaufkraft in Erklärung und Vergleich. Im Rechner zeigt sie, wie Sparrate und spätere Nettoauszahlung den Konsum pro Tag oder Woche verändern.

## Operating Context

Aufruf auf dem Handy (Link aus Vorlesung/Moodle, aus Gesprächen) und am Laptop. Studierende nutzen die aufklappbaren Kästen „Weitere Details“ mit Formeln und Vorlesungsverweis (nur Text, keine Folienlinks).

## Capabilities and Constraints

- Rechner: Sparrate mit optionalem Inflationsausgleich, Jahre, Inflation, Aktienquote (5 Stufen), Umschichtung, Anleihen oder Geldmarkt, Kinder, unter 25, Steuersätze heute und im Alter, Kosten und Auszahlungsdauer. Die Steuererstattung bleibt außerhalb des Depots. Sie senkt den Konsumverzicht und die Vergleichsrate im normalen Depot. Monte-Carlo im Browser, deterministisch.
- Anbieterdaten in `anbieter.json` mit Quellen und Prüfdatum. Prüffrist bis einschließlich Juni 2027 zwei Monate, danach sieben. Der Vergleich erfordert acht bestätigte Angebote aus drei Typen und mindestens einen Versicherer in der Übersicht. Bei fehlender Zertifikatszuordnung oder bloßen Preisgrenzen bleibt das Angebot ohne Rechnung.
- Deutsch, Du-Form, deutsche Zahlenformate. 1 Pizza = 10 €.
- Verantwortlich: Lehrstuhl FiRRM, TU Dortmund; Impressum/Datenschutz als Link auf TU-Seiten.

## Brand Commitments

FiRRM Design Guide 1.0 mit Marke 07M auf Weiß, eigenem Linienplan und Pizzabeispiel. Der Lehrstuhl steht im Fuß als Verantwortlicher. Keine Logos von Anbietern.

## Evidence on Hand

Gesetzesparameter laut BMF-FAQ (Stand 21.12.2026). Anbieterkonditionen in Recherche. Keine Testimonials, keine Nutzerzahlen – nicht erfinden.

## Product Principles

1. Ehrlich vor bequem: Steuer im Alter und Kosten gehören ins Ergebnis.
2. Kaufkraft statt Nominalbeträge: Alles in Pizzen zu heutigen Preisen.
3. Zwei Tiefen, eine Seite: Laientext im Fluss, Formeln nur in Studierenden-Kästen.
4. Aktualität sichtbar: jedes Datum mit Prüfdatum, Veraltetes wird markiert.

## Accessibility & Inclusion

Tastaturbedienbar, ausreichender Kontrast, `prefers-reduced-motion` respektieren, Grafiken mit Textalternative. Mobil zuerst (360 px).
