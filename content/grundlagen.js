/* jellyqda-Lernwelt – Inhalte, Teil 1: Zweige, Start und Grundlagen
   Format einer Lektion (md): **fett**, `code`, ==Markierung==, Listen mit "- ",
   [[qda_code]] = Link in den Funktions-Atlas, [[R/coding.R]] = Link in den Datei-Explorer,
   {{fn:qda_code|30}} = echter Quelltext einer Funktion (max. 30 Zeilen),
   {{src:R/open.R|PRAGMA busy|6}} = 6 Zeilen ab der Zeile, die den Text enthält,
   ```r … ``` = eigener Code-Block.
   Quizfragen: {q, o:[…], a:Index, w:"Erklärung"}  |  {t:"order", q, items:[richtige Reihenfolge]}
               {t:"in", q, a:["Antwort", …], w}   |  optional code:"…" für Code zur Frage */
window.JQC = window.JQC || { skills: [], glossary: [] };

JQC.branches = [
  { id: "grund",   name: "Grundlagen",       color: "#56B4E9", blurb: "Git, R, SQL, HTML/CSS, JavaScript, Regex, Shiny" },
  { id: "kern",    name: "jellyqda-Kern",    color: "#E69F00", blurb: "Projektdatei, Schema, Import, Codes, Codings, Undo" },
  { id: "analyse", name: "Analyse",          color: "#009E73", blurb: "Statistik, Rendering, Abfragen, Fälle, Grafiken" },
  { id: "team",    name: "Team & Austausch", color: "#CC79A7", blurb: "Intercoder, Zusammenführen, Export, Bericht" },
  { id: "app",     name: "Shiny-App",        color: "#0072B2", blurb: "UI, Server, JS-Brücke, CSS" },
  { id: "meister", name: "Meisterschaft",    color: "#D55E00", blurb: "Tests, CI, Abschlussprüfung" }
];

JQC.skills.push(
/* ===================================================================== START */
{
  id: "start", branch: "kern", title: "Was ist jellyqda?", short: "Start", req: [], xp: 20,
  files: ["DESCRIPTION", "R/jellyqda-package.R", "README.md"],
  lesson: `
jellyqda ist ein **R-Paket für qualitative Inhaltsanalyse** (QDA): Du importierst Interviews, baust ein Codesystem, markierst Textstellen mit Codes, schreibst Memos und wertest aus. Alles läuft **offline** auf deinem Rechner.

Drei Ideen tragen das ganze Paket. Wenn du diese drei verstanden hast, ergibt fast jede Datei Sinn:

- **Ein Projekt = eine Datei.** Eine \`.jellyqda\`-Datei ist eine **SQLite-Datenbank**. Dokumente, Codes, Codings, Memos und das Protokoll stehen in Tabellen dieser einen Datei.
- **Eingefrorener Text.** Beim Import wird der Text einmal extrahiert und in \`sources.frozen_text\` gespeichert. Danach wird er ==nie wieder verändert==. Codings speichern nur Zeichenpositionen (\`start\`, \`end\`), und die bleiben so für immer gültig.
- **Jede Aktion steht im Audit-Trail.** Jede Änderung schreibt eine Zeile in die Tabelle \`events\`, mit einem Schnappschuss der Zeilen davor und danach. Daraus entstehen Rückgängig/Wiederholen und das Methodenprotokoll für deine Arbeit.

Es gibt **zwei Türen** zur selben Datei:

- die **R-API**: Funktionen wie [[qda_open]], [[qda_import]], [[qda_code]], die Tabellen (tibbles) zurückgeben,
- die **Shiny-App** [[qda_app]], die im Browser läuft und intern genau dieselben \`qda_*()\`-Funktionen aufruft.

So sieht ein typischer Ablauf in der R-Konsole aus:

\`\`\`r
library(jellyqda)
qda_open("masterarbeit.jellyqda")      # Projekt öffnen oder neu anlegen
qda_import("interview_01.txt")         # Text einfrieren
qda_code_add("Motivation")             # Code anlegen
qda_code(source = 1, code = "Motivation", start = 120, end = 245)
qda_stats()                            # Fortschritt
qda_app()                              # dieselbe Datei in der App
\`\`\`

Die Paketbeschreibung in der Datei [[DESCRIPTION]] fasst das alles zusammen. Die Lernwelt ist wie ein **Skill-Tree** aufgebaut: Unten links die Grundlagen (Git, R, SQL, Web), in der Mitte der Kern, rechts App und Team-Funktionen, ganz oben die Abschlussprüfung.`,
  quiz: [
    { q: "Was ist eine .jellyqda-Datei technisch?", o: ["Ein ZIP-Archiv mit Textdateien", "Eine SQLite-Datenbank", "Eine RDS-Datei mit R-Objekten", "Ein JSON-Dokument"], a: 1, w: "Alles steht in Tabellen einer einzigen SQLite-Datei. Darum ist ein Projekt auch nur eine Datei, die du kopieren oder sichern kannst." },
    { q: "Warum wird der Text beim Import „eingefroren“?", o: ["Damit die Datei kleiner wird", "Damit Codings als Zeichenpositionen für immer stimmen", "Damit niemand den Text lesen kann", "Weil SQLite keine Updates kann"], a: 1, w: "Codings speichern nur start/end. Würde der Text später neu extrahiert (z. B. aus einem PDF mit anderer Bibliothek), könnten sich Zeichen verschieben, und jedes Coding zeigte auf die falsche Stelle." },
    { q: "Welche Tabelle ist der Audit-Trail?", o: ["codings", "memos", "events", "segments"], a: 2, w: "Jede Aktion schreibt über log_event() eine Zeile in events." },
    { q: "Wie greift die Shiny-App auf die Daten zu?", o: ["Über eigene SQL-Befehle, getrennt von der API", "Über dieselben qda_*()-Funktionen wie die Konsole", "Über eine Kopie der Datei im Browser", "Über eine Web-API im Internet"], a: 1, w: "App und Konsole sind zwei Türen zur selben Datei, beide gehen durch die qda_*()-API." }
  ]
},

/* ===================================================================== GIT */
{
  id: "g-git", branch: "grund", title: "Git: Commits & Verlauf", short: "Git 1", req: ["start"], xp: 30, lab: "git",
  files: [".gitignore", ".Rbuildignore"],
  lesson: `
**Git** ist ein Versionsverwaltungssystem: Es merkt sich jeden gespeicherten Stand deines Projekts. jellyqda liegt auf **GitHub**, einem Dienst, der Git-Repositories online hostet.

Die drei Orte, die du kennen musst:

- **Arbeitsverzeichnis**: deine Dateien, so wie du sie gerade bearbeitest.
- **Staging-Bereich** (Index): was in den nächsten Commit soll. Du legst Dateien mit \`git add\` hinein.
- **Repository**: die Kette der Commits. \`git commit\` macht aus dem Staging-Bereich einen neuen, unveränderlichen Stand.

\`\`\`bash
git clone https://github.com/thedivingshellyfish/jellyqda
cd jellyqda
git status                 # was ist geändert, was ist gestaged?
git add R/coding.R         # Änderung vormerken
git commit -m "qda_code: Offsets prüfen"
git log --oneline          # Verlauf ansehen
git diff                   # ungespeicherte Änderungen zeigen
\`\`\`

Jeder Commit hat eine **ID** (Hash, z. B. \`43aa54f\`), einen Autor, ein Datum, eine Nachricht und einen Zeiger auf den Eltern-Commit. So entsteht eine Kette.

**Was Git ignoriert**: Die Datei [[.gitignore]] listet Dateien, die nie committet werden (z. B. \`.Rhistory\`). [[.Rbuildignore]] ist etwas anderes: Sie sagt **R**, welche Dateien beim Bauen des Pakets weggelassen werden (z. B. \`dev/\`, \`website/\`).

Probier es unten im **Git-Labor** aus: Ändere eine Datei, stage sie, committe sie und sieh dir den Verlauf an.`,
  quiz: [
    { q: "Du hast R/coding.R geändert. Was zeigt `git status` jetzt?", o: ["Nichts, Git merkt Änderungen erst nach dem Commit", "Die Datei als „modified“, noch nicht gestaged", "Die Datei als neuen Commit", "Einen Fehler"], a: 1, w: "Git sieht die Änderung sofort im Arbeitsverzeichnis. Erst git add legt sie in den Staging-Bereich." },
    { t: "order", q: "Bring die Schritte für einen Commit in die richtige Reihenfolge.", items: ["Datei bearbeiten", "git add R/coding.R", "git commit -m \"…\"", "git push"] },
    { q: "Wofür ist .Rbuildignore da?", o: ["Git ignoriert diese Dateien", "R lässt diese Dateien beim Paketbau weg", "RStudio blendet sie aus", "testthat überspringt sie"], a: 1, w: ".gitignore gilt für Git, .Rbuildignore für R CMD build." },
    { t: "in", q: "Mit welchem Befehl siehst du den Verlauf kompakt in einer Zeile pro Commit? (git …)", a: ["git log --oneline", "log --oneline"], w: "git log --oneline zeigt Hash und Nachricht je Commit." }
  ]
},
{
  id: "g-git2", branch: "grund", title: "Git: Branches, Merge & Pull Requests", short: "Git 2", req: ["g-git"], xp: 40, lab: "git",
  files: [".github/workflows/R-CMD-check.yaml"],
  lesson: `
Ein **Branch** ist nur ein beweglicher Zeiger auf einen Commit. \`main\` ist der Hauptzweig. Für jede neue Funktion legst du einen eigenen Branch an, damit \`main\` immer funktioniert.

\`\`\`bash
git switch -c feature/kappa     # neuen Branch anlegen und wechseln
# … arbeiten, committen …
git switch main
git merge feature/kappa         # Änderungen zusammenführen
\`\`\`

Beim **Merge** gibt es zwei Fälle:

- **Fast-forward**: \`main\` hat sich nicht bewegt. Git schiebt den Zeiger einfach nach vorn.
- **Merge-Commit**: beide Zweige haben neue Commits. Git erzeugt einen Commit mit **zwei Eltern**.

Auf GitHub machst du das mit einem **Pull Request** (PR): Du pushst deinen Branch und bittest darum, ihn in \`main\` zu mergen. Im jellyqda-Verlauf siehst du genau das, z. B. „Merge pull request #11 from thedivingshellyfish/website/gallery-undo“. Die Branch-Namen folgen einem Muster: \`website/…\`, \`release/0.10.0\`.

Bei jedem Push und PR läuft die **GitHub Action** [[.github/workflows/R-CMD-check.yaml]]: Sie prüft das Paket auf Linux, macOS und Windows. Ein PR wird erst gemergt, wenn die Prüfung grün ist.

**Konflikte** entstehen, wenn beide Zweige dieselbe Zeile geändert haben. Git markiert die Stelle mit \`<<<<<<<\`, \`=======\` und \`>>>>>>>\`, du entscheidest, was bleibt, und committest.

Im Labor: \`git switch -c feature\`, Datei ändern, committen, zurück auf \`main\`, \`git merge feature\`.`,
  quiz: [
    { q: "Was ist ein Branch in Git?", o: ["Eine Kopie aller Dateien", "Ein beweglicher Zeiger auf einen Commit", "Ein Ordner auf GitHub", "Ein Tag mit Versionsnummer"], a: 1, w: "Deshalb sind Branches in Git billig: Es wird nur ein Zeiger angelegt." },
    { q: "main hat seit dem Abzweigen keine neuen Commits. Was macht `git merge feature`?", o: ["Einen Merge-Commit mit zwei Eltern", "Einen Fast-forward: main zeigt danach auf den letzten feature-Commit", "Nichts", "Einen Konflikt"], a: 1, w: "Ohne eigene neue Commits kann main einfach nachrücken." },
    { q: "Was startet bei jedem Pull Request auf jellyqda automatisch?", o: ["Der Upload auf CRAN", "R CMD check auf mehreren Betriebssystemen", "Das Löschen des Branches", "Die Übersetzung ins Englische"], a: 1, w: "Das regelt .github/workflows/R-CMD-check.yaml." },
    { t: "in", q: "Wie legst du einen neuen Branch „feature/memo“ an und wechselst gleichzeitig dorthin? (git …)", a: ["git switch -c feature/memo", "git checkout -b feature/memo"], w: "git switch -c (neu) oder das ältere git checkout -b." }
  ]
},

/* ===================================================================== R */
{
  id: "g-r1", branch: "grund", title: "R: Werte, Vektoren & Tabellen", short: "R 1", req: ["start"], xp: 30,
  lesson: `
In R ist fast alles ein **Vektor**. Auch eine einzelne Zahl ist ein Vektor der Länge 1.

\`\`\`r
x <- c(3, 8, 1)        # c() = combine
x * 2                  # 6 16 2  (rechnet elementweise)
x[2]                   # 8       (Zählung beginnt bei 1!)
length(x)              # 3
x[x > 2]               # 3 8     (logisches Indexieren)
v <- c(alter = "34", rolle = "Pflege")   # benannter Vektor
v["rolle"]             # "Pflege"
\`\`\`

Wichtige Typen: \`numeric\`, \`integer\` (\`3L\`), \`character\`, \`logical\` (\`TRUE\`/\`FALSE\`), dazu \`NA\` (fehlender Wert) und \`NULL\` (gar nichts).

- \`NA == NA\` ist \`NA\`, nicht \`TRUE\`. Deshalb fragt man mit \`is.na(x)\`.
- \`length(NULL)\` ist \`0\`.

Eine **Liste** kann Verschiedenes enthalten: \`list(table = "codes", before = df)\`. jellyqda nutzt Listen z. B. für die Änderungs-Schnappschüsse.

Ein **data.frame** ist eine Tabelle: eine Liste gleich langer Vektoren (Spalten). Ein **tibble** (Paket tibble) ist ein moderner data.frame, den jellyqda überall zurückgibt:

\`\`\`r
codes <- qda_codes()
codes$label            # Spalte als Vektor
codes[codes$n_codings > 0, ]   # Zeilen filtern
nrow(codes)
\`\`\`

**Zeichen zählen**: \`nchar("Müller")\` ist 6. jellyqda zählt mit \`nchar(x, type = "chars")\` in Unicode-Zeichen. Das wird später wichtig, wenn der Browser anders zählt.

**Text ausschneiden**: \`substr("Interview", 1, 5)\` ergibt \`"Inter"\`. Beide Grenzen sind inklusive, genau wie bei jellyqda-Codings (\`start\`, \`end\`).`,
  quiz: [
    { q: "Was ergibt der Code?", code: "x <- c(10, 20, 30)\nx[2]", o: ["10", "20", "30", "c(10, 30)"], a: 1, w: "R zählt ab 1." },
    { q: "Was ergibt der Code?", code: "x <- c(5, 1, 9)\nx[x > 4]", o: ["TRUE FALSE TRUE", "5 9", "1", "9"], a: 1, w: "x > 4 erzeugt einen logischen Vektor, der als Filter dient." },
    { q: "Was ergibt `NA == NA`?", o: ["TRUE", "FALSE", "NA", "Fehler"], a: 2, w: "Ein unbekannter Wert verglichen mit einem unbekannten Wert bleibt unbekannt. Prüfe mit is.na()." },
    { q: "Was ergibt der Code?", code: "substr(\"Motivation\", 1, 4)", o: ["\"Moti\"", "\"Mot\"", "\"otiv\"", "\"Motiv\""], a: 0, w: "Start und Ende sind inklusive: Zeichen 1 bis 4." },
    { t: "in", q: "Welche Funktion liefert die Anzahl der Zeilen eines data.frame?", a: ["nrow", "nrow()"], w: "nrow(df); ncol(df) für Spalten." }
  ]
},
{
  id: "g-r2", branch: "grund", title: "R: Funktionen & Kontrollfluss", short: "R 2", req: ["g-r1"], xp: 30,
  lesson: `
Eine Funktion wird mit \`function()\` gebaut und einem Namen zugewiesen. Das letzte Ergebnis ist der Rückgabewert.

\`\`\`r
quadrat <- function(x, plus = 0) {
  x^2 + plus
}
quadrat(3)            # 9
quadrat(3, plus = 1)  # 10   (benanntes Argument mit Standardwert)
\`\`\`

So sind alle jellyqda-Funktionen gebaut. Schau dir [[qda_open]] an: \`path\` ist Pflicht, \`auto_snapshot = 25\` hat einen Standardwert.

{{fn:qda_open|14}}

**Kontrollfluss**:

\`\`\`r
if (is_new) "project_create" else "project_open"   # if ist ein Ausdruck!
for (i in seq_len(nrow(df))) { … }                 # Schleife über Zeilen
stop("Fehlermeldung", call. = FALSE)               # Abbruch mit Meldung
invisible(x)                                       # Rückgabe ohne Ausgabe
\`\`\`

- \`stop()\` bricht ab. jellyqda prüft so Eingaben, z. B. ungültige Offsets in [[qda_code]].
- \`invisible()\`: Der Wert wird zurückgegeben, aber nicht in der Konsole gedruckt. Viele \`qda_*()\`-Funktionen, die etwas ändern, geben so ihr Ergebnis zurück.
- **Funktionen mit Punkt am Anfang** (\`.resolve_source\`, \`.snap\`) sind in jellyqda **intern**: nicht exportiert, nur für das Paket selbst. Von außen erreichst du sie mit \`jellyqda:::.snap\` (drei Doppelpunkte).

**Apply-Familie** statt Schleifen: \`lapply(x, f)\` gibt eine Liste zurück, \`vapply(x, f, numeric(1))\` einen Vektor mit garantiertem Typ. Mehr dazu im Skill „R-Idiome“.`,
  quiz: [
    { q: "Was gibt die Funktion zurück?", code: "f <- function(x) {\n  y <- x + 1\n  y * 2\n}\nf(3)", o: ["4", "6", "8", "NULL"], a: 2, w: "Der letzte Ausdruck (y * 2 = 8) ist der Rückgabewert." },
    { q: "Was bedeutet der Punkt am Anfang von `.resolve_source`?", o: ["Die Funktion ist veraltet", "Konvention: interne Hilfsfunktion, nicht exportiert", "Die Funktion ist schneller", "Sie ist nur für Tests"], a: 1, w: "In R versteckt ein führender Punkt Objekte bei ls(). jellyqda nutzt das als Konvention für interne Helfer." },
    { q: "Was macht `invisible(x)`?", o: ["Löscht x", "Gibt x zurück, ohne es in der Konsole zu drucken", "Macht x schreibgeschützt", "Verschlüsselt x"], a: 1, w: "Praktisch für Funktionen, die vor allem etwas tun, aber trotzdem ein Ergebnis liefern." },
    { t: "in", q: "Wie rufst du eine nicht exportierte Funktion `.snap` aus dem Paket jellyqda auf? (Präfix mit Doppelpunkten)", a: ["jellyqda:::.snap", "jellyqda:::.snap()"], w: "Drei Doppelpunkte greifen in den Namensraum, auch auf interne Objekte. Die Tests machen das oft." }
  ]
},
{
  id: "g-r3", branch: "grund", title: "R-Idiome in jellyqda", short: "R 3", req: ["g-r2"], xp: 40,
  files: ["R/utils.R"],
  lesson: `
Diese Muster kommen im jellyqda-Code ständig vor. Wenn du sie erkennst, liest du den Code viel schneller.

**\`%||%\` – Standardwert für NULL.** Definiert in [[R/utils.R]]:

{{src:R/utils.R|\`%||%\` <-|1}}

\`input$x %||% ""\` heißt: nimm \`input$x\`, und wenn es \`NULL\` ist, nimm \`""\`.

**\`vapply\` mit festem Typ.** Statt einer Schleife:

\`\`\`r
vapply(codes$id, function(i) length(.code_descendants(codes, i)), numeric(1))
\`\`\`

\`numeric(1)\` garantiert: Jedes Ergebnis ist genau eine Zahl. Sonst bricht R ab, statt still etwas Falsches zu liefern.

**\`seq_len(n)\` statt \`1:n\`.** Bei \`n = 0\` ergibt \`1:0\` den Vektor \`1 0\` (zwei Durchläufe!), \`seq_len(0)\` ist leer. Darum steht im Code überall \`for (i in seq_len(nrow(ev)))\`.

**\`match.arg\` für Auswahl-Argumente.**

\`\`\`r
f <- function(unit = c("segment", "document")) {
  unit <- match.arg(unit)   # ohne Angabe: "segment"; Tippfehler -> Fehler
}
\`\`\`

**\`on.exit\` fürs Aufräumen.** In den Tests: \`on.exit(qda_close(), add = TRUE)\`, damit das Projekt auch nach einem Fehler geschlossen wird.

**\`tryCatch\`** fängt Fehler ab: In [[log_event]] darf ein misslungenes Auto-Backup die eigentliche Aktion nicht kaputtmachen.

{{src:R/utils.R|tryCatch(qda_backup(quiet = TRUE|1}}

**Environments als Zustand.** \`.jellyqda_env <- new.env()\` ist ein veränderbarer Behälter. Er hält die offene Datenbankverbindung, den Text-Cache und den Undo-Stapel. Eine Environment wird **per Referenz** weitergegeben, deshalb sehen alle Funktionen denselben Zustand.

**\`<<-\`** weist einer Variable in der umgebenden Funktion zu. [[.code_tree]] nutzt das in der rekursiven Funktion \`walk\`, die den Codebaum durchläuft.

**\`sprintf\`** baut Texte: \`sprintf("Coding %d in %s", 3L, "Interview 1")\`.`,
  quiz: [
    { q: "Was ergibt der Code?", code: "NULL %||% \"leer\"", o: ["NULL", "\"leer\"", "NA", "Fehler"], a: 1, w: "%||% liefert die rechte Seite, wenn die linke NULL ist." },
    { q: "Was ergibt der Code?", code: "n <- 0\nfor (i in 1:n) print(i)", o: ["Gibt nichts aus", "Gibt 1 und 0 aus", "Fehler", "Gibt 0 aus"], a: 1, w: "1:0 ist c(1, 0). Genau deshalb nutzt jellyqda seq_len(n)." },
    { q: "Was ergibt der Code?", code: "f <- function(unit = c(\"segment\", \"document\")) match.arg(unit)\nf()", o: ["c(\"segment\", \"document\")", "\"segment\"", "\"document\"", "Fehler"], a: 1, w: "Ohne Angabe nimmt match.arg die erste Möglichkeit." },
    { q: "Warum hält jellyqda die Verbindung in einer Environment (.jellyqda_env) statt in einer normalen Variable?", o: ["Environments sind schneller", "Eine Environment ist veränderbar und wird per Referenz geteilt, alle Funktionen sehen denselben Zustand", "Weil R keine globalen Variablen hat", "Damit die Verbindung verschlüsselt ist"], a: 1, w: "Der Namensraum eines Pakets ist nach dem Laden gesperrt. Eine Environment darin kann aber verändert werden." },
    { q: "Was passiert bei vapply(1:3, function(i) c(i, i), numeric(1))?", o: ["Ergibt 1 1 2 2 3 3", "Fehler, weil jedes Ergebnis Länge 2 hat", "Ergibt eine Liste", "Ergibt 1 2 3"], a: 1, w: "vapply prüft den Typ und die Länge. Das schützt vor stillen Fehlern." }
  ]
},
{
  id: "g-pkg", branch: "grund", title: "Anatomie eines R-Pakets", short: "R-Paket", req: ["g-r2", "g-git"], xp: 40,
  files: ["DESCRIPTION", "NAMESPACE", "R/jellyqda-package.R", "man/qda_open.Rd", "inst/extdata/README.md", "install_jellyqda.R"],
  lesson: `
jellyqda ist ein **R-Paket**. Ein Paket hat eine feste Ordnerstruktur, die R kennt:

- [[DESCRIPTION]]: Name, Version (z. B. \`0.11.0\`), Autorin, Lizenz und die **Abhängigkeiten**. Unter \`Imports\` stehen Pakete, die immer installiert sein müssen (DBI, RSQLite, digest, jsonlite … und seit 0.11.0 auch \`shiny\` und \`readxl\`, damit die App gleich nach der Installation läuft). Unter \`Suggests\` stehen optionale, die nur zum Entwickeln gebraucht werden, etwa \`testthat\` für die Tests oder \`knitr\` für die Anleitung.
- **R/**: der gesamte R-Code. R erlaubt hier ==keine Unterordner==. Deshalb tragen die App-Dateien das Präfix \`app_\` und die Übersetzungen das Präfix \`i18n_\`.
- [[NAMESPACE]]: welche Funktionen exportiert werden. Diese Datei wird **automatisch** von roxygen2 erzeugt (erste Zeile: „do not edit by hand“).
- **man/**: Hilfeseiten (\`?qda_open\`), ebenfalls von roxygen2 erzeugt.
- **inst/**: wird bei der Installation 1:1 mitkopiert. \`inst/app/www\` enthält CSS und JS der App, \`inst/extdata\` Beispiel-Interviews.
- **tests/testthat/**: automatische Tests.
- **vignettes/**, **docs/**, **website/**, **dev/**: Anleitungen, Wiki, Webseite, Entwickler-Werkzeuge.

**roxygen2-Kommentare** stehen direkt über der Funktion und beginnen mit \`#'\`:

{{src:R/open.R|#' Open (or create)|22}}

- \`@param\` beschreibt Argumente, \`@return\` den Rückgabewert.
- \`@export\` macht die Funktion für Nutzer sichtbar (landet in NAMESPACE).
- \`@noRd\` heißt: keine Hilfeseite erzeugen (für interne Helfer).
- \`@examples\` sind lauffähige Beispiele. CRAN führt sie bei der Prüfung aus.

Auf Dateien in \`inst/\` greift der Code nach der Installation mit \`system.file()\` zu, z. B. \`system.file("app", "www", package = "jellyqda")\` in [[.jellyqda_assets]].

**Installieren und entwickeln**:

\`\`\`r
devtools::load_all()     # Paket aus dem Ordner laden, ohne Installation
devtools::document()     # roxygen -> NAMESPACE + man/
devtools::test()         # Tests ausführen
devtools::check()        # volle R CMD check-Prüfung
\`\`\`

Für Endnutzer gibt es [[install_jellyqda.R]], ein Skript, das alle Abhängigkeiten installiert.`,
  quiz: [
    { q: "Warum heißen die App-Dateien app_server_coding.R usw. statt app/server/coding.R?", o: ["Reine Geschmackssache", "R erlaubt im Ordner R/ keine Unterordner", "Weil Shiny das verlangt", "Damit Git sie findet"], a: 1, w: "Das Präfix ersetzt die Ordnerstruktur und hält zusammengehörige Dateien in der Sortierung beieinander." },
    { q: "Wie entsteht die Datei NAMESPACE?", o: ["Von Hand geschrieben", "Automatisch durch roxygen2 aus den @export-Tags", "Von Git", "Bei jedem Start der App"], a: 1, w: "devtools::document() liest die #'-Kommentare und schreibt NAMESPACE und man/." },
    { q: "Was bedeutet `@noRd` in einem roxygen-Block?", o: ["Die Funktion wird nicht exportiert und bekommt keine Hilfeseite", "Die Funktion ist veraltet", "Die Funktion nutzt keine Datenbank", "Die Funktion läuft nicht unter Windows"], a: 0, w: "jellyqda markiert damit interne Helfer." },
    { q: "Wo liegen nach der Installation die CSS- und JS-Dateien der App?", o: ["In R/", "Im Ordner app/www des installierten Pakets (aus inst/app/www)", "Im Projektordner", "Im Internet"], a: 1, w: "inst/ wird 1:1 installiert, ohne das inst/. system.file() findet den Pfad." },
    { q: "Welche Abhängigkeit steht unter Suggests (optional) statt Imports?", o: ["RSQLite", "DBI", "testthat", "jsonlite"], a: 2, w: "testthat braucht nur, wer die Tests laufen lässt. shiny war bis 0.10.0 optional, steht aber seit 0.11.0 unter Imports: Die App soll gleich nach install.packages() laufen." }
  ]
},
{
  id: "g-regex", branch: "grund", title: "Reguläre Ausdrücke", short: "Regex", req: ["g-r1"], xp: 30, lab: "regex",
  files: ["R/segments.R"],
  lesson: `
Ein **regulärer Ausdruck** (Regex) beschreibt ein Textmuster. jellyqda braucht Regex z. B., um in Transkripten **Sprecherwechsel** zu erkennen.

Die wichtigsten Bausteine:

- \`^\` Zeilenanfang, \`$\` Zeilenende
- \`[0-9]\` eine Ziffer, \`[ \\t]\` Leerzeichen oder Tab
- \`?\` optional, \`*\` beliebig oft, \`+\` mindestens einmal, \`{1,2}\` ein- bis zweimal
- \`( … )\` Gruppe, \`\\[\` eine echte eckige Klammer
- \`\\p{L}\` ein **Buchstabe** in jeder Sprache (auch ä, ö, ß), \`\\p{N}\` eine Ziffer

In R steht ein Regex in einem String. Darum wird jeder Backslash **verdoppelt**: \`"\\\\p{L}"\` im Code ist der Regex \`\\p{L}\`.

Das Sprecher-Muster aus [[R/segments.R]]:

{{src:R/segments.R|.SPEAKER_PATTERN <- paste0|3}}

Gelesen von links nach rechts:

- \`^[ \\t]*\`: am Zeilenanfang, eventuell Leerraum,
- \`(\\[?[0-9]{1,2}:[0-9]{2}(:[0-9]{2})?…\\]?[ \\t]*)?\`: optional ein Zeitstempel wie \`[00:01:12]\`,
- \`\\p{L}[\\p{L}\\p{N}_-]{0,24}\`: ein **einzelnes** Wort als Sprecherkürzel (\`I\`, \`B1\`, \`Interviewerin\`),
- \`:([ \\t]|$)\`: ein Doppelpunkt, dann Leerzeichen oder Zeilenende.

Weil das Kürzel nur **ein Wort** sein darf, zählt „Er sagte: …“ nicht als Sprecherwechsel. Haben mindestens **zwei** Zeilen eines Dokuments einen Zeitstempel, nimmt jellyqda nur noch Zeilen **mit** Zeitstempel (\`.SPEAKER_TS_PATTERN\`), damit Kopfzeilen wie „Projekt: …“ nicht als Sprecher gelten.

Die Regel in [[.auto_segments]]: Ein neues Segment beginnt an jeder Sprecherzeile und nach jeder Leerzeile; alle anderen Zeilen gehören zum laufenden Segment.

In R prüft man Muster z. B. mit \`grepl(muster, text, perl = TRUE)\` oder mit den \`stringi\`-Funktionen. Teste das Muster unten im **Regex-Labor**.`,
  quiz: [
    { q: "Welche Zeile erkennt das Sprecher-Muster als neuen Sprecherwechsel?", o: ["Er sagte: Das war schwer.", "[00:02:15] B: Also, ich…", "Das Wetter: schön", "– Pause –"], a: 1, w: "Zeitstempel optional, dann ein Wort als Kürzel, dann Doppelpunkt. „Er sagte“ sind zwei Wörter; „Das Wetter“ ebenso." },
    { q: "Was bedeutet `\\p{L}`?", o: ["Ein kleiner Buchstabe a–z", "Irgendein Buchstabe, auch Umlaute", "Eine Zeile", "Ein Leerzeichen"], a: 1, w: "Unicode-Eigenschaft „Letter“. Damit funktionieren auch „Befragte“ oder „Ärztin“." },
    { q: "Warum steht im R-Code \"\\\\p{L}\" mit zwei Backslashes?", o: ["Tippfehler", "Im R-String wird \\\\ zu einem Backslash, der Regex sieht dann \\p{L}", "Zwei Buchstaben", "Für Windows-Pfade"], a: 1, w: "Der String-Parser frisst einen Backslash, der Regex-Motor bekommt den anderen." },
    { t: "in", q: "Welches Zeichen steht im Regex für „Zeilenanfang“?", a: ["^"], w: "^ am Anfang, $ am Ende." }
  ]
},

/* ===================================================================== SQL */
{
  id: "g-sql", branch: "grund", title: "SQL & SQLite", short: "SQL", req: ["start"], xp: 40, lab: "sql",
  files: ["R/schema.R"],
  lesson: `
**Eine Datenbank ist ein Schrank voller Tabellen.** Eine \`.jellyqda\`-Datei ist so ein Schrank. Das Programm dafür heißt **SQLite**: eine Datenbank, die komplett in **einer einzigen Datei** steckt.

**Eine Tabelle sieht aus wie eine Excel-Liste.** Jede **Zeile** ist ein Eintrag. Jede **Spalte** ist eine Eigenschaft. Die Tabelle \`codes\` (deine Themen) sieht zum Beispiel so aus:

\`\`\`text
id | label        | parent_id
 1 | Motivation   | (leer)
 2 | intrinsisch  | 1
 4 | Team         | (leer)
\`\`\`

**Jede Zeile hat eine Nummer: die \`id\`.** Sie ist wie eine Hausnummer. Mit ihr kann man genau eine Zeile finden. \`parent_id = 1\` heißt: „Mein Eltern-Code ist der mit der Hausnummer 1“, also Motivation.

**Tabellen zeigen aufeinander.** Die Tabelle \`codings\` (deine Markierungen) speichert **nicht** den Namen des Dokuments, sondern nur dessen Hausnummer:

\`\`\`text
id | source_id | code_id | start | end
 1 |     1     |    2    |  57   | 101
 2 |     1     |    4    | 103   | 163
\`\`\`

\`source_id = 1\` heißt: „Diese Markierung gehört zum Dokument mit der Hausnummer 1.“ Den **Namen** dieses Dokuments findest du in einer anderen Tabelle, \`sources\`. Warum so umständlich? Weil der Name dann nur an **einer** Stelle steht. Benennst du das Dokument um, stimmt es überall.

**SQL ist die Sprache, um Fragen an Tabellen zu stellen.** Eine Frage beginnt fast immer so:

\`\`\`sql
SELECT label FROM codes WHERE parent_id IS NULL;
\`\`\`

Lies das wie einen Satz: „**Zeig mir** die Spalte label **aus der Tabelle** codes, **aber nur die Zeilen, bei denen** parent_id leer ist.“ Ergebnis: Motivation, Team. Tippe im Code auf ein Wort, und du bekommst es erklärt.

**Jetzt der wichtigste Trick: JOIN.** Du willst sehen: „Markierung 1 gehört zu **Interview_01.txt**“ statt „gehört zu 1“. Dazu legst du zwei Tabellen nebeneinander:

\`\`\`sql
SELECT c.id, c.source_id, s.name
FROM codings c
JOIN sources s ON s.id = c.source_id;
\`\`\`

Zeile für Zeile:

- \`FROM codings c\`: Nimm die Tabelle codings. Ab jetzt heißt sie kurz **c** (ein Spitzname, „Alias“).
- \`JOIN sources s\`: Hänge die Tabelle sources daneben. Spitzname **s**.
- \`ON s.id = c.source_id\`: **Welche** Zeile aus sources passt zu welcher Markierung? Die, deren Hausnummer (\`s.id\`) gleich der Dokumentnummer der Markierung (\`c.source_id\`) ist.
- \`SELECT c.id, c.source_id, s.name\`: Zeig mir die id der Markierung, ihre Dokumentnummer und den Namen aus sources.

Ohne \`ON\` wüsste die Datenbank nicht, welche Zeilen zusammengehören. Sie würde **jede** Markierung mit **jedem** Dokument kombinieren. Das ist fast nie gewollt.

**Zeilen ändern** geht mit vier Befehlen: \`SELECT\` (lesen), \`INSERT\` (neue Zeile), \`UPDATE\` (ändern), \`DELETE\` (löschen).

**Regeln, die die Datenbank selbst durchsetzt:**

- \`NOT NULL\`: Dieses Feld darf nicht leer sein.
- \`CHECK (start >= 1 AND end >= start)\`: Eine Markierung kann nicht vor Zeichen 1 beginnen oder rückwärts laufen.
- \`REFERENCES … ON DELETE CASCADE\`: Wird ein Code gelöscht, verschwinden seine Markierungen automatisch mit. Das funktioniert aber nur, wenn \`PRAGMA foreign_keys = ON\` eingeschaltet ist. Genau das macht [[qda_open]] gleich nach dem Öffnen.

**So spricht R mit der Datenbank** (Paket DBI):

\`\`\`r
DBI::dbGetQuery(con, "SELECT * FROM codes WHERE id = ?", params = list(3))
\`\`\`

Das \`?\` ist ein Platzhalter. Der echte Wert (3) kommt getrennt in \`params\`. So kann ein Codename wie „O'Brien“ mit Apostroph den SQL-Satz nicht kaputtmachen.

Unten im **SQL-Labor** spielst du erst das JOIN-Spiel (Zeilen von Hand verbinden) und gehst dann eine echte Abfrage **Schritt für Schritt** durch.`,
  quiz: [
    { q: "Was bewirkt `ON DELETE CASCADE` bei codings.code_id?", o: ["Das Löschen eines Codes ist verboten", "Löscht man einen Code, werden seine Codings mitgelöscht", "Codings werden in den Papierkorb verschoben", "Nichts"], a: 1, w: "Die Datenbank räumt abhängige Zeilen selbst auf, vorausgesetzt PRAGMA foreign_keys = ON ist gesetzt." },
    { q: "Warum steht in qda_open() `PRAGMA foreign_keys = ON`?", o: ["Es ist in SQLite standardmäßig aus und muss pro Verbindung eingeschaltet werden", "Es beschleunigt Abfragen", "Es verschlüsselt die Datei", "Es ist für Backups nötig"], a: 0, w: "Ohne das würden CASCADE und REFERENCES ignoriert." },
    { q: "Was liefert diese Abfrage?", code: "SELECT COUNT(*) FROM codings WHERE source_id = 2;", o: ["Alle Codings von Dokument 2", "Die Anzahl der Codings in Dokument 2", "Die Länge von Dokument 2", "Den Code mit id 2"], a: 1, w: "COUNT(*) zählt die Zeilen, die WHERE übrig lässt." },
    { q: "Warum benutzt jellyqda `params = list(...)` mit `?` statt sprintf in SQL?", o: ["Weil sprintf in R langsam ist", "Werte werden sicher übergeben, kein SQL-Injection-Risiko, keine Probleme mit Anführungszeichen im Text", "Weil SQLite kein sprintf kennt", "Für Mehrsprachigkeit"], a: 1, w: "Ein Codename wie O'Brien würde sonst den SQL-Text zerbrechen." },
    { t: "in", q: "Mit welchem SQL-Schlüsselwort verbindest du zwei Tabellen über einen Schlüssel?", a: ["JOIN", "join", "INNER JOIN"], w: "z. B. FROM codings c JOIN codes k ON k.id = c.code_id" }
  ]
},

/* ===================================================================== WEB */
{
  id: "g-web", branch: "grund", title: "HTML & CSS", short: "HTML/CSS", req: ["start"], xp: 30, lab: "css",
  files: ["inst/app/www/css/02-document.css", "inst/app/www/css/07-dark-mode.css"],
  lesson: `
**HTML** beschreibt die Struktur einer Seite mit **Elementen**: \`<div>\`, \`<p>\`, \`<button>\`, \`<mark>\`. Elemente haben **Attribute**: \`<mark class="ovl" data-cid="12">\`. Attribute mit \`data-\` sind frei erfundene Datenfelder. jellyqda speichert darin z. B. die id eines Codings, damit JavaScript beim Klick weiß, welches gemeint ist.

**CSS** gestaltet diese Elemente. Eine Regel besteht aus **Selektor** und **Deklarationen**:

\`\`\`css
#doc mark { padding: 0 1px; border-radius: 3px; }   /* alle <mark> in #doc */
.ovl { background: #eee; }                           /* Klasse ovl */
mark[data-cid] { cursor: pointer; }                  /* mit Attribut */
\`\`\`

- \`#id\` wählt per id, \`.klasse\` per Klasse, \`a b\` ist „b irgendwo in a“.
- **Kaskade**: Spätere Regeln gewinnen bei gleicher Spezifität. jellyqda lädt die CSS-Dateien in **Namensreihenfolge** (01 … 12). Darum kann \`07-dark-mode.css\` die Farben aus 01–06 überschreiben.
- **Pseudo-Elemente** \`::before\` und \`::after\` erzeugen sichtbaren Inhalt, der **nicht** zum Text des Dokuments gehört.

Das letzte ist für jellyqda entscheidend. Die Segmentnummern („Seg 3“) im Dokument kommen aus CSS:

{{src:inst/app/www/css/02-document.css|::before|6}}

Warum? Der Browser berechnet Zeichenpositionen aus dem **sichtbaren Text** von \`#doc\`. Stünde „Seg 3“ als echter Text dort, wären alle Offsets danach verschoben. \`::before\`-Inhalt zählt nicht mit.

**Variablen** (Custom Properties) wie \`--jq-page\` und \`var(--jq-page)\` erlauben Themes. **Dark Mode** schaltet jellyqda über das Attribut \`data-bs-theme="dark"\` am \`<html>\`-Element um (Farbmodus von Bootstrap 5.3). Die Regeln dazu stehen in [[inst/app/www/css/07-dark-mode.css]], der Schalter in [[inst/app/www/js/08-display.js]].

Im **CSS-Labor** bearbeitest du die Darstellung eines kleinen jellyqda-Dokuments live.`,
  quiz: [
    { q: "Welcher Selektor trifft alle <mark>-Elemente mit Attribut data-cid innerhalb von #doc?", o: [".doc mark.cid", "#doc mark[data-cid]", "mark#doc[cid]", "#doc > .data-cid"], a: 1, w: "#doc = id, Leerzeichen = Nachfahre, [data-cid] = Attribut vorhanden." },
    { q: "Warum stehen Segmentnummern als CSS ::before statt als Text im HTML?", o: ["Weil es hübscher aussieht", "::before-Inhalt zählt nicht zum Text, die Zeichenpositionen bleiben exakt", "Weil HTML keine Zahlen kann", "Für den Dark Mode"], a: 1, w: "Das ist die zentrale Invariante von render.R: sichtbarer Text = eingefrorener Text, Zeichen für Zeichen." },
    { q: "Zwei Regeln mit gleicher Spezifität setzen verschiedene Farben. Welche gewinnt?", o: ["Die erste", "Die spätere", "Die kürzere", "Keine"], a: 1, w: "Darum ist die Ladereihenfolge der CSS-Dateien (01, 02, …) wichtig." },
    { t: "in", q: "Mit welchem Präfix beginnen frei definierbare HTML-Datenattribute?", a: ["data-", "data"], w: "z. B. data-cid, data-codeid, data-mid" }
  ]
},
{
  id: "g-js", branch: "grund", title: "JavaScript-Grundlagen", short: "JS", req: ["g-web"], xp: 40, lab: "js",
  files: ["inst/app/www/js/01-helpers.js"],
  lesson: `
**JavaScript** (JS) läuft im Browser. In jellyqda macht JS alles, was sofort reagieren muss: Textauswahl messen, Klicks weiterleiten, Tastenkürzel, Drag & Drop.

Grundbausteine:

\`\`\`js
var n = 3;                         // Variable (jellyqda nutzt meist var)
var s = "Interview";
s.length                           // 9
function verdopple(x) { return x * 2; }
var codes = ["A", "B"];            // Array
var c = {start: 5, end: 12};       // Objekt
c.start                            // 5
if (n > 2) { … } else { … }
\`\`\`

**Ereignisse**: JS reagiert auf Klicks, Mausloslassen, Tasten. jellyqda nutzt jQuery (\`$\`), das in Shiny mitgeliefert wird:

\`\`\`js
$(document).on('click', '[data-codeid]', function(e) {
  var id = parseInt(this.getAttribute('data-codeid'), 10);
  Shiny.setInputValue('sel_code', id);
});
\`\`\`

Dieses Muster heißt **delegierte Ereignisbehandlung**: Der Handler hängt am ganzen Dokument und prüft, ob das Ziel passt. Das funktioniert auch für Elemente, die der Server später neu zeichnet.

**Eine Falle bei Texten**: \`"😀".length\` ist in JS **2**, in R ist \`nchar("😀")\` **1**. JS zählt UTF-16-Einheiten, R zählt Unicode-Zeichen. Ein Emoji vor einer Markierung würde jedes Coding um eine Stelle verschieben. Darum zählt jellyqda im Browser mit einer eigenen Funktion:

{{fn:jqCpLen|5}}

Der Regex \`/[\\uD800-\\uDBFF][\\uDC00-\\uDFFF]/g\` findet **Surrogat-Paare** (Zeichen außerhalb der Grundebene, z. B. Emoji) und zieht sie einmal ab.

**Übersetzung im Browser**: [[jqT]] schlägt einen deutschen Text im Katalog \`window.jqI18n\` nach. Ohne Katalog bleibt der deutsche Text.

Teste im **JS-Labor**: \`"😀abc".length\` gegen \`jqCpLen("😀abc")\`.`,
  quiz: [
    { q: "Was ergibt `\"😀ab\".length` in JavaScript?", o: ["3", "4", "2", "1"], a: 1, w: "Das Emoji besteht aus zwei UTF-16-Einheiten (Surrogat-Paar), plus a und b." },
    { q: "Was gibt jqCpLen(\"😀ab\") zurück?", o: ["2", "3", "4", "1"], a: 1, w: "Länge 4 minus ein Surrogat-Paar = 3, genau wie nchar() in R." },
    { q: "Warum hängt jellyqda Klick-Handler mit $(document).on('click', selector, …) an das ganze Dokument?", o: ["Damit Klicks schneller sind", "Damit sie auch für Elemente funktionieren, die der Server später neu rendert", "Weil Shiny das verlangt", "Wegen des Dark Mode"], a: 1, w: "Shiny ersetzt Listen und Dokument ständig durch neues HTML. Direkt angehängte Handler gingen dabei verloren." },
    { q: "Was macht jqT('Speichern') ohne englischen Katalog?", o: ["Gibt 'Save' zurück", "Gibt 'Speichern' zurück", "Gibt undefined zurück", "Wirft einen Fehler"], a: 1, w: "Deutsch ist die Quellsprache. Ohne Katalog bleibt der Text, wie er ist." }
  ]
},
{
  id: "g-shiny", branch: "grund", title: "Shiny: reaktive Programmierung", short: "Shiny", req: ["g-r2", "g-js"], xp: 50,
  files: ["R/app.R", "R/app_server.R"],
  lesson: `
**Shiny** baut Web-Apps in R. Eine Shiny-App hat zwei Teile:

- **UI**: erzeugt das HTML der Seite (bei jellyqda [[.jellyqda_ui]] in [[R/app_ui.R]]).
- **Server**: eine Funktion \`function(input, output, session)\`, die auf Eingaben reagiert (bei jellyqda [[.jellyqda_server]]).

Browser und R-Server sind über eine **WebSocket-Verbindung** verbunden. Alles läuft lokal auf \`127.0.0.1\`.

**Inputs**: Jede Eingabe im Browser hat eine id. Im Server liest du sie als \`input$id\`. jellyqda setzt viele Inputs direkt aus JavaScript:

\`\`\`js
Shiny.setInputValue('selection', {start: 120, end: 245, text: "…"}, {priority: 'event'});
\`\`\`

\`{priority: 'event'}\` sorgt dafür, dass der Server auch dann reagiert, wenn derselbe Wert zweimal kommt.

**Reaktivität**: Statt „wenn X, dann Y aufrufen“ beschreibst du Abhängigkeiten. Shiny rechnet nach, wenn sich etwas ändert.

\`\`\`r
rv <- shiny::reactiveValues(src = NULL, tick = 0)   # reaktiver Zustand
shiny::observeEvent(input$assign_code, {             # reagiert auf ein Ereignis
  qda_code(rv$src, input$assign_code, start = …, end = …)
  rv$tick <- rv$tick + 1                              # löst Neuzeichnen aus
})
output$doc <- shiny::renderUI({                      # wird neu berechnet,
  rv$tick                                            # wenn rv$tick sich ändert
  htmltools::HTML(.render_doc_html(rv$src))
})
\`\`\`

- \`reactiveValues\`: Zustand, der Abhängigkeiten auslöst.
- \`observeEvent(x, {...})\`: führt Code aus, wenn \`x\` sich ändert. Seiteneffekte wie Speichern gehören hierhin.
- \`renderUI\` / \`renderText\`: berechnen Ausgaben neu, sobald ein gelesener reaktiver Wert sich ändert.
- \`isolate(x)\`: liest \`x\`, ohne eine Abhängigkeit anzulegen.

**Vom Server zum Browser** geht es mit \`session$sendCustomMessage("jellyqdaScroll", list(cid = 12))\`; JS empfängt das mit \`Shiny.addCustomMessageHandler('jellyqdaScroll', function(msg) {...})\`.

Das jellyqda-Muster mit \`rv$tick\` und \`bump()\` lernst du im Skill „Server: rv, bump & observeEvent“.`,
  quiz: [
    { q: "Wie liest der Server den Wert, den JS mit Shiny.setInputValue('selection', …) gesetzt hat?", o: ["session$selection", "input$selection", "output$selection", "rv$selection"], a: 1, w: "Jeder Input ist im Server als input$<id> lesbar." },
    { q: "Wofür ist observeEvent da?", o: ["Um HTML zu erzeugen", "Um bei einem Ereignis Code mit Seiteneffekten auszuführen, z. B. speichern", "Um CSS zu laden", "Um die App zu beenden"], a: 1, w: "render*-Funktionen berechnen Ausgaben, observeEvent führt Aktionen aus." },
    { q: "Was bewirkt `{priority: 'event'}` bei setInputValue?", o: ["Der Wert wird verschlüsselt", "Der Server reagiert auch, wenn derselbe Wert erneut gesendet wird", "Der Wert wird zuerst verarbeitet", "Der Wert wird gespeichert"], a: 1, w: "Normalerweise ignoriert Shiny unveränderte Werte. Ein Klick auf denselben Code soll aber jedes Mal wirken." },
    { q: "Wie schickt der R-Server eine Nachricht an JavaScript?", o: ["input$send()", "session$sendCustomMessage(type, msg)", "Shiny.setInputValue", "print()"], a: 1, w: "JS empfängt sie mit Shiny.addCustomMessageHandler(type, fn)." },
    { t: "order", q: "Ordne den Weg eines Klicks auf einen Code.", items: ["JS: Shiny.setInputValue('assign_code', id)", "R: observeEvent(input$assign_code, …)", "R: qda_code() schreibt in SQLite", "R: bump() erhöht rv$tick", "R: renderUI zeichnet das Dokument neu"] }
  ]
}
);
