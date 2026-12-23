# Das Vorsorgedepot

[Zum Vorsorgedepot](https://firrm.github.io/depot/) · [Rechner](https://firrm.github.io/depot/#rechner) · [Anbietervergleich](https://firrm.github.io/depot/#anbieter)

Acht interaktive Kapitel erklären die Altersvorsorge. Der Rechner und der Anbietervergleich laufen direkt im Browser.

## Zwei Depots bei gleichem Konsumverzicht

Kapitel 3 zeigt die Anlage vor persönlichen Steuern. [Kapitel 4](https://firrm.github.io/depot/#steuern) isoliert den Steuereffekt an einer Einmalanlage. Eine Pizza kostet heute 10 €. Das vereinfachte Modell unterstellt vollständigen Sonderausgabenabzug und 25 % Steuer auf Gewinne beim Verkauf. Die drei Regler gelten nur für dieses Beispiel.

Kapitel 5 zeigt für 150 € Eigenbeitrag im Monat den Schnittpunkt bei konstanter Rendite. Aktienquote und Kostenplan folgen dem Rechner. Der Rechner selbst simuliert 2.000 Marktverläufe. Die geschätzte Erstattung mindert in jedem Jahr den Konsumverzicht und damit die Einzahlung ins normale Depot. Die Modellrechnung verrechnet sie am Jahresanfang, obwohl sie in der Praxis später kommt. Die Zulage fließt zum Jahresende ins Vorsorgedepot. Die gesonderten Kennzahlen für den reinen Zulagenwert verwenden gleiche Eigenbeiträge vor Steuern.

## Lokal starten

Im Projektverzeichnis `python3 -m http.server 8000` ausführen und [localhost:8000](http://localhost:8000/) öffnen. Der HTTP-Server lädt die ES-Module und `anbieter.json`. Für die Tests mit Node.js genügt `npm test`.

## Veröffentlichen

GitHub Pages veröffentlicht das Stammverzeichnis von `main` unter `/depot/`. Die Pfade zu Skripten, Schriften und Daten bleiben relativ. Die Datei `_config.yml` schließt Tests und Projektdokumentation von der Website aus.

Die Projektgeschichte stammt aus [firrm/firrm.github.io bis PR 19](https://github.com/firrm/firrm.github.io/pull/19). Beim Herauslösen des Unterordners `vorsorgedepot/` haben sich die Commit-IDs geändert.

## Matomo auf dem TU-Server

Die Website sendet freiwillige Statistik über die [Matomo Tracking HTTP API](https://developer.matomo.org/api-reference/tracking-api) an `https://matomo.firrm.posch.org/matomo.php`. Sie lädt kein externes Skript. Der Browser sendet die Daten per POST ohne Cookies, HTTP-Referrer oder eigene Besucherkennung. Er folgt keinen Weiterleitungen. Matomo erhält technisch bedingt die Verbindung vom Browser einschließlich IP-Adresse und Browserkennung.

### Inbetriebnahme

1. In Matomo eine eigene Website für `https://firrm.github.io/depot/` anlegen. Für getrennte Kapitel im URL-Bericht [URL-Fragmente beibehalten](https://matomo.org/faq/how-to/faq_188/). Die Seitentitel unterscheiden die Kapitel auch ohne diese Einstellung.
2. Zertifikat und direkten Zugriff auf `/matomo.php` prüfen. Der Proxy muss die Matomo-Antwort einschließlich der CORS-Freigabe für `https://firrm.github.io` durchreichen. Die Verwaltungsoberfläche braucht keine zusätzliche Freigabe.
3. Mit der [TU-Datenschutzerklärung, Abschnitt IV](https://www.tu-dortmund.de/datenschutz/) abgleichen, wo Matomo, Protokolle und Sicherungen liegen, wie IP-Adressen gekürzt werden, wie lange Sitzungen zugeordnet werden und welche Löschfristen gelten. Die gesonderte Auswertung von Beispielrechnungen ist dort nicht beschrieben.
4. Die positive numerische Website-ID in `index.html` am Modul `js/statistik.js` als `data-matomo-id` eintragen. Im HTML stehen keine Zugangsdaten. Eine leere oder ungültige ID deaktiviert die Statistik und blendet die Freigabefelder aus.
5. Nach Veröffentlichung im Netzwerkprotokoll des Browsers prüfen, dass vor der Freigabe keine Matomo-Anfrage erscheint. Für einen freigegebenen Kapitelwechsel einen POST und für eine geänderte, freigegebene Rechnung ein Ereignis im Matomo-Besuchsprotokoll prüfen. Bei `send_image=0` antwortet Matomo normalerweise mit HTTP 204.

### Freigaben

- Im Rechner erlaubt die Freigabe die Auswertung künftiger Änderungen. Das Setzen des Hakens löst keine Meldung der bereits angezeigten Rechnung aus.
- Im Footer erlaubt die Freigabe das Zählen der aktuell sichtbaren Seite und künftiger Kapitelwechsel. Als Verweisquelle zählt nur das zuvor mit Freigabe erfasste Kapitel. Sprünge innerhalb eines Kapitels erzeugen keine weiteren Aufrufe.

Entfernen des jeweiligen Hakens stoppt die betreffende Auswertung. Der Widerruf im Rechner verwirft auch die noch ausstehende Meldung. Die Freigaben gelten bis zum Verlassen oder Neuladen der Seite. Wir speichern sie weder in Cookies noch im Web Storage. „Do Not Track“, Global Privacy Control und lokale Vorschauen deaktivieren beide Optionen. Bei blockiertem Matomo funktioniert der Rechner weiterhin.

### Beispielrechnungen auswerten

Matomo erfasst pro Beispielrechnung ein Ereignis der Kategorie `Vorsorgedepot` mit der Aktion `Rechnung`. Nach einer Änderung der Modellannahmen oder der Anbieterwahl warten wir fünf Sekunden. Eine weitere Änderung startet die Wartezeit neu. Beim Versand muss der Rechner sichtbar sein. Zurücksetzen und Verlassen des Kapitels verwerfen die ausstehende Meldung. Das Laden der Seite, der Szenariowechsel und die Pizzaansicht lösen keine Meldung aus. Direkt aufeinanderfolgende identische Merkmalskombinationen zählen einmal.

Für die Auswertung unter „Verhalten“ → „Ereignisse“ die Ereignisnamen exportieren. Der Name enthält die Version und elf durch `|` getrennte Felder in fester Reihenfolge. Das Format benötigt keine zusätzlichen Dimensionen. Die Reihenfolge für Version 1 lautet

```text
v1|sparrate|laufzeit|aktienProzent|inflationProzent|kostenBasispunkte|kinder|steuerHeute|steuerAlter|anbieter|nettoMonat|abweichend
```

| Merkmal | Bedeutung |
|---|---|
| `sparrate`, `nettoMonat` | Monatlicher Beitrag in 50-€-Gruppen bis 250+ und mittlere monatliche Nettoauszahlung in heutiger Kaufkraft in 100-€-Gruppen bis 1000+ |
| `laufzeit`, `kinder` | Sparjahre in Fünfergruppen bis 40+ und Kinderzahl 0, 1 oder 2+ |
| `steuerHeute`, `steuerAlter` | Zehn-Prozentpunkt-Gruppen bis 40+ |
| `aktienProzent`, `inflationProzent` | Gewählte Aktienquote und Inflationsannahme in Prozent |
| `anbieter`, `kostenBasispunkte` | Gewählter Anbieter oder „Eigene Kosten“ und regulärer jährlicher Kostensatz in Basispunkten, ohne fixe Entgelte und Aktionen |
| `abweichend` | Erfasste Eingaben, die beim Vergleich mit den Startwerten vor der Gruppierung abweichen |

Die Auswertung beschreibt ausprobierte Szenarien. Ein Besuch kann mehrere Rechnungen umfassen. Matomo kann Ereignisse einer Sitzung zuordnen. Wir senden keine eigene Nutzerkennung, Kindergeldrestjahre oder Altersangabe. Die Gruppierung erfolgt in `js/rechenklassen.js` im Browser.

## Anbieter prüfen

Die [BZSt-Liste](https://www.bzst.de/DE/Unternehmen/RenteVorsorge/ZertifizierungAltersvorsorgeprodukte/ListeZertifikate/listezertifikate_node.html) führt Verträge unter dem Namen des Zertifikatsinhabers. Prüfe für jede Variante Produktname, Inhaber und Gültigkeit. Ein Zertifikat allein belegt keinen Preis. Für eine Modellrechnung braucht es auch reguläre Kosten aus einer Veröffentlichung des Anbieters. Der Status bezieht sich auf diese beiden Nachweise. Er bedeutet keine Preisgarantie.

Die Primärquellen und das Prüfdatum stehen am jeweiligen Eintrag in `anbieter.json`. Ersetze die bisherigen Kostenansätze durch die Effektivkosten, sobald für das jeweilige Angebot ein passendes Produktinformationsblatt vorliegt. Prüfe dann, ob Festpreise und Aktionen darin bereits enthalten sind.

Am 23. Dezember 2026 ließen sich die Konditionen von comdirect nur im Preisverzeichnis teilweise prüfen. Die Produktseite verweigerte den Abruf mit HTTP 401. Die Zuordnung der DWS-Vertriebsvarianten blieb offen. Für die direkte DWS-Variante und die beiden Revolut-Fonds fehlte ein belegter regulärer Preis des Vertriebs. Bei den Versicherern sind nur Grenzen belegt. Deshalb enthält die Übersicht auch Angebote ohne Vergleichswert.
