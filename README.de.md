# jellyqda drift & play

**jellyqda spielerisch lernen.** Eine Lern-App in einfacher Sprache für das R-Paket
[jellyqda](https://github.com/thedivingshellyfish/jellyqda) (qualitative Inhaltsanalyse, offline).
Du lernst Schritt für Schritt, wie jellyqda funktioniert: von den Grundlagen (Git, R, SQL, HTML/CSS,
JavaScript, Regex, Shiny) bis zu jeder einzelnen R-Datei, dem Undo-Mechanismus und der Shiny-App.

- **Deutsch:** https://thedivingshellyfish.github.io/jellyqda-drift-and-play/de/
- **English:** https://thedivingshellyfish.github.io/jellyqda-drift-and-play/ · [README in English](README.md)

![Skill-Riff](docs/screenshots/skill-riff.png)

## Was drin ist

| Bereich | Was du dort machst |
|---|---|
| **Start** | Deine Begleit-Qualle wächst mit deinen XP über 7 Stufen (Planula → Tiefsee-Meduse). „Dein Riff“ zeigt jeden Skill als Wabe, der **Tiefenmesser** zeigt, wie tief du schon getaucht bist, und die **Muschelsammlung** deine Abzeichen. |
| **Skill-Riff** | 46 Lektionen als Unterwasser-Riff. Bestandene Skills leuchten, gesperrte sind ausgebleicht. Klicken zeigt Details, Ziehen mit der Maus verschiebt das Riff. |
| **Lektionen** | „Einfach gesagt“, dann Schritt für Schritt mit kurzen Checks. Jedes unterstrichene Wort im Code und im Text erklärt sich beim Antippen. Am Ende ein Quiz (bestanden ab 80 %). |
| **Quallen** | Jede der über 240 R-Funktionen ist eine Qualle (die Zahl wächst mit jellyqda, siehe `data/jq-data.js`). **Eier** (nach Skill und Schwierigkeit) → **Brutkasten** (Aufzucht mit 5 Minispielen) → **Aquarium** (füttern mit Code: Zeilen ordnen, abtippen oder aus dem Kopf schreiben). |
| **Code-Atlas** | Alle Dateien mit Quelltext, alle Funktionen mit Aufruf-Grafik, die JS↔R-Brücke und alle Tests – automatisch aus dem jellyqda-Repository gelesen. |
| **Spielwiese → Spiele** | **Tägliche Strömung** (3 Fragen pro Tag, Serien-Bonus) · **Reise des Klicks** (ein Coding reist von der Maus bis in die Datenbank) · **Bug-Jagd** (Fehler in echtem jellyqda-Code finden) · **Erklär-Werkstatt** (Funktionen in eigenen Worten erklären) · **Expedition** (ein Interview von `qda_open()` bis zum Bericht auswerten) · **R-Konsole** (echtes R im Browser mit webR, inklusive einiger echter jellyqda-Funktionen) |
| **Spielwiese → Labore / Training** | 9 Labore (Git-Simulator, echtes SQLite im Browser mit JOIN-Spiel, Regex, JS-Konsole, CSS, Offsets, Undo, Abfragen, Kappa) und ein Training mit 7 Modi. |
| **Glossar** | Alle Begriffe in einfachen Worten. |

<p>
<img src="docs/screenshots/lektion.png" width="49%" alt="Lektion Schritt für Schritt">
<img src="docs/screenshots/aquarium.png" width="49%" alt="Aquarium">
</p>

## Starten

Kein Build, keine Installation. Zwei Möglichkeiten:

```bash
# 1. einfach öffnen
open index.html            # macOS  (Linux: xdg-open index.html, Windows: Doppelklick)

# 2. oder mit einem kleinen lokalen Server
python3 -m http.server 8000
# dann im Browser: http://localhost:8000/de/  (englisch: http://localhost:8000/)
```

Alles läuft offline und nichts kommt von fremden Servern: Die Schriften liegen im Projekt
(`fonts/`, OFL-Lizenz), ebenso die Bibliotheken für das SQL-Labor
([sql.js](https://github.com/sql-js/sql.js) 1.8.0) und die R-Konsole
([webR](https://docs.r-wasm.org/webr/) 0.5.9, ca. 45 MB beim ersten Start) in `vendor/`.
Die R-Konsole braucht einen Server (Weg 2 oben oder GitHub Pages); direkt von der Festplatte
geöffnet (`file://`) erlaubt der Browser webR nicht. Die Bibliotheken erzeugt
`bash tools/vendor_libs.sh` aus den npm-Paketen und prüft dabei deren SHA-512.

**Datenschutz:** keine Cookies, kein Tracking; der Spielstand bleibt im `localStorage` des Browsers.
Auf GitHub Pages speichert GitHub beim Aufruf aus Sicherheitsgründen die IP-Adresse. Der Hinweis
steht auch in der App (Hilfe-Fenster, Punkt „Datenschutz“).

Der Spielstand liegt nur im `localStorage` deines Browsers. Über das Disketten-Symbol oben rechts
kannst du ihn als Text sichern und auf ein anderes Gerät übertragen.

Auf GitHub Pages läuft die App ebenfalls: Repository → Settings → Pages → Branch `main`, Ordner `/`.

## Zwei Sprachen

Wie die ganze jellyqda-Familie gibt es drift & play auf Englisch (`index.html`, Startseite) und auf
Deutsch (`de/index.html`). Oben rechts (DE/EN) und in der Fußzeile wechselst du die Sprache; du landest
in derselben Ansicht, und dein Spielstand bleibt erhalten (beide Sprachen teilen sich den `localStorage`).
Nur die Expedition hat je Sprache einen eigenen Stand, weil ihre Codings Zeichenpositionen im
(deutschen bzw. englischen) Interview sind.

- **Quelltexte sind deutsch.** Jeder sichtbare Text im Code steht in `T("…")`
  (`js/core/00-sprache.js`). Auf der deutschen Seite gibt `T()` den Text unverändert zurück, auf der
  englischen die Übersetzung aus `js/core/00-en.js` (deutscher Text → englischer Text). Für Sätze mit
  anderer Wortstellung gibt es `TF("Noch {1} XP bis {2}", a, b)`.
- **Inhalte:** Zweige, Skill-Namen, Glossar, „Einfach gesagt“, die Erklärungen der Wörter im Code und
  der Funktionen stehen englisch in `content/en/inhalte.js`. Die **Lektionen und Quizfragen** stehen in
  `content/en/lektionen-1-grundlagen.js` … `lektionen-4-team-app-meister.js`: gleiche ids, gleiche
  Schritte und gleiche Antwort-Positionen wie auf Deutsch, damit Fortschritt und Quiz-Antworten beim
  Sprachwechsel gültig bleiben. **Wer eine deutsche Lektion ändert, ändert die englische mit.** Ein
  Skill ohne englische Lektion würde auf der englischen Seite deutsch erscheinen, mit einem Hinweis.
- **`de/index.html` wird erzeugt**, nicht von Hand geändert: Nach jeder Änderung an `index.html`
  `python3 tools/build_de.py` ausführen.
- **Prüfen:** `node tools/i18n_check.js` listet jeden `T("…")`-Text ohne englische Fassung und
  vergleicht jede englische Lektion mit der deutschen (Schritte, Code-Blöcke, Quelltext-Ausschnitte,
  Quiz-Antworten).

## Projektstruktur

```text
jellyqda-drift-and-play/
├── LICENSE                    MIT-Lizenz
├── fonts/                     Schriften (Atkinson Hyperlegible, Bricolage Grotesque, JetBrains Mono; OFL)
├── index.html                 Seitengerüst (englische Seite): lädt alle CSS- und JS-Dateien in fester Reihenfolge
├── de/index.html              deutsche Seite, ERZEUGT von tools/build_de.py
├── logo.svg                   Logo (Violett → Türkis → Limette), Tab-Icon
├── apple-touch-icon.png, icon-192.png, icon-512.png, manifest.webmanifest   App-Icon für den Home-Bildschirm
├── css/                       Aussehen, nach Bereichen getrennt (Reihenfolge = Kaskade)
│   ├── 00-schriften.css               die mitgelieferten Schriften (statt Google Fonts)
│   ├── 01-grundlagen-und-farben.css   Farb-Tokens für hell und dunkel, Schriften
│   ├── …                              ein Bereich pro Datei (Kopfzeile, Lektion, Quallen, Riff …)
│   ├── 17-extras.css                  Lernspiele
│   ├── 18-smartphone.css              Handy-Ansicht
│   └── 19-fusszeile-und-sprache.css   Fußzeile und Sprachknopf
├── js/
│   ├── core/                  Der Kern (wird zuerst geladen)
│   │   ├── 00-sprache.js      LANG, T(), TF(): Deutsch oder Englisch
│   │   ├── 00-en.js           englische Texte der Oberfläche (deutscher Text → englischer Text)
│   │   ├── 01-helfer.js       esc, shuffle, toast …
│   │   ├── 02-index.js        Nachschlage-Tabellen: Dateien, Funktionen, Skills
│   │   ├── 03-fortschritt.js  Spielstand, XP, Stufen, Schnittstelle window.JQLW.api
│   │   ├── 04-syntax.js       Syntax-Farben + antippbare Wörter im Code
│   │   ├── 05-markdown.js     Lektions-Text → HTML (mit echtem Quelltext)
│   │   ├── 06-quiz.js         Quiz-Maschine
│   │   ├── 07-auto-fragen.js  Fragen, die direkt aus dem Code erzeugt werden
│   │   └── 08-rahmen.js       Reiter, view(), Begleit-Qualle
│   ├── views/                 Eine Datei pro Ansicht (Start, Skill-Riff, Lektion, Code-Atlas …)
│   ├── labs/                  Eine Datei pro Labor (git.js, sql.js, regex.js, …)
│   ├── games/                 Quallen: Zustand, Zeichnen, Minispiele, Aufzucht, Füttern, Ansichten, Schwärme
│   ├── extras/                Lernspiele: tiefe.js, muscheln.js, stroemung.js, bug-jagd.js,
│   │                          erklaer-werkstatt.js, reise-des-klicks.js, expedition.js, r-konsole.js
│   └── router.js              Startet die App (immer zuletzt geladen)
├── content/                   Von Hand geschriebene Inhalte
│   ├── grundlagen.js          Zweige + Lektionen zu Git, R, SQL, Web, JS, Regex, Shiny
│   ├── jellyqda.js            Lektionen zu jellyqda selbst + Glossar
│   ├── einfach.js             „Einfach gesagt“, Erklärungen für Wörter im Code, Funktionen in einfachen Worten
│   └── en/                    Englisch: inhalte.js (Namen, Glossar, „Simply put“ …) und
│                              lektionen-1 … 4-*.js (Lektionen + Quiz, eine Datei pro Paket)
├── data/
│   ├── jq-data.js             AUTOMATISCH erzeugt aus dem jellyqda-Repository (nicht von Hand ändern)
│   └── JELLYQDA-LICENSE       Lizenz von jellyqda (MIT), weil jq-data.js dessen Quelltext enthält
├── vendor/                    sql.js und webR, ERZEUGT von tools/vendor_libs.sh (siehe vendor/README.md)
├── tools/
│   ├── build_data.py          erzeugt data/jq-data.js
│   ├── build_de.py            erzeugt de/index.html aus index.html
│   ├── i18n_check.js          findet Texte ohne englische Fassung
│   └── vendor_libs.sh         lädt sql.js und webR (npm, Hash geprüft) nach vendor/
└── docs/screenshots/          Bilder für diese README
```

Jede JS-Datei beginnt mit einem Kopfkommentar: **was** sie tut, **was** sie bereitstellt und **was** sie braucht.

### Wie der Code zusammenhängt

- **Kein Framework, kein Build-Schritt.** Alle Skripte sind normale `<script>`-Dateien und teilen sich
  einen gemeinsamen (globalen) Namensraum. Eine Funktion aus `js/core/01-helfer.js` ist überall verfügbar.
- **Ladereihenfolge** (in `index.html`): Sprache → Daten → Inhalte → `core` → `views` → `labs` → `games` → `extras` → `router.js`.
  Nur Code, der *beim Laden sofort* läuft, hängt von der Reihenfolge ab (z. B. baut `02-index.js` die
  Tabellen aus `data/jq-data.js`). Alles andere läuft erst, wenn die App eine Ansicht zeigt.
- **Ansichten**: Jede Ansicht ist eine Funktion `vName()`, die mit `view(html, reiter)` ihr HTML in
  `<main id="app">` schreibt. `js/router.js` entscheidet anhand der Adresse (`#baum`, `#skill-g-sql`,
  `#qualle-qda-code` …), welche Ansicht gezeigt wird.
- **Labore** registrieren sich als `JQLABS.<name>(host)`, **Quallen-Ansichten** als `JQGAMES.v…()`.
  Beide greifen über `window.JQLW.api` auf den Kern zu.
- **Spielstand**: das Objekt `S` in `js/core/03-fortschritt.js`, gespeichert unter dem Schlüssel
  `jellyqda-lernwelt-v1` im `localStorage`.

## Inhalte bearbeiten

Eine Lektion ist ein Objekt in `content/grundlagen.js` oder `content/jellyqda.js`:

```js
{
  id: "k-coding", branch: "kern", title: "Codings & Zeichen-Offsets", short: "Codings",
  req: ["k-import", "k-codes"],      // Voraussetzungen = Äste im Skill-Riff
  xp: 60, lab: "offset",             // optional: ein Labor in der Lektion
  files: ["R/coding.R"], fns: ["qda_code", "qda_codings"],
  lesson: `Text in einfachem Markdown …`,
  quiz: [ { q: "Frage?", o: ["A", "B", "C"], a: 1, w: "Erklärung" } ]
}
```

Im Lektionstext funktionieren:

- `**fett**`, `` `code` ``, `==Markierung==`, Listen mit `- `, Code-Blöcke mit ```` ```r ````
- `[[qda_code]]` → Link in den Funktions-Atlas, `[[R/coding.R]]` → Link in den Datei-Explorer
- `{{fn:qda_code|30}}` → die ersten 30 Zeilen der echten Funktion
- `{{src:R/open.R|PRAGMA busy|6}}` → 6 Zeilen ab der Zeile, die den Text enthält

Code-Ausschnitte werden über **Ankertexte** gefunden, nicht über Zeilennummern. Ändert sich jellyqda,
bleiben die Lektionen meist richtig. Findet ein Anker nichts mehr, zeigt die Lektion an dieser Stelle einen Hinweis.

Weitere Fragetypen: `{t: "order", q, items: [...]}` (Reihenfolge) und `{t: "in", q, a: ["Antwort"]}` (Eingabe).
Einfache Erklärungen für Wörter im Code stehen in `content/einfach.js` unter `JQC.words`.

## Neue Bugs für die Bug-Jagd

In `js/extras/bug-jagd.js` steht die Liste `BUGS`. Ein Eintrag braucht die Datei, den Originaltext
(genau so, wie er im Code steht), den eingebauten Fehler, eine Erklärung und den passenden Skill.
Findet sich der Originaltext nach einem jellyqda-Update nicht mehr, wird der Fall übersprungen.

## Daten aktualisieren (neue jellyqda-Version)

```bash
git clone https://github.com/thedivingshellyfish/jellyqda ../jellyqda
python3 tools/build_data.py ../jellyqda data/jq-data.js
```

Das Skript liest Dateibaum, Quelltext, alle Funktionen mit roxygen-Titel, den Aufruf-Graph,
die JS↔R-Brücke, die Tests und das SQL-Schema neu ein.

## Mit KI-Unterstützung entwickelt

jellyqda drift & play entsteht mit KI-Unterstützung – mit **Claude** (Anthropic) und
**Mistral Vibe**. Ideen, Inhalte und Entscheidungen kommen von mir; Änderungen lese und teste
ich, bevor ich sie übernehme. Commits mit KI-Beiträgen tragen eine `Co-Authored-By`-Zeile oder
die KI als Autor; die erste Version und die Arbeit mit Mistral Vibe sind nicht einzeln
gekennzeichnet – ab jetzt wird jeder KI-Beitrag genannt. Warum und wie:
[Wie jellyqda entstanden ist](https://github.com/thedivingshellyfish/jellyqda/blob/main/README.de.md#wie-jellyqda-entstanden-ist).

## Lizenz

- jellyqda drift & play steht unter der **MIT-Lizenz** (siehe [`LICENSE`](LICENSE)).
- Der Inhalt von `data/jq-data.js` stammt aus [jellyqda](https://github.com/thedivingshellyfish/jellyqda)
  und steht ebenfalls unter der MIT-Lizenz (Lizenztext von jellyqda: `data/JELLYQDA-LICENSE`).
