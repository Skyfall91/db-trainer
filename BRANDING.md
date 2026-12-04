# Selbst hosten und branden – ohne Programmierung

## 0. Am einfachsten: der Dozentenmodus

Unter `#/dozent` (Link „Dozentenmodus“ in der Fußzeile) lassen sich `config.json` und `aufgaben.json`
per Klick erzeugen, mit Live-Vorschau, Kontrastprüfung und Test der Inhalte. Die folgenden Abschnitte
beschreiben, was dahinter steckt.

## 1. Paket herunterladen

Unter **Releases** im Repository liegen fertige Pakete:

| Datei | Wofür |
|---|---|
| `db-trainer-html.zip` | Webserver oder LMS mit HTML-Lernmodul bzw. Datei-/Ordnerimport |
| `db-trainer-scorm12.zip` | SCORM 1.2 für LMS: Fortschritt wird unter dem Login gespeichert, das Ergebnis der Probeklausur geht an die Plattform |

Das Paket ist rein statisch: kein Server, keine Datenbank, keine Installation.
Es funktioniert auch in einem Unterordner, z. B. `https://www.example.org/lehre/db-trainer/`.

## 2. Branding anpassen

ZIP entpacken, dann im Ordner:

1. **Logo** nach `brand/` kopieren, z. B. `brand/logo.svg`.
2. **`config.json`** mit einem Texteditor öffnen und anpassen.
3. Ordner wieder zippen (für den Import in ein LMS) oder direkt auf einen Webserver hochladen.

Änderungen an `config.json` wirken beim nächsten Laden der Seite, ohne neuen Build.
Fehlerhafte oder unbekannte Felder werden ignoriert (Hinweis in der Browser-Konsole),
die Seite funktioniert trotzdem.

### Alle Felder

| Feld | Bedeutung | Beispiel |
|---|---|---|
| `appName` | Name in Kopfzeile und Startseite | `"SQL-Labor"` |
| `tagline` | Untertitel auf der Startseite | `"Datenbanken · Organisation X"` |
| `title` | Titel im Browser-Tab (leer = `appName`) | `"SQL-Labor · Organisation X"` |
| `favicon` | Symbol im Browser-Tab, Pfad relativ zum Ordner | `"brand/favicon.png"` |
| `logo` | Logo-Datei im Ordner `brand/` | `"logo.svg"` |
| `institution` | Name der Organisation (Alternativtext des Logos) | `"Organisation X"` |
| `theme` | `"auto"` (hell/dunkel nach Gerät), `"neutral"`, `"dark"` | `"auto"` |
| `header` | `"farbig"` (Markenfarbe) oder `"hell"` (weiß, für farbige Logos) | `"hell"` |
| `colors` | eigene Farben: `brand`, `brandContrast`, `accent`, `bg` | `{ "brand": "#003366" }` |
| `font` | Schriftart (CSS) | `"'Source Sans 3', Arial, sans-serif"` |
| `fontUrl` | Stylesheet der Schrift (optional) | `"brand/fonts.css"` |
| `themeSwitcher` | Design-Auswahl in der Kopfzeile anzeigen | `false` |
| `footerLinks` | Links in der Fußzeile (z. B. Impressum, Datenschutz) | `[{ "label": "Impressum", "href": "https://…" }]` |
| `license` | Lizenzhinweis in der Fußzeile | `"Software: MIT · Inhalte: CC BY-SA 4.0"` |
| `repo`, `branch` | Repository für den Aufgaben-Editor (leer = Knopf ausblenden) | `"organisation-x/db-trainer"` |
| `readyStreak` | Prüfungsreife: so viele vollständige Probeklausuren in Folge bestanden | `3` |
| `readySureShare` | … und dieser Anteil der Wissensfragen „sicher“ (0 bis 1) | `0.8` |

Felder, die mit `_` beginnen (z. B. `"_hinweis"`), sind Kommentare.

### Beispiel

```json
{
  "appName": "DB-Trainer",
  "tagline": "Datenbanksysteme · Organisation X",
  "title": "DB-Trainer · Organisation X",
  "logo": "logo.svg",
  "favicon": "brand/favicon.png",
  "institution": "Organisation X",
  "header": "hell",
  "colors": { "brand": "#003366", "accent": "#e07b00" },
  "footerLinks": [
    { "label": "Impressum", "href": "https://www.organisation-x.example/impressum" },
    { "label": "Datenschutz", "href": "https://www.organisation-x.example/datenschutz" }
  ]
}
```

## 3. Eigene Aufgaben und Übungsblätter (aufgaben.json)

Neben `config.json` kann eine Datei `aufgaben.json` liegen. Sie ergänzt, ohne neuen Build:

| Abschnitt | Inhalt |
|---|---|
| `chapters`, `topics` | neue Kapitel und Themen (erscheinen in Fortschritt, Lernmodus, Probeklausur) |
| `questions` | Wissensfragen |
| `scenarios` | Fall-Datenbanken (Schema, sichtbare und verdeckte Daten) |
| `sql` | SQL-Aufgaben (Musterlösung wird beim Laden ausgeführt und geprüft) |
| `worksheets` | Übungsblätter für das Praktikum (Datenbank plus Aufgaben) |
| `textTasks` | Textaufgaben „Schema aus Text erkennen“ |

Ein vollständiges Beispiel liegt als `aufgaben.beispiel.json` im Paket (zum Verwenden in `aufgaben.json`
umbenennen). Fehlerhafte Einträge werden übersprungen und im Dozentenmodus gemeldet, der Rest läuft weiter.
Studierende können Übungsblätter zusätzlich als Datei unter „Praktikum“ laden.

## 4. Anonyme Lernstatistik (optional)

Mit dem Sammelserver `collector.mjs` (Node.js 18+, eine Datei, keine Abhängigkeiten) sehen Lehrende im
Dozentenmodus, wo Studierende Probleme haben, wo sie gut sind und wie schnell sie Aufgaben lösen:

```bash
TOKEN=dein-passwort DATA_FILE=events.jsonl PORT=8787 node collector.mjs
```

Hinter HTTPS betreiben, die Adresse als `analyticsUrl` in `config.json` eintragen. Studierende werden einmalig
gefragt und können ablehnen. Gesendet werden nur Aufgaben-ID, Thema, richtig/falsch, Sekunden, Versuche,
Tipp-Nutzung, bei Wissensfragen die gewählte Antwortnummer, bei Probeklausuren die Punkte je Kapitel und eine
zufällige Gerätekennung. Nicht gesendet werden Namen, Login, Eingaben (SQL, Texte) und IP-Adressen. Auswertungen
erscheinen erst ab `analyticsMinGroup` Lernenden (Standard 5). Die Gerätekennung ist keiner Person zugeordnet, gilt
aber rechtlich als pseudonym: Vor dem Einsatz mit der zuständigen Datenschutzstelle abstimmen.

### Feedback speichern

Derselbe Sammelserver nimmt auch den Feedbackbogen (`#/feedback`) an. Ist `analyticsUrl` gesetzt, erscheint dort der
Knopf „Direkt absenden“. Gespeichert werden Bewertungen und Freitext, ohne Namen, Kennung oder IP-Adresse, in
`FEEDBACK_FILE` (Standard `./feedback.jsonl`). Abrufen:

```bash
curl -H "Authorization: Bearer dein-passwort" https://dein-server/feedback
```

Der Server braucht eine dauerhafte Festplatte (bei manchen kostenlosen Hostern wird sie bei jedem Neustart geleert).

## 5. Hinweise

- **Logos sind Marken.** Sie gehören nicht in das öffentliche Repository, sondern nur in das
  eigene Paket (Ordner `brand/`). Das Repository ignoriert den Inhalt von `public/brand/`.
- **Farben:** Die Status- und Diagrammfarben (richtig/falsch, Fragenstatus) sind bewusst
  unabhängig vom Branding, damit Rückmeldungen in jedem Design gleich lesbar bleiben.
  Auf ausreichenden Kontrast zwischen `brand` und `brandContrast` achten (mindestens 4,5:1).
- **Impressum und Datenschutz:** Wer öffentlich hostet, sollte beides über `footerLinks` verlinken.
  Der Trainer selbst speichert nichts auf einem Server (nur im Browser bzw. in der Lernplattform).

## Für Entwicklerinnen und Entwickler

Mit eigenem Branding-Ordner (enthält `config.json` und `brand/`) direkt ein Paket bauen:

```bash
npm run package -- ../branding-meine-organisation
```

Ein neues Release mit fertigen Paketen entsteht automatisch, sobald ein Versions-Tag gepusht wird:

```bash
git tag v0.3.0 && git push origin v0.3.0
```
