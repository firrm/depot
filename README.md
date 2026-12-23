# Das Vorsorgedepot

[Zum Vorsorgedepot](https://firrm.github.io/depot/) · [Rechner](https://firrm.github.io/depot/#rechner) · [Anbietervergleich](https://firrm.github.io/depot/#anbieter)

Sieben interaktive Kapitel erklären die Altersvorsorge. Der Rechner und der Anbietervergleich laufen direkt im Browser.

## Lokal starten

Im Projektverzeichnis `python3 -m http.server 8000` ausführen und [localhost:8000](http://localhost:8000/) öffnen. Der HTTP-Server lädt die ES-Module und `anbieter.json`. Für die Tests mit Node.js genügt `npm test`.

## Veröffentlichen

GitHub Pages veröffentlicht das Stammverzeichnis von `main` unter `/depot/`. Die Pfade zu Skripten, Schriften und Daten bleiben relativ. Die Datei `_config.yml` schließt Tests und Projektdokumentation von der Website aus.

Die Projektgeschichte stammt aus [firrm/firrm.github.io bis PR 19](https://github.com/firrm/firrm.github.io/pull/19). Beim Herauslösen des Unterordners `vorsorgedepot/` haben sich die Commit-IDs geändert.

## Besucherstatistik

`js/statistik.js` lädt das selbst gehostete Umami auf stats.pnp.tf erst nach einer aktiven Freigabe auf der veröffentlichten Depotseite. Es gibt zwei unabhängige, anfangs ausgeschaltete Optionen.

- Im Rechner erlaubt die Freigabe die Auswertung künftiger Änderungen. Das Setzen des Hakens löst keine Meldung der bereits angezeigten Rechnung aus.
- Im Footer erlaubt die Freigabe das Zählen der aktuell sichtbaren Seite und künftiger Kapitelwechsel. Als Verweisquelle zählt nur das zuvor mit Freigabe erfasste Kapitel. Sprünge innerhalb eines Kapitels erzeugen keine weiteren Aufrufe.

Entfernen des jeweiligen Hakens stoppt die betreffende Auswertung. Der Widerruf im Rechner verwirft auch die noch ausstehende Meldung. Die Freigaben gelten bis zum Verlassen oder Neuladen der Seite. Wir speichern sie weder in Cookies noch im Web Storage. „Do Not Track“, Global Privacy Control und lokale Vorschauen deaktivieren beide Optionen. Bei blockiertem Umami funktioniert der Rechner weiterhin.

### Beispielrechnungen auswerten

Unter „Events“ → „Properties“ zeigt Umami die Merkmale des Ereignisses `rechnung`. Nach einer Änderung der Modellannahmen oder der Anbieterwahl warten wir fünf Sekunden. Eine weitere Änderung startet die Wartezeit neu. Beim Versand muss der Rechner sichtbar sein. Zurücksetzen und Verlassen des Kapitels verwerfen die ausstehende Meldung. Das Laden der Seite, der Szenariowechsel und die Pizzaansicht lösen keine Meldung aus. Direkt aufeinanderfolgende identische Merkmalskombinationen zählen einmal.

| Merkmal | Bedeutung |
|---|---|
| `sparrate`, `nettoMonat` | Monatlicher Beitrag in 50-€-Gruppen bis 250+ und mittlere monatliche Nettoauszahlung in heutiger Kaufkraft in 100-€-Gruppen bis 1000+ |
| `laufzeit`, `kinder` | Sparjahre in Fünfergruppen bis 40+ und Kinderzahl 0, 1 oder 2+ |
| `steuerHeute`, `steuerAlter` | Zehn-Prozentpunkt-Gruppen bis 40+ |
| `aktienProzent`, `inflationProzent` | Gewählte Aktienquote und Inflationsannahme in Prozent |
| `anbieter`, `kostenBasispunkte` | Gewählter Anbieter oder „Eigene Kosten“ und regulärer jährlicher Kostensatz in Basispunkten, ohne fixe Entgelte und Aktionen |
| `abweichend` | Erfasste Eingaben, die beim Vergleich mit den Startwerten vor der Gruppierung abweichen |

Die Auswertung beschreibt ausprobierte Szenarien. Ein Besuch kann mehrere Rechnungen umfassen. Umami kann Ereignisse einer Sitzung zuordnen. Wir senden keine eigene Nutzerkennung, Kindergeldrestjahre oder Altersangabe. Die Gruppierung erfolgt in `js/rechenklassen.js` im Browser.

## Anbieter prüfen

Die [BZSt-Liste](https://www.bzst.de/DE/Unternehmen/RenteVorsorge/ZertifizierungAltersvorsorgeprodukte/ListeZertifikate/listezertifikate_node.html) führt Verträge unter dem Namen des Zertifikatsinhabers. Prüfe für jede Variante Produktname, Inhaber und Gültigkeit. Ein Zertifikat allein belegt keinen Preis. Für eine Modellrechnung braucht es auch reguläre Kosten aus einer Veröffentlichung des Anbieters. Der Status bezieht sich auf diese beiden Nachweise. Er bedeutet keine Preisgarantie.

Die Primärquellen und das Prüfdatum stehen am jeweiligen Eintrag in `anbieter.json`. Ersetze die bisherigen Kostenansätze durch die Effektivkosten, sobald für das jeweilige Angebot ein passendes Produktinformationsblatt vorliegt. Prüfe dann, ob Festpreise und Aktionen darin bereits enthalten sind.

Am 23. Dezember 2026 ließen sich die Konditionen von comdirect nur im Preisverzeichnis teilweise prüfen. Die Produktseite verweigerte den Abruf mit HTTP 401. Die Zuordnung der DWS-Vertriebsvarianten blieb offen. Für die direkte DWS-Variante und die beiden Revolut-Fonds fehlte ein belegter regulärer Preis des Vertriebs. Bei den Versicherern sind nur Grenzen belegt. Deshalb enthält die Übersicht auch Angebote ohne Vergleichswert.
