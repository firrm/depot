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

Die Website-Version steht im Footer von `index.html` und in `package.json`. Bei einer Veröffentlichung beide Angaben gemeinsam erhöhen. `npm test` prüft die Übereinstimmung. Das Gültigkeitsdatum der Reform und der Stand der Anbieterdaten sind davon unabhängig.

Die Projektgeschichte stammt aus [firrm/firrm.github.io bis PR 19](https://github.com/firrm/firrm.github.io/pull/19). Beim Herauslösen des Unterordners `vorsorgedepot/` haben sich die Commit-IDs geändert.

## Besucherstatistik

`js/statistik.js` lädt das selbst gehostete Umami nur auf der veröffentlichten Depotseite. Es zählt die Startseite und jeden Wechsel des sichtbaren Kapitels. Sprünge innerhalb eines Kapitels und Änderungen im Rechner erzeugen keine Aufrufe. Als erste Verweisquelle übermitteln wir höchstens den Ursprung der verweisenden Seite. Browser mit aktiviertem „Do Not Track“ oder Global Privacy Control und lokale Vorschauen bleiben aus der Statistik. Bei blockiertem Umami funktioniert der Rechner unabhängig davon.

## Anbieter prüfen

Die [BZSt-Liste](https://www.bzst.de/DE/Unternehmen/RenteVorsorge/ZertifizierungAltersvorsorgeprodukte/ListeZertifikate/listezertifikate_node.html) führt Verträge unter dem Namen des Zertifikatsinhabers. Prüfe für jede Variante Produktname, Inhaber und Gültigkeit. Ein Zertifikat allein belegt keinen Preis. Für eine Modellrechnung braucht es auch reguläre Kosten aus einer Veröffentlichung des Anbieters. Der Status bezieht sich auf diese beiden Nachweise. Er bedeutet keine Preisgarantie.

Die Primärquellen und das Prüfdatum stehen am jeweiligen Eintrag in `anbieter.json`. Ersetze die bisherigen Kostenansätze durch die Effektivkosten, sobald für das jeweilige Angebot ein passendes Produktinformationsblatt vorliegt. Prüfe dann, ob Festpreise und Aktionen darin bereits enthalten sind.

Am 23. Dezember 2026 ließen sich die Konditionen von comdirect nur im Preisverzeichnis teilweise prüfen. Die Produktseite verweigerte den Abruf mit HTTP 401. Die Zuordnung der DWS-Vertriebsvarianten blieb offen. Für die direkte DWS-Variante und die beiden Revolut-Fonds fehlte ein belegter regulärer Preis des Vertriebs. Bei den Versicherern sind nur Grenzen belegt. Deshalb enthält die Übersicht auch Angebote ohne Vergleichswert.
