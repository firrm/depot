# Das Vorsorgedepot

[Zum Vorsorgedepot](https://firrm.github.io/depot/) · [Rechner](https://firrm.github.io/depot/#rechner) · [Anbietervergleich](https://firrm.github.io/depot/#anbieter)

Sieben interaktive Kapitel erklären die Altersvorsorge. Der Rechner und der Anbietervergleich laufen direkt im Browser.

## Lokal starten

Im Projektverzeichnis `python3 -m http.server 8000` ausführen und [localhost:8000](http://localhost:8000/) öffnen. Der HTTP-Server lädt die ES-Module und `anbieter.json`. Für die Tests mit Node.js genügt `npm test`.

## Veröffentlichen

GitHub Pages veröffentlicht das Stammverzeichnis von `main` unter `/depot/`. Die Pfade zu Skripten, Schriften und Daten bleiben relativ. Die Datei `_config.yml` schließt Tests und Projektdokumentation von der Website aus.

Die Projektgeschichte stammt aus [firrm/firrm.github.io bis PR 19](https://github.com/firrm/firrm.github.io/pull/19). Beim Herauslösen des Unterordners `vorsorgedepot/` haben sich die Commit-IDs geändert.
