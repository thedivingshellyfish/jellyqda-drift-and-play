/* jellyqda-Lernwelt – Inhalte, Teil 2: jellyqda selbst (Kern, Analyse, Team, App, Meisterschaft) */
window.JQC = window.JQC || { skills: [], glossary: [] };

JQC.skills.push(
/* ===================================================================== KERN */
{
  id: "k-map", branch: "kern", title: "Landkarte des Repositorys", short: "Landkarte", req: ["start"], xp: 30, view: "files",
  files: ["R/jellyqda-package.R", "inst/app/www/README.md", "NEWS.md"],
  lesson: `
Bevor du einzelne Funktionen liest, brauchst du eine Karte. Öffne dazu nebenbei den **Datei-Explorer** (Menü „Dateien“).

**R/** ist das Herz. Die Dateien lassen sich in Gruppen ordnen:

- **Projekt & Zustand**: \`open.R\`, \`utils.R\`, \`schema.R\`, \`backup.R\`
- **Daten-API**: \`import.R\`, \`import_survey.R\`, \`pseudonymise.R\`, \`sources.R\`, \`codes.R\`, \`coding.R\`, \`segments.R\`, \`memos.R\`, \`summary.R\`, \`cases*.R\`
- **Protokoll & Undo**: \`events.R\`, \`history.R\`, \`undo.R\`
- **Analyse**: \`stats.R\`, \`analysis.R\`, \`units.R\`, \`query.R\`, \`cooccurrence.R\`, \`portrait.R\`, \`stopwords.R\`
- **Grafiken**: \`plot_svg.R\`, \`plot_cooccurrence.R\`, \`plot_network.R\`, \`plot_portrait.R\`
- **Team**: \`intercoder*.R\`, \`merge.R\`
- **Ausgabe**: \`render.R\`, \`view.R\`, \`export.R\`, \`export_qdpx.R\`, \`report_*.R\`
- **App**: \`app.R\`, \`app_ui.R\`, \`app_helpers.R\`, \`app_server.R\`, \`app_server_*.R\`, \`addins.R\`
- **Sprache**: \`i18n.R\`, \`i18n_lookup.R\`, \`i18n_catalog_*.R\`

Jede Datei beginnt mit einem **Kopfkommentar** im Format \`# jellyqda :: datei.R -- Zweck\`. Lies den immer zuerst. Die Paketdatei [[R/jellyqda-package.R]] sagt sogar ausdrücklich, wo man anfangen soll:

{{src:R/jellyqda-package.R|Start reading here|4}}

**inst/app/www/** enthält die Browser-Seite der App: 19 JS-Dateien und 12 CSS-Dateien, nummeriert und in dieser Reihenfolge zu **einer** Datei zusammengefügt. Die Übersicht steht in [[inst/app/www/README.md]].

**tests/testthat/** enthält rund 40 Testdateien, eine pro Thema (\`test-segments.R\`, \`test-render-offsets.R\` …).

Die Datei [[NEWS.md]] erzählt die Geschichte: Mit jeder Version kamen Funktionen und damit Dateien dazu (0.8.0 Intercoder, 0.9.0 Grafiken und REFI-QDA, 0.10.0 Fälle, Zusammenführen, Pseudonyme).

Im Datei-Explorer kannst du jede Datei als **„verstanden“** abhaken. Ziel: alle R-Dateien.`,
  quiz: [
    { q: "Wo stehen die Browser-Dateien (JS, CSS) der App im Repository?", o: ["R/www/", "inst/app/www/", "website/", "docs/"], a: 1, w: "inst/ wird bei der Installation mitkopiert, daher dort." },
    { q: "In welcher Gruppe liegt history.R?", o: ["Analyse", "Protokoll & Undo", "App", "Grafiken"], a: 1, w: "history.R baut Undo/Redo aus Schnappschüssen im Audit-Trail." },
    { q: "Womit beginnt jede R-Datei in jellyqda?", o: ["Mit library(jellyqda)", "Mit einem Kopfkommentar „# jellyqda :: datei.R -- Zweck“", "Mit der Lizenz", "Mit einem Test"], a: 1, w: "Die Kopfzeilen sind die schnellste Orientierung." },
    { q: "Welche Datei würdest du öffnen, um zu verstehen, wie Dokumente in die Datenbank kommen?", o: ["R/render.R", "R/import.R", "R/view.R", "R/stats.R"], a: 1 }
  ]
},
{
  id: "k-open", branch: "kern", title: "Projektdatei & aktiver Zustand", short: "Projekt", req: ["g-pkg", "g-sql"], xp: 50,
  files: ["R/open.R", "R/utils.R"], fns: ["qda_open", "qda_close", "qda_project", "qda_con", "qda_is_open", ".texts", ".resolve_source"],
  lesson: `
Alles beginnt mit [[qda_open]]. Die Funktion macht aus einem Pfad ein **aktives Projekt**:

{{fn:qda_open|28}}

Schritt für Schritt:

- Pfad normalisieren und \`.jellyqda\` anhängen, falls die Endung fehlt.
- Ein schon offenes Projekt schließen. Es gibt immer **nur ein** aktives Projekt.
- Mit \`DBI::dbConnect(RSQLite::SQLite(), path)\` verbinden. Existiert die Datei nicht, legt SQLite sie an.
- \`PRAGMA busy_timeout = 5000\`: bis zu 5 s warten, wenn die Datei kurz gesperrt ist. \`PRAGMA foreign_keys = ON\`: Fremdschlüssel aktivieren.
- \`create_schema(con)\` legt fehlende Tabellen an oder ergänzt Spalten (Migration).
- Den Zustand in \`.jellyqda_env\` speichern: Verbindung, Pfad, leerer Text-Cache, leerer Undo-Stapel.
- \`log_event("project_create" / "project_open")\` ins Protokoll schreiben.

**Der globale Zustand** \`.jellyqda_env\` (definiert in [[R/utils.R]]) ist der Grund, warum du nach \`qda_open()\` bei keiner Funktion mehr die Datei angeben musst. Jede Funktion holt sich die Verbindung mit [[qda_con]]:

{{fn:qda_con|8}}

**Der Text-Cache** [[.texts]]: Eingefrorene Texte ändern sich nie, und ids werden nie wiederverwendet. Darum darf jellyqda jeden Text **einmal pro Sitzung** aus der Datenbank lesen und dann im Speicher halten.

**Auflösen von Argumenten**: Fast alle Funktionen akzeptieren eine **id oder einen Namen**. [[.resolve_source]] und [[.resolve_code]] übersetzen das in eine Tabellenzeile und melden sich klar, wenn es keinen oder mehrere Treffer gibt.

[[qda_project]] zeigt eine Übersicht: Dateigröße, Anzahl der Zeilen pro Tabelle, Backup-Ordner.`,
  quiz: [
    { q: "Was passiert bei qda_open(\"arbeit\") (ohne Endung)?", o: ["Fehler", "Es wird arbeit.jellyqda geöffnet oder angelegt", "Es wird ein Ordner arbeit angelegt", "Es wird die zuletzt benutzte Datei geöffnet"], a: 1, w: "Die Endung wird angehängt, die Datei bei Bedarf neu erzeugt." },
    { q: "Wie viele Projekte können gleichzeitig aktiv sein?", o: ["Beliebig viele", "Genau eines; qda_open schließt ein offenes vorher", "Zwei (für Intercoder)", "Eines pro RStudio-Fenster"], a: 1, w: "Ein zweites Projekt (Intercoder, Merge) wird nur separat und schreibgeschützt gelesen." },
    { q: "Warum darf jellyqda Texte im Speicher cachen, ohne je zu prüfen, ob sie sich geändert haben?", o: ["Weil Texte klein sind", "Weil frozen_text nie verändert wird und ids nie wiederverwendet werden", "Weil SQLite das automatisch macht", "Darf es eigentlich nicht"], a: 1, w: "Das ist eine direkte Folge der Frozen-Text-Idee und von AUTOINCREMENT." },
    { q: "Was gibt qda_con() zurück, wenn kein Projekt offen ist?", o: ["NULL", "Eine neue leere Datenbank", "Einen Fehler mit Hinweis auf qda_open()", "Die letzte Verbindung"], a: 2 },
    { t: "order", q: "Reihenfolge in qda_open():", items: ["Pfad normalisieren", "Offenes Projekt schließen", "dbConnect + PRAGMAs", "create_schema(con)", "Zustand in .jellyqda_env", "log_event(...)"] }
  ]
},
{
  id: "k-schema", branch: "kern", title: "Datenbankschema & Migration", short: "Schema", req: ["k-open"], xp: 50, lab: "sql",
  files: ["R/schema.R"], fns: ["create_schema"],
  lesson: `
[[R/schema.R]] definiert die ganze Datenbank in einer Funktion: [[create_schema]]. Sie läuft bei **jedem** Öffnen.

Die Tabellen und ihre Beziehungen:

- **sources**: Dokumente. \`frozen_text\` ist der eingefrorene Text, \`meta_json\` enthält Import-Infos (Hash, Originaldatei) und die **Variablen** des Dokuments als JSON.
- **codes**: das Codesystem. \`parent_id\` zeigt auf den Eltern-Code, so entsteht ein **Baum**. Dazu Farbe, Definition (\`description\`), Ankerbeispiel (\`anchor\`) und Kodierregel (\`coding_rule\`).
- **codings**: ein Code an einer Textstelle: \`source_id\`, \`code_id\`, \`start\`, \`end\`, ein Kommentar (\`memo\`) und die Mayring-Felder \`paraphrase\`, \`generalization\`.
- **memos**: vier Arten (\`kind\`): Textstelle, Dokument, Code, Projekt.
- **summaries**: eine Zusammenfassung pro Zelle (Code × Dokument) mit \`UNIQUE (code_id, source_id)\`.
- **segments**: gespeicherte Segmente eines Dokuments (z. B. Sprecherwechsel).
- **cases** und **case_members**: Fälle und was zu ihnen gehört.
- **events**: der Audit-Trail.

**Migration ohne Versionsnummer.** Alles ist \`CREATE TABLE IF NOT EXISTS\`. Neue Spalten kommen über eine kleine Hilfsfunktion dazu, die vorher nachsieht:

{{src:R/schema.R|have <- DBI::dbGetQuery(con, "PRAGMA table_info(memos)")|5}}

So wird eine Projektdatei aus Version 0.5 beim Öffnen automatisch auf den neuesten Stand gebracht, ohne Daten zu verlieren. Die Kommentare „V3“, „V5 (0.6.0)“, „V6 (0.10.0)“ zeigen, wann welche Teile dazukamen.

**Ein feiner Trick** beim Eindeutigkeits-Index der Codes:

{{src:R/schema.R|CREATE UNIQUE INDEX IF NOT EXISTS idx_codes_label_parent|2}}

In SQL gilt \`NULL\` nie als gleich. Ohne \`IFNULL(parent_id, 0)\` dürfte es beliebig viele Hauptcodes „Motivation“ geben. Mit dem Trick zählt „kein Eltern-Code“ als 0, und Duplikate auf oberster Ebene sind verboten.

Probiere das Schema im **SQL-Labor** aus.`,
  quiz: [
    { q: "Wo speichert jellyqda die Variablen eines Dokuments (z. B. Alter, Rolle)?", o: ["In einer Tabelle variables", "Als JSON in sources.meta_json", "In codes.description", "Gar nicht"], a: 1, w: "Siehe sources.R: qda_source_set_var() schreibt in meta_json$variables." },
    { q: "Warum benutzt der Index IFNULL(parent_id, 0)?", o: ["Für Geschwindigkeit", "Weil NULL in UNIQUE nie gleich ist; sonst gäbe es doppelte Hauptcodes", "Weil SQLite kein NULL kennt", "Für die Sortierung"], a: 1 },
    { q: "Wie bringt jellyqda alte Projektdateien auf den neuesten Stand?", o: ["Mit einem Konvertierungs-Assistenten", "create_schema() läuft bei jedem Öffnen und ergänzt fehlende Tabellen und Spalten", "Gar nicht, alte Dateien gehen nicht", "Über eine Versionsnummer in der Datei"], a: 1 },
    { q: "Welche Tabelle hat die Einschränkung UNIQUE (code_id, source_id)?", o: ["codings", "summaries", "memos", "segments"], a: 1, w: "Genau eine Zusammenfassung pro Zelle des Summary-Grid." },
    { q: "Was bedeutet CHECK (start >= 1 AND end >= start) in codings?", o: ["Die Datenbank weist unmögliche Positionen selbst zurück", "Ein Test in testthat", "Ein Kommentar", "Eine Sortierung"], a: 0 }
  ]
},
{
  id: "k-import", branch: "kern", title: "Import & eingefrorener Text", short: "Import", req: ["k-schema"], xp: 50,
  files: ["R/import.R"], fns: ["qda_import", ".read_text_file", ".read_docx_file", ".read_pdf_file", ".normalize_text", ".unique_name"],
  lesson: `
[[qda_import]] macht aus Dateien eingefrorenen Text. Das ist der einzige Moment, in dem jellyqda Text aus einer Datei liest.

**Ablauf pro Datei:**

- **Hash berechnen**: \`digest::digest(f, algo = "sha256", file = TRUE)\`. Wurde eine Datei mit diesem Hash schon importiert, wird sie **übersprungen**. Dieselbe Datei kommt nie doppelt ins Projekt.
- **Text extrahieren**, je nach Format:
  - \`.txt\`/\`.md\`: [[.read_text_file]] liest Rohbytes, erkennt die Kodierung (UTF-8 oder z. B. Latin-1) und wandelt nach UTF-8.
  - \`.docx\`: [[.read_docx_file]] mit dem Paket **officer**.
  - \`.pdf\`: [[.read_pdf_file]] mit **pdftools**. PDFs ohne Textebene (Scans) werden mit Warnung importiert.
- **Normalisieren** mit [[.normalize_text]]: einheitliche Zeilenenden, Unicode-Form NFC, keine Leerzeichen am Zeilenende.
- **Optional pseudonymisieren**: Namen werden ersetzt, bevor der Text eingefroren wird (siehe Skill „Fragebogen & Pseudonyme“).
- **Einfügen** in \`sources\` mit \`frozen_text\` und \`meta_json\` (Dateiname, Hash, Pfad des Originals).
- **Original kopieren** nach \`originals/\` neben der Projektdatei.

{{src:R/import.R|sha <- digest::digest|6}}

**Warum NFC?** Ein „ä“ kann in Unicode als ein Zeichen oder als „a + Trema“ (zwei Zeichen) gespeichert sein. Ohne Normalisierung hätte derselbe Text unterschiedliche Längen, und Suche und Offsets würden auseinanderlaufen.

**Doppelte Namen**: Zwei verschiedene Dateien namens \`interview.txt\` bekommen eindeutige Namen wie \`interview (2).txt\` ([[.unique_name]]). Kein Original wird überschrieben.

Die Testdaten in \`inst/extdata/\` decken die Sonderfälle ab: \`interview_latin1.txt\` (alte Kodierung), \`broken_scan.pdf\` (keine Textebene), \`interview_03.docx\`.`,
  quiz: [
    { q: "Du importierst dieselbe Datei zweimal. Was passiert?", o: ["Sie ist danach doppelt im Projekt", "Der zweite Import wird übersprungen (gleicher SHA-256-Hash)", "Die erste wird überschrieben", "Fehler"], a: 1 },
    { q: "Was bedeutet Unicode-Normalisierung NFC hier?", o: ["Alles in Kleinbuchstaben", "Zusammengesetzte Zeichen wie „a + Trema“ werden zu einem Zeichen „ä“", "Entfernen aller Umlaute", "Umwandlung in ASCII"], a: 1 },
    { q: "Womit liest jellyqda Word-Dateien?", o: ["readxl", "officer", "pdftools", "xml2"], a: 1 },
    { q: "Was passiert mit einer gescannten PDF ohne Textebene?", o: ["Import bricht ab", "Import mit Warnung; das Original bleibt die Quelle", "jellyqda macht automatisch OCR", "Sie wird ignoriert"], a: 1 },
    { t: "order", q: "Reihenfolge beim Import einer Datei:", items: ["SHA-256 berechnen und Duplikate überspringen", "Text extrahieren (txt/docx/pdf)", "Normalisieren (Zeilenenden, NFC)", "Optional pseudonymisieren", "In sources einfügen (frozen_text)", "Original nach originals/ kopieren"] }
  ]
},
{
  id: "k-codes", branch: "kern", title: "Das Codesystem als Baum", short: "Codes", req: ["k-schema", "g-r3"], xp: 50,
  files: ["R/codes.R"], fns: ["qda_codes", "qda_code_add", "qda_code_rename", "qda_code_delete", "qda_code_move", "qda_code_set_color", ".code_tree", ".code_paths", ".code_descendants"],
  lesson: `
Codes bilden einen **Baum**: Jeder Code hat höchstens einen Eltern-Code (\`parent_id\`). Hauptcodes haben \`parent_id = NULL\`. Ein Pfad sieht so aus: \`"Motivation / intrinsisch"\`.

Die API in [[R/codes.R]]:

- [[qda_codes]]: das Codebuch als Tabelle, mit Pfad, Tiefe und Anzahl Codings
- [[qda_code_add]]: \`qda_code_add("intrinsisch", parent = "Motivation")\`
- [[qda_code_rename]], [[qda_code_set_color]]
- [[qda_code_move]]: neuer Eltern-Code (Drag & Drop in der App)
- [[qda_code_delete]]: löscht den Code **mit allen Subcodes und deren Codings**

**Den Baum durchlaufen**: [[.code_tree]] in utils.R ordnet die Codes **depth-first** (erst ein Code, dann alle seine Kinder, dann der nächste Geschwister-Code) und berechnet \`depth\` und \`root_id\`. Die Farbe einer Code-Familie kommt vom Hauptcode (\`root_color\`).

{{src:R/utils.R|walk <- function(p, d, r)|10}}

\`walk\` ruft sich selbst auf (Rekursion) und schreibt mit \`<<-\` in die Vektoren der äußeren Funktion. \`if (d < 50L)\` ist eine Notbremse gegen Endlosschleifen bei kaputten Daten.

**Rekursives SQL beim Löschen**: Um alle Nachfahren eines Codes zu finden, nutzt [[qda_code_delete]] eine \`WITH RECURSIVE\`-Abfrage:

{{src:R/codes.R|WITH RECURSIVE sub(id) AS|3}}

Vor dem Löschen werden **alle** betroffenen Zeilen (Codes, Codings, Summaries, Memos) als Schnappschuss gesichert. So stellt Rückgängig wirklich alles wieder her.

**Zyklus-Prüfung**: [[qda_code_move]] verhindert, dass ein Code unter einen seiner eigenen Subcodes wandert. Es läuft vom neuen Eltern-Code nach oben; trifft es dabei auf den verschobenen Code, bricht es ab.

{{src:R/codes.R|# cycle check|6}}`,
  quiz: [
    { q: "Was passiert beim Löschen eines Hauptcodes mit drei Subcodes?", o: ["Nur der Hauptcode wird gelöscht, die Subcodes rücken hoch", "Hauptcode, alle Subcodes und all ihre Codings werden gelöscht (rückgängig machbar)", "Löschen ist verboten", "Die Codings bleiben ohne Code"], a: 1 },
    { q: "Codes: A (id 1), A/B (id 2, parent 1). Was passiert bei qda_code_move(1, parent = 2)?", o: ["A wird Kind von B", "Fehler: Ein Code kann nicht unter einen eigenen Subcode", "B wird gelöscht", "Beide werden Hauptcodes"], a: 1, w: "Das wäre ein Zyklus: A → B → A." },
    { q: "In welcher Reihenfolge liefert .code_tree() diese Codes? A, B (Hauptcodes), A1 (Kind von A)", o: ["A, B, A1", "A, A1, B", "A1, A, B", "B, A, A1"], a: 1, w: "Depth-first: erst A, dann sein Kind A1, dann B." },
    { q: "Woher bekommt ein Subcode in der Darstellung seine Farbe?", o: ["Immer Grau", "Vom Hauptcode seiner Familie (root_color)", "Zufällig", "Aus dem CSS"], a: 1, w: "Subcodes erscheinen als heller Ton mit Unterstreichung in der Familienfarbe." },
    { t: "in", q: "Mit welchem SQL-Konstrukt findet qda_code_delete() alle Nachfahren? (zwei Wörter)", a: ["WITH RECURSIVE", "with recursive"] }
  ]
},
{
  id: "k-coding", branch: "kern", title: "Codings & Zeichen-Offsets", short: "Codings", req: ["k-import", "k-codes"], xp: 60, lab: "offset",
  files: ["R/coding.R"], fns: ["qda_code", "qda_codings", "qda_coding_delete", "qda_coding_recode", "qda_coding_set_memo", "qda_segments", ".passages"],
  lesson: `
Ein **Coding** verbindet einen Code mit einer Textstelle. Gespeichert wird **nur**: welches Dokument, welcher Code, \`start\`, \`end\`.

- Positionen sind **1-basiert** (das erste Zeichen ist 1) und **inklusive** (\`end\` gehört dazu).
- Gezählt wird in **Unicode-Zeichen** wie \`nchar(type = "chars")\`.
- Der Text der Stelle ist immer \`substr(frozen_text, start, end)\`.

[[qda_code]] im Detail:

{{fn:qda_code|40}}

Was hier passiert:

- \`.resolve_source\` und \`.resolve_code\` machen aus id oder Name die Zeile.
- Statt \`start\`/\`end\` darf man ein \`segment\` angeben. Dann holt [[.segments_for]] die Grenzen des Segments.
- Die Offsets werden gegen die Textlänge geprüft. Ungültige Werte führen zu einem klaren Fehler.
- \`INSERT\` mit Platzhaltern, dann die neue id über \`last_insert_rowid()\`.
- [[log_event]] mit \`changes\`: Schnappschuss **vorher** (leer) und **nachher** (die neue Zeile). Das macht das Coding rückgängig machbar.

**Lesen**: [[qda_codings]] liefert alle Codings mit dem Text der Stelle. Der Text wird über [[.passages]] aus dem Cache geschnitten, statt den ganzen Dokumenttext per JOIN an jede Zeile zu hängen. Bei Tausenden Codings sparte das Hunderte MB.

**Weitere Funktionen**: [[qda_coding_recode]] (anderer Code), [[qda_coding_set_memo]] (Kommentar), [[qda_coding_delete]], [[qda_segments]] (alle Stellen eines Codes; trotz des Namens Codings, keine Segmente: die Segmente eines Dokuments liefert \`qda_source_segments()\`).

Probiere im **Offset-Labor**, wie eine Mausauswahl zu \`start\`/\`end\` wird.`,
  quiz: [
    { q: "Text: \"Ich arbeite gern.\" Welche Offsets hat das Wort „arbeite“?", o: ["start 4, end 11", "start 5, end 11", "start 5, end 12", "start 4, end 10"], a: 1, w: "I=1, c=2, h=3, Leerzeichen=4, a=5 … e=11. 1-basiert und inklusive." },
    { q: "Was speichert die Tabelle codings NICHT?", o: ["start und end", "code_id", "Den markierten Text selbst", "Einen Kommentar (memo)"], a: 2, w: "Der Text ergibt sich immer aus substr(frozen_text, start, end)." },
    { q: "Was passiert bei qda_code(1, \"A\", start = 50, end = 40)?", o: ["Start und Ende werden vertauscht", "Fehler: ungültige Offsets", "Ein leeres Coding", "Die Datenbank korrigiert es"], a: 1 },
    { q: "Warum bleiben Codings gültig, wenn man die Segmente eines Dokuments ändert?", o: ["Weil sie die Segmentnummer speichern und mitgezählt werden", "Weil sie Zeichenpositionen speichern, nie Segmentnummern", "Weil Segmente nicht geändert werden können", "Sie bleiben nicht gültig"], a: 1 },
    { q: "Was schreibt qda_code() zusätzlich zum INSERT?", o: ["Nichts", "Ein Event mit Vorher/Nachher-Schnappschuss (coding_add)", "Ein Backup", "Eine Kopie des Dokuments"], a: 1 }
  ]
},
{
  id: "k-seg", branch: "kern", title: "Segmente", short: "Segmente", req: ["k-coding", "g-regex"], xp: 50, lab: "regex",
  files: ["R/segments.R"], fns: [".segments_of", ".segments_for", ".auto_segments", "qda_segments_set", "qda_segment_split", "qda_segment_merge", "qda_segment_define", "qda_segments_reset", ".seg_layout"],
  lesson: `
Ein **Segment** ist ein Abschnitt eines Dokuments, z. B. ein Absatz oder ein Sprecherbeitrag. In der App siehst du „Seg 1“, „Seg 2“ … am Rand. Segmente sind die **Analyseeinheiten** für Intercoder, Abfragen und Überschneidungen.

Es gibt zwei Quellen, beschrieben im Kopf von [[R/segments.R]]:

- **Automatisch** (Standard): Absätze, getrennt durch Leerzeilen. Wird bei Bedarf berechnet, nichts gespeichert ([[.segments_of]] in utils.R).
- **Gespeichert** in der Tabelle \`segments\`: sobald ein Dokument nach einer anderen Regel geteilt oder von Hand bearbeitet wurde. Dann zählen **nur** die gespeicherten Zeilen.

Die Entscheidung trifft [[.segments_for]]:

{{fn:.segments_for|20}}

**Regeln** für [[qda_segments_set]]: \`"paragraph"\`, \`"speaker"\` (Sprecherwechsel, per Regex), \`"line"\` und weitere. [[.auto_segments]] berechnet sie.

**Handarbeit**: [[qda_segment_split]] teilt an einer Zeichenposition, [[qda_segment_merge]] verbindet mit dem nächsten Segment, [[qda_segment_define]] macht eine markierte Stelle zum eigenen Segment, [[qda_segments_reset]] geht zurück zu automatisch.

[[.trim_range]] sorgt dafür, dass ein Segment nie mit Leerraum beginnt oder endet.

**Die wichtigste Eigenschaft**: Codings speichern Zeichenpositionen, **nie** Segmentnummern. Segmente zu ändern, verändert kein einziges Coding. Und jede Änderung ist über Schnappschüsse rückgängig machbar.

[[.seg_layout]] liefert Segmente **plus** den Text davor, dazwischen und danach, damit die Darstellung jedes Zeichen genau einmal ausgibt.`,
  quiz: [
    { q: "Ein Dokument hat keine Zeilen in der Tabelle segments. Welche Segmente gelten?", o: ["Keine", "Automatische Absätze (getrennt durch Leerzeilen)", "Ein Segment pro Zeile", "Ein Segment pro Satz"], a: 1 },
    { q: "Du teilst Segment 3 in zwei Teile. Was passiert mit einem Coding, das in Segment 4 lag?", o: ["Es liegt jetzt in Segment 5, die Offsets sind unverändert", "Es wird gelöscht", "Es verschiebt sich um ein Zeichen", "Es muss neu zugeordnet werden"], a: 0, w: "Die Nummer in der Anzeige ändert sich, die gespeicherten Positionen nicht." },
    { q: "Welche Funktion entscheidet, ob gespeicherte oder automatische Segmente gelten?", o: [".segments_of", ".segments_for", "qda_segments", ".auto_segments"], a: 1 },
    { q: "Welche Regel teilt ein Gruppeninterview nach Personen?", o: ["paragraph", "speaker", "line", "sentence"], a: 1 }
  ]
},
{
  id: "k-memo", branch: "kern", title: "Memos & Zusammenfassungen", short: "Memos", req: ["k-coding"], xp: 40,
  files: ["R/memos.R", "R/summary.R"], fns: ["qda_memo_add", "qda_memos", "qda_memo_update", "qda_memo_delete", ".migrate_memo_codings", "qda_summary_set", "qda_summaries"],
  lesson: `
**Memos** sind deine Notizen beim Analysieren. jellyqda kennt vier Arten (Spalte \`kind\` in \`memos\`):

{{src:R/memos.R|kind        reference|7}}

[[qda_memo_add]] erkennt die Art an den Argumenten:

\`\`\`r
qda_memo_add("Wichtige Stelle", source = 1, start = 300, end = 420)  # passage
qda_memo_add("Kontext: Interview im Büro", source = 1)               # document
qda_memo_add("Definition: …", code = "Motivation")                    # code
qda_memo_add("Idee für Kapitel 4")                                    # project
\`\`\`

Zusätzlich kann **jedes Coding** einen kurzen Kommentar tragen (\`codings.memo\`). Die App listet sie als „Kommentare zu Codings“.

**Migration alter Projekte**: Frühere Versionen speicherten Textstellen-Memos als Codings mit einem reservierten Code „Memo“. [[.migrate_memo_codings]] wandelt sie beim Öffnen **einmal** um. Im Undo-Verlauf ist dieser Schritt eine **Barriere**: Nichts davor kann rückgängig gemacht werden, weil alte Events auf den entfernten Code verweisen.

**Summary-Grid**: [[R/summary.R]] speichert eine Zusammenfassung pro Zelle (Code × Dokument). [[qda_summary_set]] schreibt mit einem **Upsert**: Gibt es die Zelle schon, wird sie aktualisiert, sonst neu angelegt. Dafür sorgt \`UNIQUE (code_id, source_id)\` im Schema.

**Mayring**: Für die zusammenfassende Inhaltsanalyse hat jedes Coding zusätzlich \`paraphrase\` und \`generalization\` ([[qda_coding_set_summary]] in analysis.R). Der Ablauf: Paraphrase → Generalisierung → Reduktion zu Kategorien.`,
  quiz: [
    { q: "qda_memo_add(\"Notiz\", code = \"Team\") erzeugt welche Memo-Art?", o: ["passage", "document", "code", "project"], a: 2 },
    { q: "qda_memo_add(\"Notiz\") ohne weitere Argumente erzeugt …", o: ["einen Fehler", "ein Projekt-Memo", "ein Dokument-Memo", "ein Coding"], a: 1 },
    { q: "Was garantiert UNIQUE (code_id, source_id) in summaries?", o: ["Höchstens eine Zusammenfassung pro Code-Dokument-Zelle", "Dass jeder Code eine Zusammenfassung hat", "Dass Zusammenfassungen sortiert sind", "Nichts"], a: 0 },
    { q: "Welche drei Schritte gehören zur zusammenfassenden Inhaltsanalyse nach Mayring?", o: ["Import → Kodieren → Export", "Paraphrase → Generalisierung → Reduktion", "Lesen → Markieren → Löschen", "Segmentieren → Zählen → Plotten"], a: 1 }
  ]
},
{
  id: "k-audit", branch: "kern", title: "Der Audit-Trail", short: "Audit", req: ["k-schema"], xp: 40,
  files: ["R/events.R", "R/utils.R"], fns: ["log_event", "qda_events"],
  lesson: `
**Jede** Aktion in jellyqda endet mit einem Aufruf von [[log_event]]. Das Ergebnis ist eine Zeile in der Tabelle \`events\`: \`action\` (z. B. \`coding_add\`), \`details\` (JSON) und \`created_at\` (Zeitstempel) – außer die Aktion hat nichts verändert.

{{fn:log_event|40}}

Was hier passiert:

- **Keine Änderung, kein Event**: Zeigen die Schnappschüsse vorher und nachher dasselbe (z. B. dieselbe Farbe noch einmal gesetzt; Zeitstempel zählen dabei nicht), bricht [[log_event]] gleich am Anfang ab (\`.no_change(changes)\`). So entsteht kein leerer Undo-Schritt, bei dem Strg+Z scheinbar nichts tut. Die Prüfung sitzt zentral hier, damit sie für jede Funktion gilt, die etwas setzt.
- \`desc\` ist eine kurze Beschreibung für die Oberfläche („Coding hinzugefügt: 'Team' in Interview 1 (Zeichen 120–245)“).
- \`changes\` sind die **Vorher/Nachher-Schnappschüsse** für Undo. Mit \`dataframe = "rows"\` werden Tabellenzeilen als JSON-Objekte gespeichert.
- \`dbAppendTable\` hängt die Zeile an. Events werden **nur angehängt**, nie verändert.
- **Auto-Backup**: Seit dem letzten Backup sind mindestens \`auto_snapshot\` (Standard 25) Events vergangen? Dann wird \`qda_backup(auto = TRUE)\` aufgerufen. \`auto_busy\` verhindert, dass das Backup (das selbst ein Event schreibt) sich rekursiv erneut auslöst. \`tryCatch\` sorgt dafür, dass ein fehlgeschlagenes Backup die eigentliche Aktion nicht verhindert.

**Lesen**: [[qda_events]] gibt das Protokoll als Tabelle zurück. Für den Methodenteil deiner Arbeit kannst du es exportieren: \`qda_export("events")\`.

Der Audit-Trail hat damit **drei Aufgaben** auf einmal: Nachvollziehbarkeit für die Forschung, Grundlage für Undo/Redo und Auslöser für automatische Backups.`,
  quiz: [
    { q: "Welche drei Aufgaben erfüllt die Tabelle events?", o: ["Protokoll, Undo/Redo, Auto-Backup-Auslöser", "Export, Import, Übersetzung", "Rendering, Statistik, Suche", "Nur Protokoll"], a: 0 },
    { q: "Wozu dient .jellyqda_env$auto_busy in log_event()?", o: ["Zeigt eine Ladeanimation", "Verhindert, dass das Auto-Backup sich beim eigenen Event erneut auslöst", "Sperrt die Datenbank", "Zählt Events"], a: 1 },
    { q: "Was passiert, wenn das Auto-Backup fehlschlägt (z. B. voller Datenträger)?", o: ["Die Aktion wird rückgängig gemacht", "Der Fehler wird abgefangen, die Aktion bleibt gespeichert", "R stürzt ab", "Das Projekt wird geschlossen"], a: 1, w: "tryCatch(..., error = function(e) NULL)." },
    { t: "in", q: "Nach wie vielen Events wird standardmäßig ein Auto-Backup erstellt?", a: ["25"], w: "qda_open(path, auto_snapshot = 25)" },
    { q: "Du gibst einem Code noch einmal dieselbe Farbe. Was schreibt log_event()?", o: ["Eine neue Zeile mit Undo-Schritt", "Nichts: Vorher und nachher sind gleich, also kein Event und kein Undo-Schritt", "Eine Fehlermeldung", "Ein Auto-Backup"], a: 1, w: ".no_change(changes) am Anfang von log_event()." }
  ]
},
{
  id: "k-undo", branch: "kern", title: "Undo & Redo per Schnappschuss", short: "Undo", req: ["k-audit", "k-coding"], xp: 70, lab: "undo",
  files: ["R/history.R", "R/undo.R"], fns: [".snap", ".chg", ".with_changes", ".apply_changes", ".history_state", "qda_undo", "qda_redo", "qda_history", ".legacy_undo"],
  lesson: `
Das ist einer der elegantesten Teile von jellyqda. Lies den Kopf von [[R/history.R]]:

{{src:R/history.R|# Idea: every undoable action|18}}

**Ein Mechanismus für alles**: Es gibt keinen eigenen Undo-Code pro Aktion. Jede Aktion speichert, welche Zeilen welcher Tabellen sie geändert hat, **vorher** und **nachher**.

- [[.snap]] liest die aktuellen Zeilen \`ids\` einer Tabelle, nur die Spalten aus \`.SNAP_COLS\`. Von \`sources\` nur \`meta_json\`, nie den riesigen (und unveränderlichen) Text.
- [[.chg]] verpackt \`list(table, before, after)\`.
- [[.apply_changes]] bringt die Tabellen in den Zustand „before“ (Undo) oder „after“ (Redo): Zeilen, die im Zielzustand fehlen, werden gelöscht; die anderen werden geschrieben. Reihenfolge nach \`.SNAP_ORDER\`: Eltern vor Kindern einfügen, Kinder vor Eltern löschen.

**Die Stapel werden nicht gespeichert**, sondern aus dem Audit-Trail **berechnet** ([[.history_state]]):

- Eine rückgängig machbare Aktion kommt auf den Undo-Stapel und **leert den Redo-Stapel** (wie in jedem Editor).
- Ein \`undo\`-Event verschiebt die Aktion vom Undo- auf den Redo-Stapel, ein \`redo\`-Event zurück.
- \`memo_migrate\` ist eine Barriere und leert beide Stapel.

{{src:R/history.R|for (i in seq_len(nrow(ev))) {|14}}

Damit **überlebt der Verlauf Neustarts**: Schließt du R und öffnest das Projekt morgen, kannst du immer noch rückgängig machen. Seit einer Optimierung merkt sich \`.history_state\` das Ergebnis und liest nur noch die neuen Events.

[[qda_undo]] holt das oberste Event, stellt \`before\` wieder her und schreibt selbst ein \`undo\`-Event. Events alter Versionen ohne Schnappschuss behandelt [[.legacy_undo]].

Probiere es im **Undo-Labor** aus.`,
  quiz: [
    { q: "Wo speichert jellyqda den Undo-Stapel?", o: ["In einer Tabelle undo_stack", "Gar nicht: er wird aus der Tabelle events berechnet", "In einer Datei .undo", "Nur im Arbeitsspeicher, weg nach Neustart"], a: 1 },
    { q: "Du machst A, B, dann Undo (B weg), dann C. Was liegt auf dem Redo-Stapel?", o: ["B", "Nichts, die neue Aktion C hat ihn geleert", "A und B", "C"], a: 1 },
    { q: "Warum speichert .snap() bei sources nur id und meta_json?", o: ["Aus Datenschutz", "Der Text ist riesig und ändert sich nie; nur Variablen können sich ändern", "Weil sources nicht rückgängig gemacht werden kann", "Zufall"], a: 1 },
    { q: "Beim Wiederherstellen eines gelöschten Codes mit Codings: was muss zuerst eingefügt werden?", o: ["Die Codings", "Der Code (Eltern vor Kindern, .SNAP_ORDER)", "Egal", "Das Event"], a: 1, w: "Sonst verletzten die Codings den Fremdschlüssel auf codes." },
    { q: "Was ist der Vorteil von Schnappschuss-Undo gegenüber Undo-Code pro Aktion?", o: ["Weniger Speicher", "Ein einziger Mechanismus funktioniert für alle Aktionen, auch neue", "Schnelleres Laden", "Kein Vorteil"], a: 1 }
  ]
},
{
  id: "k-backup", branch: "kern", title: "Backups", short: "Backup", req: ["k-audit"], xp: 30,
  files: ["R/backup.R", "R/addins.R"], fns: ["qda_backup", "default_backup_dir", ".writable_dir"],
  lesson: `
[[qda_backup]] packt die Projektdatei (und \`originals/\`) in eine **ZIP-Datei mit Zeitstempel**, z. B. \`masterarbeit_20261128-143012.zip\`.

{{fn:qda_backup|30}}

- **Wo?** In \`jellyqda-backups/\` **außerhalb** des Projektordners ([[default_backup_dir]]). Geht der Projektordner kaputt, bleiben die Backups erhalten. Ist der übergeordnete Ordner nicht beschreibbar, landen sie im Projektordner.
- **Sonderfall Temp-Ordner**: Liegt das Projekt im temporären Ordner von R (Beispiele, Tests), bleiben Backups drinnen. CRAN verlangt, dass nichts im System-Temp zurückbleibt.
- **Rotation**: Nur die neuesten \`keep = 10\` Backups bleiben. Ältere löscht \`unlink()\`.
- **Automatisch**: [[log_event]] ruft alle 25 Aktionen \`qda_backup(auto = TRUE)\` auf.

Das Backup ist auch das Sicherheitsnetz für **Zusammenführen** (merge): Das lässt sich nicht mit Strg+Z rückgängig machen, sondern über das Backup, das [[qda_merge]] vorher anlegt.

[[R/addins.R]] stellt Backup und Statistik als **RStudio-Addins** bereit (Menü „Addins“), registriert in \`inst/rstudio/addins.dcf\`.`,
  quiz: [
    { q: "Warum liegen Backups standardmäßig außerhalb des Projektordners?", o: ["Damit sie nicht im Weg sind", "Damit sie einen beschädigten oder gelöschten Projektordner überleben", "Wegen Git", "Weil ZIP das verlangt"], a: 1 },
    { q: "Was passiert mit dem 11. Backup bei keep = 10?", o: ["Es wird nicht angelegt", "Das älteste Backup wird gelöscht", "Alle werden gelöscht", "Fehler"], a: 1 },
    { q: "Wie machst du ein Zusammenführen (qda_merge) rückgängig?", o: ["Strg+Z", "Über das Backup, das qda_merge vorher anlegt", "Gar nicht", "qda_undo(merge = TRUE)"], a: 1 }
  ]
},
{
  id: "k-vars", branch: "kern", title: "Dokumente & Variablen", short: "Variablen", req: ["k-import"], xp: 30,
  files: ["R/sources.R", "R/stats.R"], fns: ["qda_sources", "qda_source_vars", "qda_source_set_var", "qda_source_del_var", ".all_source_vars", ".source_meta"],
  lesson: `
[[qda_sources]] listet alle Dokumente mit Zeichenzahl, Anzahl Segmente und wie viel schon codiert ist.

**Variablen** (Fallmerkmale) beschreiben ein Dokument: Alter, Rolle, Standort. Sie stehen als JSON in \`sources.meta_json$variables\`:

\`\`\`r
qda_source_set_var(1, "rolle", "Pflege")
qda_source_set_var(1, "alter", "34")
qda_source_vars(1)          # rolle = "Pflege", alter = "34"
\`\`\`

Variablen sind immer **Text**. Das hält das Modell einfach; Zahlen wandelst du bei Bedarf in R um.

Warum JSON statt einer eigenen Tabelle? Variablen sind frei wählbar, jedes Dokument kann andere haben. Eine Spalte mit JSON ist dafür flexibel. Der Preis: Man kann nicht direkt per SQL danach filtern. Deshalb liest [[.all_source_vars]] die Variablen **aller** Dokumente in **einer** Abfrage und gibt eine Liste zurück (id → benannter Vektor).

[[.source_meta]] holt id, Name und meta_json **ohne** den möglicherweise sehr langen Text.

Variablen werden gebraucht für:

- den **Fallvergleich** ([[qda_case_matrix]]): Codes × Werte einer Variable,
- **Abfragen** nach Gruppe ([[qda_query]] mit \`vars = list(rolle = "Pflege")\`),
- **Fälle aus Variablen** ([[qda_cases_from_variable]]).

Jede Änderung ist rückgängig machbar: Der Schnappschuss umfasst \`sources\` mit \`id\` und \`meta_json\`.`,
  quiz: [
    { q: "Wo stehen die Variablen eines Dokuments?", o: ["In codes", "In sources.meta_json als JSON", "In einer Tabelle vars", "In memos"], a: 1 },
    { q: "Welchen Typ haben Variablenwerte?", o: ["Immer Zahl", "Immer Text", "Je nach Eingabe", "Datum"], a: 1 },
    { q: "Warum liest .all_source_vars() alle Dokumente in einer Abfrage?", o: ["Weil SQLite nur eine Abfrage erlaubt", "Damit Filter über viele Dokumente nicht für jedes Dokument eine eigene Abfrage brauchen", "Wegen des Caches", "Zufall"], a: 1 }
  ]
},
{
  id: "k-i18n", branch: "kern", title: "Zweisprachigkeit (i18n)", short: "i18n", req: ["g-r3"], xp: 40,
  files: ["R/i18n.R", "R/i18n_lookup.R", "R/i18n_catalog_app.R", "inst/app/www/js/17-language.js"], fns: [".t", ".lang", "qda_language", ".lang_from_query", ".jq_i18n_script", "jqT", "jqF"],
  lesson: `
jellyqda ist auf **Deutsch und Englisch** nutzbar. Das Prinzip heißt **i18n** (internationalization: i + 18 Buchstaben + n).

**Deutsch ist die Quellsprache.** Jeder sichtbare Text steht im Code auf Deutsch, eingepackt in \`.t()\`:

\`\`\`r
shiny::showNotification(.t("Coding gespeichert"))
\`\`\`

[[.t]] schlägt den deutschen Text in der Tabelle \`.I18N_EN\` nach und gibt ihn auf Englisch zurück, wenn die Sprache \`"en"\` ist. Unbekannte Texte bleiben unverändert.

{{fn:.t|10}}

**Die Sprache** bestimmt [[.lang]] in dieser Reihenfolge:

- für die laufende App gesetzt bzw. [[qda_language]]\`("en")\`,
- die Option \`jellyqda.lang\`,
- die Systemsprache: deutsches Locale → \`"de"\`, sonst \`"en"\`.

Die Übersetzungen sind auf mehrere Kataloge verteilt (\`i18n_catalog_app.R\`, \`…_analysis.R\`, \`…_report.R\`, \`…_features.R\`, \`…_cases.R\`), [[R/i18n_lookup.R]] fügt sie zur Tabelle \`.I18N_EN\` zusammen.

**Im Browser** schickt [[.jq_i18n_script]] den englischen Katalog als \`window.jqI18n\` an die Seite. JS übersetzt mit [[jqT]] und füllt Platzhalter mit [[jqF]]: \`jqF('{0}: {1} ({2})', [label, text, key])\`. Platzhalter mit Nummern erlauben, dass sich die Wortstellung zwischen Sprachen unterscheidet.

Die URL \`?lang=en\` schaltet die Sprache einer App-Sitzung um ([[.lang_from_query]]).

\`test-i18n.R\` prüft u. a., dass jeder \`.t("…")\`-Text eine Übersetzung hat.`,
  quiz: [
    { q: "Was ist die Quellsprache der Texte im jellyqda-Code?", o: ["Englisch", "Deutsch", "Beides gleichzeitig", "Keine, alles kommt aus Katalogen"], a: 1 },
    { q: "Was gibt .t(\"Unbekannter Text\") bei Sprache \"en\" zurück, wenn es keine Übersetzung gibt?", o: ["NA", "\"Unbekannter Text\"", "Einen Fehler", "\"\""], a: 1 },
    { q: "Warum benutzt jqF nummerierte Platzhalter {0}, {1}?", o: ["Weil JS keine Strings verbinden kann", "Damit die Übersetzung die Wortstellung ändern kann", "Für Zahlenformate", "Für den Dark Mode"], a: 1 },
    { t: "in", q: "Welche Funktion setzt in R die Sprache der App und des Berichts? (Name)", a: ["qda_language", "qda_language()"] }
  ]
},

/* ===================================================================== ANALYSE */
{
  id: "a-stats", branch: "analyse", title: "Fortschritt & Code-Matrix", short: "Statistik", req: ["k-coding", "k-vars"], xp: 40,
  files: ["R/stats.R"], fns: ["qda_stats", "qda_matrix", ".union_len", ".coded_chars"],
  lesson: `
[[qda_stats]] beantwortet: **Wie viel Prozent meines Materials habe ich schon codiert?** Das Ergebnis gibt es gesamt, pro Dokument und pro Code.

Die Schwierigkeit: Codings **überlappen**. Zeichen 100–200 mit Code A und 150–250 mit Code B sind zusammen nicht 202 Zeichen, sondern 151. Darum rechnet jellyqda mit der **Vereinigung von Intervallen** [[.union_len]]:

{{fn:.union_len|12}}

So funktioniert es, ohne Schleife:

- Intervalle nach Start sortieren.
- \`cummax(e)\`: das bisher am weitesten reichende Ende.
- Ein neuer Block beginnt, wo der Start **hinter** diesem Ende liegt (\`+ 1\`: aneinanderstoßende Intervalle verschmelzen).
- Pro Block: Ende minus Anfang plus 1. Alles summieren.

Beispiel: [100, 200], [150, 250], [300, 310] → Blöcke [100, 250] und [300, 310] → 151 + 11 = **162** Zeichen.

[[qda_matrix]] ist die **Code × Dokument-Matrix**: Wie oft kommt jeder Code in jedem Dokument vor? In der App ist das die Code-Matrix, deren Zellen du anklicken kannst, um die Stellen zu lesen ([[inst/app/www/js/09-tables.js]]).

**Zählregel:** Ohne Argument zählt [[qda_matrix]] nur die **eigenen** Codings eines Codes, so wie das Summary-Grid und \`qda_codes()$n_codings\`. Die Code-Matrix der App zählt bei Codes mit Subcodes diese mit (Σ); beim Darüberfahren zeigt sie beide Zahlen, „eigene 2 · mit Subcodes 7“, wie das Codesystem. Dieselben Zahlen wie die App liefert \`qda_matrix(subcodes = TRUE)\`.`,
  quiz: [
    { q: "Codings [1, 10] und [5, 20]. Wie viele Zeichen sind codiert?", o: ["30", "20", "25", "15"], a: 1, w: "Vereinigung [1, 20] = 20 Zeichen." },
    { q: "Codings [1, 10] und [11, 20]. Was macht .union_len()?", o: ["Zwei Blöcke, 20 Zeichen", "Ein Block (aneinanderstoßend), 20 Zeichen", "19 Zeichen", "21 Zeichen"], a: 1, w: "Wegen + 1 verschmelzen sie. Die Summe ist ohnehin gleich." },
    { q: "Codings [1, 5], [3, 4], [10, 12]. Ergebnis?", o: ["8", "10", "12", "7"], a: 0, w: "[1, 5] = 5 Zeichen (das innere Intervall zählt nicht extra) + [10, 12] = 3 → 8." },
    { q: "Was ist cummax(c(5, 3, 9, 4))?", o: ["5 3 9 4", "5 5 9 9", "9 9 9 9", "5 8 17 21"], a: 1 },
    { q: "Code A hat 2 eigene Codings, sein Subcode B 5. Was zeigt qda_matrix(subcodes = TRUE) für A?", o: ["2", "5", "7", "10"], a: 2, w: "Mit Subcodes: 2 + 5 = 7, wie die Code-Matrix der App (Σ). Ohne Argument: 2." }
  ]
},
{
  id: "a-render", branch: "analyse", title: "Rendering: vom Text zum HTML", short: "Rendering", req: ["k-coding", "g-web"], xp: 60, lab: "offset",
  files: ["R/render.R", "R/view.R"], fns: [".render_doc_html", ".marked_html", ".codings_of", ".passage_memos_of", ".dup_ids", "qda_view"],
  lesson: `
[[R/render.R]] macht aus dem eingefrorenen Text und den Codings HTML. Dieselbe Funktion nutzen die App, der Bericht und [[qda_view]].

**Die Invariante** (im Kopf der Datei):

{{src:R/render.R|THE invariant|5}}

Der Browser misst die Mausauswahl am sichtbaren Text von \`#doc\`. Wäre auch nur ein Zeichen zu viel oder zu wenig im HTML, würden alle folgenden Codings an falschen Stellen gespeichert. Deshalb ist alles, was nur Dekoration ist (Segmentnummern, Überlappungsnummern), CSS-\`::before\`-Inhalt oder steht außerhalb von \`#doc\`.

**Das Schnitt-Verfahren** in [[.marked_html]]:

- Der Text wird an **jedem** Start und Ende eines Codings zerschnitten.
- Jedes Stück wird **genau einmal** ausgegeben.
- Je nachdem, wie viele Codings das Stück überdecken:
  - **eins** → \`<mark data-cid="…">\` mit der Code-Farbe,
  - **zwei oder mehr** → \`<mark class="ovl" data-cids="…">\` hellgrau mit Farbstreifen und Nummer,
  - **Textstellen-Memo** → \`<mark class="memomark">\` (unterstrichen).

Beispiel: A = [5, 15], B = [10, 20]. Schnittpunkte bei 5, 10, 15, 20 ergeben die Stücke [5–9] nur A, [10–15] A und B, [16–20] nur B.

{{src:R/render.R|Regression: the old version|2}}

Die alte Version schrieb jedes Coding mit seinem ganzen Text. Überlappender Text erschien dann **doppelt**, und spätere Offsets verrutschten. Der Test \`test-render-offsets.R\` erzeugt seitdem zufällige, verschachtelte und identische Codings und prüft, dass der Text gleich bleibt.

[[.dup_ids]] findet Codings mit identischem Bereich (gestrichelter Rahmen). [[.codings_of]] liefert die Codings eines Dokuments mit der Farbe der Code-Familie.

Im **Offset-Labor** siehst du das Schnitt-Verfahren live.`,
  quiz: [
    { q: "Codings A = [1, 10], B = [6, 15]. Wie viele <mark>-Stücke entstehen?", o: ["2", "3", "4", "1"], a: 1, w: "[1–5] A, [6–10] A+B (ovl), [11–15] B." },
    { q: "Was ist die zentrale Invariante von render.R?", o: ["Das HTML ist gültig", "Der sichtbare Text des HTML ist Zeichen für Zeichen der eingefrorene Text", "Jedes Coding hat eine Farbe", "Es gibt keine Überlappungen"], a: 1 },
    { q: "Welcher Fehler wurde durch das Schnitt-Verfahren behoben?", o: ["Farben waren falsch", "Überlappender Text erschien doppelt und spätere Offsets verschoben sich", "Der Dark Mode fehlte", "Lange Dokumente waren langsam"], a: 1 },
    { q: "Woran erkennt JS, welches Coding angeklickt wurde?", o: ["Am Text", "Am Attribut data-cid (bzw. data-cids bei Überlappung)", "An der Farbe", "An der Position"], a: 1 }
  ]
},
{
  id: "a-tools", branch: "analyse", title: "Analysewerkzeuge", short: "Werkzeuge", req: ["a-stats", "k-memo"], xp: 50,
  files: ["R/analysis.R", "R/stopwords.R"], fns: ["qda_code_guide", "qda_code_merge", "qda_autocode", "qda_words", "qda_kwic", "qda_case_matrix", "qda_coding_set_summary"],
  lesson: `
[[R/analysis.R]] sammelt Werkzeuge für **deduktives** (Kategorien aus der Theorie) und **induktives** (Kategorien aus dem Material) Arbeiten.

**Deduktiv**

- [[qda_code_guide]]: der **Kodierleitfaden** pro Code: Definition, Ankerbeispiel, Kodierregel (nach Mayring/Kuckartz). Gespeichert in \`codes.description\`, \`anchor\`, \`coding_rule\`.
- [[qda_autocode]]: codiert **jedes Vorkommen** eines Suchbegriffs, wahlweise nur den Treffer oder das ganze Segment (\`scope = "segment"\`).

**Induktiv**

- **In-vivo-Codes**: Der markierte Text wird zum Codenamen ([[.invivo_label]] in app_helpers.R).
- [[qda_code_merge]]: zwei Codes zusammenführen; alle Codings wandern in den Ziel-Code.
- [[qda_words]]: **Worthäufigkeiten**, ohne Stoppwörter aus [[R/stopwords.R]] (z. B. „und“, „äh“, „you know“).
- [[qda_kwic]]: **Keyword in Context**: jedes Vorkommen eines Worts mit Text links und rechts.

\`\`\`r
qda_kwic("Stress", width = 40)
qda_words(code = "Belastung", n = 20)
qda_autocode("Schichtdienst", code = "Arbeitszeit", scope = "segment")
\`\`\`

**Vergleich**

- [[qda_case_matrix]]: **Fallvergleich**: Codes × Werte einer Variable (z. B. Pflege vs. Ärzte), optional in Prozent, nach Dokumenten oder Fällen.
- [[qda_coding_set_summary]]: Paraphrase und Generalisierung pro Coding (Mayring).

Alle verändernden Werkzeuge schreiben Schnappschüsse und sind rückgängig machbar. \`qda_autocode\` legt viele Codings auf einmal an, als **ein** Undo-Schritt.`,
  quiz: [
    { q: "Welche Funktion zeigt jedes Vorkommen eines Wortes mit Kontext?", o: ["qda_words", "qda_kwic", "qda_autocode", "qda_query"], a: 1 },
    { q: "Was gehört zum Kodierleitfaden eines Codes?", o: ["Farbe, Pfad, id", "Definition, Ankerbeispiel, Kodierregel", "Paraphrase, Generalisierung", "Start, Ende"], a: 1 },
    { q: "Was ist ein In-vivo-Code?", o: ["Ein Code aus der Theorie", "Ein Code, dessen Name ein Zitat aus dem Material ist", "Ein automatischer Code", "Ein gelöschter Code"], a: 1 },
    { q: "qda_autocode legt 40 Codings an. Wie viele Strg+Z brauchst du, um alle zu entfernen?", o: ["40", "1", "Geht nicht", "2"], a: 1 }
  ]
},
{
  id: "a-units", branch: "analyse", title: "Analyseeinheiten", short: "Einheiten", req: ["k-seg"], xp: 50,
  files: ["R/units.R"], fns: [".units_for", ".mark_units", ".code_categories", ".category_of"],
  lesson: `
Viele Analysen fragen: **Kommt Code X in dieser Einheit vor?** Intercoder-Übereinstimmung, Code-Überschneidungen, Abfragen, Dokument-Portraits. [[R/units.R]] stellt dafür eine gemeinsame Grundlage bereit.

**Einheit** = ein Bereich eines Dokuments: ein **Segment** oder das ganze **Dokument**. [[.units_for]] liefert sie als Tabelle (\`source_id, segment, start, end\`). Gespeicherte Segmente aller Dokumente kommen in **einer** Abfrage.

**Kategorie** = ein Code-Pfad (\`"Motivation / intrinsisch"\`) oder mit \`level = "top"\` die ganze Code-Familie (\`"Motivation"\`). [[.code_categories]] und [[.category_of]] berechnen das.

[[.mark_units]] baut daraus eine **logische Matrix**: Zeilen = Einheiten, Spalten = Kategorien, \`TRUE\`, wo ein Coding der Kategorie die Einheit um mindestens \`min_overlap\` Zeichen überlappt.

\`\`\`
              Motivation  Team  Belastung
Int1 Seg 1    TRUE        FALSE FALSE
Int1 Seg 2    TRUE        TRUE  FALSE
Int1 Seg 3    FALSE       FALSE TRUE
\`\`\`

Aus dieser Matrix ergibt sich fast alles:

- **Abfrage**: Zeilen, in denen alle Spalten der UND-Liste TRUE sind.
- **Überschneidung**: Zeilen, in denen zwei Spalten gleichzeitig TRUE sind.
- **Intercoder**: zwei solche Matrizen, eine pro Person, Zelle für Zelle verglichen.

Ein gutes Beispiel für **Wiederverwendung**: Eine Funktion, vier Analysen.`,
  quiz: [
    { q: "Was ist eine Analyseeinheit in jellyqda?", o: ["Ein Code", "Ein Segment oder ein ganzes Dokument", "Ein Wort", "Ein Memo"], a: 1 },
    { q: "Was enthält die Matrix von .mark_units()?", o: ["Anzahl Zeichen", "TRUE/FALSE: Kategorie kommt in der Einheit vor", "Code-Farben", "Texte"], a: 1 },
    { q: "Welche Analyse nutzt units.R NICHT?", o: ["Intercoder", "Code-Überschneidung", "Code-Abfrage", "Import"], a: 3 },
    { q: "Was bedeutet level = \"top\"?", o: ["Nur die obersten Segmente", "Die ganze Code-Familie zählt als eine Kategorie", "Nur exportierte Codes", "Die häufigsten Codes"], a: 1 }
  ]
},
{
  id: "a-query", branch: "analyse", title: "Code-Abfragen (UND/ODER/NICHT)", short: "Abfrage", req: ["a-units", "k-vars"], xp: 50, lab: "query",
  files: ["R/query.R", "R/app_server_query.R"], fns: ["qda_query", "qda_query_to_code", ".query_ids"],
  lesson: `
[[qda_query]] findet Stellen über eine **Kombination** von Codes:

\`\`\`r
qda_query(all  = c("Motivation", "Team"))          # beide (UND)
qda_query(any  = c("Stress", "Belastung"))         # mindestens einer (ODER)
qda_query(any  = "Motivation", none = "Karriere")  # aber nicht (NICHT)
qda_query(any  = "Motivation", vars = list(rolle = "Pflege"))  # nur eine Gruppe
qda_query(any  = "Motivation", case = "Person A")  # nur ein Fall
\`\`\`

So rechnet die Funktion:

- Dokumente nach \`source\`, \`vars\` (Variablen) und \`case\` filtern.
- Jeden Suchbegriff mit [[.query_ids]] in Code-ids übersetzen, standardmäßig **mit Subcodes** (\`subcodes = TRUE\`).
- Einheiten bilden ([[.units_for]]) und die logische Matrix bauen ([[.mark_units]]).
- Zeilen auswählen:

{{src:R/query.R|hit <- rep(TRUE, nrow(units))|4}}

- \`all\`: Zeilensumme = Anzahl der Begriffe (alle TRUE),
- \`any\`: Zeilensumme > 0,
- \`none\`: Zeilensumme = 0.

[[qda_query_to_code]] speichert die Treffer als neuen Code. So wird aus einer Abfrage eine Kategorie, mit der du weiterarbeiten kannst.

In der App ist das der Tab „Abfrage“ im Analysefenster ([[R/app_server_query.R]]).

Probiere die Logik im **Abfrage-Labor** aus.`,
  quiz: [
    { q: "Was liefert qda_query(all = c(\"A\", \"B\"))?", o: ["Einheiten mit A oder B", "Einheiten mit A und B", "Einheiten ohne A und B", "Alle Einheiten"], a: 1 },
    { q: "Was liefert qda_query(any = \"A\", none = \"B\")?", o: ["Einheiten mit A, in denen B nicht vorkommt", "Einheiten mit A und B", "Einheiten ohne A", "Fehler"], a: 0 },
    { q: "Der Code „Motivation“ hat den Subcode „intrinsisch“. Zählt ein Coding mit „intrinsisch“ bei qda_query(any = \"Motivation\")?", o: ["Ja, standardmäßig (subcodes = TRUE)", "Nein, nie", "Nur bei unit = \"document\"", "Nur in der App"], a: 0 },
    { q: "Welche Bedingung prüft `rowSums(M[, col(any)]) > 0`?", o: ["Alle Begriffe vorhanden", "Mindestens ein Begriff vorhanden", "Kein Begriff vorhanden", "Genau ein Begriff"], a: 1 }
  ]
},
{
  id: "a-cooc", branch: "analyse", title: "Überschneidungen & Portraits", short: "Überschneidung", req: ["a-units"], xp: 40,
  files: ["R/cooccurrence.R", "R/portrait.R"], fns: ["qda_cooccurrence", "qda_cooccurrence_passages", ".cooc_build", ".cooc_overlap_pairs", "qda_portrait"],
  lesson: `
**Code-Überschneidung** (Co-Occurrence): Welche Codes kommen **zusammen** vor, und wie oft? [[qda_cooccurrence]] kennt zwei Maße:

- **in derselben Einheit** (Segment oder Dokument): aus der logischen Matrix von units.R. Zwei Spalten gleichzeitig TRUE → +1.
- **überlappende Codings** ([[.cooc_overlap_pairs]]): Paare von Codings im selben Dokument, die sich um mindestens \`min_overlap\` Zeichen überlappen.

Das Ergebnis ist eine symmetrische **Code × Code-Matrix**. [[qda_cooccurrence_passages]] liefert dazu die konkreten Stellen, damit du in der App eine Zelle anklicken und lesen kannst.

[[.cooc_build]] bereitet alles vor: Dokumente, Einheiten, Kategorien, Matrix.

**Dokument-Portrait** ([[qda_portrait]]): Welche Codes stehen **wo** in einem Dokument, in Textreihenfolge? Pro Segment die Liste der Codes. Gezeichnet wird das als farbiger Streifen (Skill „SVG-Grafiken“).`,
  quiz: [
    { q: "Wie viele Werte hat eine Co-Occurrence-Matrix mit 5 Codes, die sich wirklich unterscheiden (ohne Diagonale)?", o: ["25", "10", "20", "5"], a: 1, w: "Symmetrisch: 5 × 4 / 2 = 10 Paare." },
    { q: "Was liefert qda_cooccurrence_passages()?", o: ["Die Matrix", "Die Textstellen, an denen zwei Codes zusammen vorkommen", "Eine Grafik", "Die Codes ohne Überschneidung"], a: 1 },
    { q: "Was zeigt ein Dokument-Portrait?", o: ["Ein Foto der befragten Person", "Welche Codes in welchem Segment stehen, in Textreihenfolge", "Die Wortwolke", "Das Inhaltsverzeichnis"], a: 1 }
  ]
},
{
  id: "a-plot", branch: "analyse", title: "SVG-Grafiken ohne Zusatzpakete", short: "Grafiken", req: ["a-cooc", "g-web"], xp: 50,
  files: ["R/plot_svg.R", "R/plot_cooccurrence.R", "R/plot_network.R", "R/plot_portrait.R", "R/app_server_visuals.R"], fns: [".svg_doc", ".svg_esc", ".viz_step", ".viz_css", ".svg_out", "qda_plot_cooccurrence", "qda_plot_network", "qda_plot_portrait", ".net_layout"],
  lesson: `
Die drei Grafiken von jellyqda sind **reines SVG**, das R als Text schreibt. Kein ggplot2, keine JS-Bibliothek. Vorteil: funktioniert offline, in der App, im RStudio-Viewer, im Bericht und als Datei für die Abschlussarbeit.

**Gemeinsame Helfer** in [[R/plot_svg.R]]:

- [[.svg_esc]]: Text für SVG escapen (\`<\` → \`&lt;\`).
- [[.svg_short]], [[.svg_text_w]]: Beschriftungen kürzen, Textbreite schätzen.
- [[.viz_step]]: ordnet einen Wert einer von 7 Stufen einer Farbskala zu.
- [[.viz_css]]: das Stylesheet der Grafik, für hellen und dunklen Modus.
- [[.svg_doc]]: setzt das komplette \`<svg>\`-Element zusammen.
- [[.svg_out]]: Rückgabewert: das SVG, das im Viewer erscheint und mit \`file =\` gespeichert werden kann.

**Die drei Grafiken**

- [[qda_plot_cooccurrence]]: **Heatmap**, unteres Dreieck der Code × Code-Matrix. Dunkler = häufiger zusammen.
- [[qda_plot_network]]: **Netzwerk**: Codes als Kreise, Linien für Überschneidungen. Layout \`"circle"\` (Codes in Baumreihenfolge im Kreis, deterministisch, gut für den Druck) oder \`"force"\` ([[.net_layout]]).
- [[qda_plot_portrait]]: **Portraits**: ein Streifen pro Dokument; jedes Segment ist ein Block mit der Breite seines Anteils, mehrere Codes werden zu gestapelten Bändern, uncodierte Segmente grau.

Ein SVG-Rechteck sieht so aus: \`<rect x="10" y="20" width="30" height="30" class="s4"/>\`. Die Klasse \`s4\` (Stufe 4) bekommt ihre Farbe aus dem Stylesheet. So wechselt die Grafik im Dark Mode die Farben, ohne neu berechnet zu werden.

In der App öffnet die Toolbar das Fenster „Grafiken“ ([[R/app_server_visuals.R]]). Klickst du eine Zelle, Linie oder einen Block an, siehst du die Stellen.`,
  quiz: [
    { q: "Welches Paket nutzt jellyqda zum Zeichnen der Grafiken?", o: ["ggplot2", "plotly", "Keins: R schreibt SVG als Text", "D3.js"], a: 2 },
    { q: "Warum bekommen Heatmap-Zellen eine CSS-Klasse (s1 … s7) statt einer festen Farbe?", o: ["Weniger Text", "Die Farben kommen aus dem Stylesheet und passen sich hell/dunkel an", "SVG kann keine Farben", "Zufall"], a: 1 },
    { q: "Warum ist das Layout \"circle\" Standard im Netzwerk?", o: ["Es ist am schnellsten", "Deterministisch, Code-Familien nebeneinander, gut für den Druck", "Es sieht am buntesten aus", "Force geht nicht offline"], a: 1 },
    { q: "Was macht .svg_esc(\"A < B\")?", o: ["\"A < B\"", "\"A &lt; B\"", "\"A B\"", "Fehler"], a: 1 }
  ]
},
{
  id: "a-cases", branch: "analyse", title: "Fälle", short: "Fälle", req: ["k-vars", "k-seg"], xp: 50,
  files: ["R/cases.R", "R/cases_build.R", "R/cases_data.R", "R/cases_vars.R", "R/app_server_cases.R", "R/report_cases.R"], fns: ["qda_cases", "qda_case_add", "qda_case_assign", "qda_case_members", "qda_cases_from_speakers", "qda_cases_from_variable", ".case_ranges", ".in_cases", ".cases_build"],
  lesson: `
Seit 0.10.0 gibt es **Fälle**, unabhängig von Dokumenten. Ein Fall ist eine Person, eine Gruppe oder eine Organisation.

Warum? Weil Dokument und Person nicht immer dasselbe sind:

- **eine Person, mehrere Interviews** (z. B. vor und nach einer Maßnahme),
- **ein Dokument, mehrere Personen** (Gruppeninterview).

Tabellen: \`cases\` (Name, Beschreibung, Variablen in \`meta_json\`) und \`case_members\`. Ein Mitglied ist ein **ganzes Dokument** (\`start\`/\`end\` = NULL) oder eine **Stelle** (\`start\`/\`end\` gesetzt). Der CHECK im Schema erlaubt nur genau diese beiden Formen.

Die Dateien:

- [[R/cases.R]]: [[qda_cases]], [[qda_case_add]], [[qda_case_assign]], [[qda_case_unassign]], [[qda_case_members]], [[qda_case_update]], [[qda_case_delete]]
- [[R/cases_build.R]]: viele Fälle auf einmal: [[qda_cases_from_speakers]] (ein Fall pro Sprecher im Gruppeninterview, mit allen seinen Beiträgen) und [[qda_cases_from_variable]] (ein Fall pro Wert einer Variable)
- [[R/cases_vars.R]]: Variablen von Fällen
- [[R/cases_data.R]]: welches Coding zu welchem Fall gehört ([[.case_ranges]], [[.in_cases]]) für Matrix, Abfrage, Export und Bericht

\`\`\`r
qda_case_add("Person A")
qda_case_assign("Person A", 1, segment = 5:7)   # Segmente 5–7 von Dokument 1
qda_cases_from_speakers(3)                       # Gruppeninterview: B1, B2, B3 …
qda_case_matrix(unit = "case")                   # Codes × Fälle
\`\`\`

[[.cases_build]] schreibt viele neue Mitglieder als **einen** Undo-Schritt. [[.speaker_of]] liest das Sprecherkürzel am Anfang eines Segments („[00:01:12] B2: …“ → „B2“).`,
  quiz: [
    { q: "Wann ist ein Fall nötig statt nur Dokument-Variablen?", o: ["Nie", "Wenn eine Person mehrere Dokumente hat oder ein Dokument mehrere Personen", "Nur beim Export", "Bei PDF-Dateien"], a: 1 },
    { q: "Ein case_members-Eintrag mit start = NULL und end = NULL bedeutet …", o: ["Ein Fehler", "Das ganze Dokument gehört zum Fall", "Ein leerer Fall", "Gelöscht"], a: 1 },
    { q: "Was macht qda_cases_from_speakers()?", o: ["Liest Sprecher aus den Variablen", "Legt einen Fall pro Sprecherkürzel eines Gruppeninterviews an, mit dessen Beiträgen", "Löscht Sprecher", "Teilt das Dokument in Dateien"], a: 1 }
  ]
},
{
  id: "a-survey", branch: "analyse", title: "Fragebogen-Import & Pseudonyme", short: "Fragebogen", req: ["k-import", "g-regex"], xp: 40,
  files: ["R/import_survey.R", "R/pseudonymise.R", "R/app_server_survey.R", "R/app_server_pseudonyms.R"], fns: ["qda_survey_columns", "qda_import_survey", ".survey_roles", ".survey_doc", ".survey_clean", "qda_pseudonyms", "qda_pseudonymise_preview", ".pseudo_apply"],
  lesson: `
**Fragebogen-Import** ([[R/import_survey.R]]): Offene Antworten aus Online-Umfragen (SoSci Survey, LimeSurvey, Qualtrics …) als CSV oder Excel.

- [[qda_survey_columns]]: Blick in die Datei. [[.survey_roles]] **rät die Rolle** jeder Spalte: \`id\` (Befragten-Nummer), \`text\` (offene Antwort) oder \`variable\` (z. B. Alter).
- [[qda_import_survey]]: **ein Dokument pro befragter Person**. [[.survey_doc]] baut den Text aus Blöcken „Frage\\nAntwort“, getrennt durch Leerzeilen. So wird jede Antwort automatisch ein eigenes Segment. Die übrigen Spalten werden Variablen.
- [[.survey_clean]] vereinheitlicht Zeilenumbrüche und entfernt Leerzeilen **innerhalb** einer Antwort, damit eine Antwort nicht in zwei Segmente zerfällt.

**Pseudonymisieren** ([[R/pseudonymise.R]]): Namen werden **vor** dem Einfrieren ersetzt. Der Originaltext mit echten Namen kommt nie in die Projektdatei.

- [[qda_pseudonyms]] liest eine Schlüsselliste: CSV, Excel, Zeilen „Anna Meier = Person A“ oder ein benannter Vektor.
- [[qda_pseudonyms]] sortiert die Liste so, dass **längere Namen zuerst** kommen: „Anna Meier“ wird vor „Anna“ ersetzt.
- [[.pseudo_apply]] ersetzt in **zwei Durchgängen**: erst jedes Original durch einen Platzhalter, dann die Platzhalter durch die Pseudonyme. So wird ein Ersatz nie ein zweites Mal ersetzt (z. B. wenn ein Pseudonym selbst ein anderer Name ist).
- [[qda_pseudonymise_preview]] zeigt vorher, was ersetzt würde.

Wichtig: Beim pseudonymisierten Import werden die Originaldateien **nicht** nach \`originals/\` kopiert, weil sie die echten Namen enthalten.`,
  quiz: [
    { q: "Wie viele Dokumente entstehen beim Fragebogen-Import mit 120 Befragten?", o: ["1", "120", "Eins pro Frage", "Eins pro Spalte"], a: 1 },
    { q: "Warum wird beim Pseudonymisieren vor dem Einfrieren ersetzt?", o: ["Weil es schneller ist", "Damit echte Namen nie in der Projektdatei landen", "Wegen der Offsets", "Ist egal"], a: 1 },
    { q: "Warum sollten längere Namen zuerst ersetzt werden?", o: ["Alphabetisch", "Sonst würde „Anna“ in „Anna Meier“ zuerst ersetzt und „Meier“ bliebe stehen", "Wegen SQL", "Wegen Unicode"], a: 1 }
  ]
},

/* ===================================================================== TEAM */
{
  id: "t-ic", branch: "team", title: "Intercoder-Übereinstimmung", short: "Intercoder", req: ["a-units"], xp: 70, lab: "kappa",
  files: ["R/intercoder_stats.R", "R/intercoder_data.R", "R/intercoder_copy.R", "R/intercoder.R", "R/intercoder_diff.R", "R/intercoder_adopt.R", "R/app_server_intercoder.R", "R/report_intercoder.R"], fns: [".ic_stats", ".ic_rating", ".ic_build", "qda_intercoder_copy", "qda_intercoder", "qda_intercoder_diff", "qda_intercoder_adopt"],
  lesson: `
Wie zuverlässig ist dein Codesystem? Eine zweite Person codiert dasselbe Material, dann wird verglichen. Der Ablauf über sechs Dateien:

{{src:R/intercoder_stats.R|Overview of the intercoder files|8}}

**1. Blinde Kopie** ([[qda_intercoder_copy]]): behält Dokumente, Segmente, Variablen, Codesystem und Leitfaden; **entfernt** Codings, Zusammenfassungen, andere Memos und den Audit-Trail.

**2. Vergleich** ([[qda_intercoder]]): [[.ic_build]] liest beide Projekte (das andere **nur lesend**), ordnet Dokumente über einen **Hash des Textes** zu (nicht über den Namen) und Codes über ihren Pfad. Dann je eine logische Matrix pro Person (units.R).

**3. Die Vierfeldertafel** pro Code: a = beide codiert, b = nur A, c = nur B, d = keiner. Daraus [[.ic_stats]]:

{{fn:.ic_stats|17}}

- **Prozentuale Übereinstimmung** \`po = (a + d) / n\`
- **Erwartete Zufallsübereinstimmung** \`pe\`
- **Cohens Kappa** \`(po − pe) / (1 − pe)\`: Übereinstimmung über den Zufall hinaus. Undefiniert (NA), wenn \`pe = 1\`.
- **Brennan & Prediger** \`2·po − 1\` (zwei Kategorien)
- **Krippendorffs Alpha** (nominal, zwei Personen)

[[.ic_rating]] übersetzt Kappa in Worte nach **Landis & Koch** (1977): bis 0 schlecht, bis 0,2 etwas, bis 0,4 ausreichend, bis 0,6 mittelmäßig, bis 0,8 substanziell, darüber fast vollkommen.

**4. Unterschiede** ([[qda_intercoder_diff]]): die Einheiten, in denen ihr euch uneinig seid, für die Konsensbesprechung.

**5. Konsens** ([[qda_intercoder_adopt]]): die Codings der anderen Person für eine Einheit übernehmen, als ein Undo-Schritt.

Rechne im **Kappa-Labor** selbst nach.`,
  quiz: [
    { q: "a = 40, b = 5, c = 5, d = 50. Wie hoch ist die prozentuale Übereinstimmung?", o: ["0,40", "0,90", "0,50", "0,95"], a: 1, w: "(40 + 50) / 100 = 0,90" },
    { q: "Warum werden Dokumente beim Vergleich über einen Hash des Textes zugeordnet?", o: ["Hashes sind kürzer", "Der Name kann sich unterscheiden; identischer Text heißt identisches Dokument", "Weil Namen geheim sind", "Wegen SQLite"], a: 1 },
    { q: "Ein Code wurde von niemandem benutzt (a = b = c = 0). Was ist Kappa?", o: ["1", "0", "NA (undefiniert, weil pe = 1)", "-1"], a: 2 },
    { q: "Was entfernt qda_intercoder_copy() aus der Kopie?", o: ["Die Dokumente", "Das Codesystem", "Die Codings (und Zusammenfassungen, andere Memos, Audit-Trail)", "Die Segmente"], a: 2 },
    { q: "Kappa = 0,72. Wie lautet die Bewertung nach Landis & Koch?", o: ["mittelmäßig", "substanziell", "fast vollkommen", "ausreichend"], a: 1 }
  ]
},
{
  id: "t-merge", branch: "team", title: "Projekte zusammenführen", short: "Merge", req: ["k-undo", "k-backup"], xp: 50,
  files: ["R/merge.R", "R/app_server_merge.R"], fns: ["qda_merge", ".merge_read", ".merge_fill_vars"],
  lesson: `
**Teamarbeit**: Eine Person legt das Projekt an (Dokumente, Codesystem, Leitfaden) und verteilt Kopien. Alle codieren ihren Teil. [[qda_merge]] holt die Arbeit zurück ins Hauptprojekt.

{{src:R/merge.R|documents   matched by|14}}

Die Regeln kurz:

- **Dokumente** über den eingefrorenen Text, nicht den Namen. Neue werden ergänzt.
- **Codes** über den Pfad („Team / Support“). Fehlende werden unter dem richtigen Eltern-Code angelegt.
- **Codings** werden ergänzt, außer derselbe Code deckt schon dieselbe Stelle ab.
- **Variablen**: fehlende kommen dazu; ein **abweichender Wert ist ein Konflikt**, das offene Projekt behält seinen Wert.

**Sicherheit**:

- Die andere Datei wird nur **lesend** geöffnet.
- \`dry_run = TRUE\`: alles läuft in einer **Transaktion, die zurückgerollt wird**. Die App zeigt so vorher, was passieren würde.
- Ein echter Merge legt zuerst ein **Backup** an. Rückgängig macht man ihn über dieses Backup, nicht mit Strg+Z.

[[.merge_read]] liest eine Tabelle der anderen Datei und füllt Spalten, die es dort (in älteren Versionen) noch nicht gab, mit \`NA\`. So lassen sich auch alte Projektdateien zusammenführen.`,
  quiz: [
    { q: "Woran erkennt qda_merge, dass zwei Dokumente dasselbe sind?", o: ["Am Namen", "Am eingefrorenen Text", "An der id", "Am Importdatum"], a: 1 },
    { q: "Was passiert bei qda_merge(..., dry_run = TRUE)?", o: ["Nichts wird gelesen", "Alles läuft in einer Transaktion, die am Ende zurückgerollt wird; man sieht nur, was passieren würde", "Es wird nur ein Backup gemacht", "Die Kopie wird gelöscht"], a: 1 },
    { q: "Dokument 1 hat rolle = \"Pflege\", in der Kopie rolle = \"Ärztin\". Was passiert?", o: ["Der Wert der Kopie gewinnt", "Konflikt: das offene Projekt behält \"Pflege\"", "Beide Werte werden gespeichert", "Fehler"], a: 1 }
  ]
},
{
  id: "t-export", branch: "team", title: "Export & REFI-QDA", short: "Export", req: ["a-stats"], xp: 50,
  files: ["R/export.R", "R/export_qdpx.R"], fns: ["qda_export", "qda_export_qdpx", ".qdpx_guid", ".qdpx_esc"],
  lesson: `
[[qda_export]] schreibt Ergebnisse nach \`exports/\` neben der Projektdatei: Segmente, Codebuch, Codings, Audit-Trail als **CSV**, **Excel** (writexl) oder **Word** (officer), dazu den HTML-Bericht. Jeder Export wird protokolliert.

**REFI-QDA** ist das Austauschformat zwischen QDA-Programmen (MAXQDA, ATLAS.ti, NVivo, QualCoder). [[qda_export_qdpx]] schreibt eine \`.qdpx\`-Datei: ein ZIP mit

- \`project.qde\`: XML mit Benutzern, Codebuch, Variablen, Quellen, Notizen,
- \`sources/<GUID>.txt\`: der eingefrorene Text jedes Dokuments.

**Die Offset-Umrechnung** ist ein schönes Detail:

{{src:R/export_qdpx.R|# Positions: REFI counts|2}}

jellyqda zählt ab 1 mit inklusivem Ende, REFI ab 0 mit exklusivem Ende. Ein Coding [5, 11] wird zu startPosition 4, endPosition 11.

**GUIDs**: Jedes Objekt braucht in REFI eine weltweit eindeutige ID. [[.qdpx_guid]] leitet sie **deterministisch** aus Projekt und Zeilen-id ab. Zweimal exportieren ergibt dieselben GUIDs, das macht Vergleiche möglich.

[[.qdpx_esc]] escaped Text für XML und entfernt Zeichen, die in XML 1.0 verboten sind.

Was REFI nicht kennt (Segmente, Summary-Grid, Audit-Trail), wird nicht exportiert. Dein Projekt ist trotzdem **nie eingesperrt**.`,
  quiz: [
    { q: "Ein jellyqda-Coding hat start = 1, end = 10. Welche REFI-Positionen ergibt das?", o: ["start 1, end 10", "start 0, end 10", "start 0, end 9", "start 1, end 11"], a: 1, w: "startPosition = start − 1, endPosition = end." },
    { q: "Was ist eine .qdpx-Datei?", o: ["Eine SQLite-Datei", "Ein ZIP-Archiv mit project.qde (XML) und den Texten", "Ein PDF", "Eine Excel-Datei"], a: 1 },
    { q: "Warum sind die GUIDs deterministisch?", o: ["Weil Zufall in R nicht geht", "Zweimal exportieren ergibt dieselben GUIDs", "Wegen der Sicherheit", "Weil MAXQDA das verlangt"], a: 1 }
  ]
},
{
  id: "t-report", branch: "team", title: "Der HTML-Bericht", short: "Bericht", req: ["t-export", "a-render", "a-plot"], xp: 50,
  files: ["R/export.R", "R/report_visuals.R", "R/report_cases.R", "R/report_intercoder.R", "R/app_server_report.R", "inst/app/www/js/19-report.js"], fns: [".report_html", ".report_doc_html", ".viz_report_cooc", ".viz_report_portraits", ".report_cases_html", ".ic_report_html", ".report_estimate", ".srv_report"],
  lesson: `
Der **Bericht** ist eine eigenständige HTML-Seite, druckfertig auf A4, ohne Hintergrundfarben. [[.report_html]] in export.R baut ihn aus Abschnitten:

- Überblick und Häufigkeiten in Prozent
- Codesystem mit Leitfaden
- [[.viz_report_cooc]] / [[.viz_report_portraits]] ([[R/report_visuals.R]]): dieselben SVG-Grafiken wie in der App. Bei großen Projekten höchstens 25 Codes.
- [[.report_cases_html]]: Fälle (wenn vorhanden)
- [[.ic_report_html]]: der letzte Intercoder-Vergleich aus dem Audit-Trail
- [[.report_doc_html]]: jedes Interview mit einer **Randspalte**, die zeigt, wo welche Codings, Kommentare und Memos stehen. Nutzt dasselbe Schnitt-Verfahren aus render.R.

Jeder Abschnitt gibt \`""\` zurück, wenn es nichts zu zeigen gibt. So bleibt \`.report_html\` einfach: Abschnitte aneinanderhängen.

**In der App** ([[R/app_server_report.R]]): Ein Dialog bietet **Überblick** (schnell, ohne Dokumente) oder **vollständig**. [[.report_estimate]] schätzt die Dauer aus den Werten des Stresstests (\`dev/stress_test.R\`, bis 150 Interviews). Ein Fortschrittsbalken und ein Hinweis, wenn sich nichts bewegt, kommen aus [[inst/app/www/js/19-report.js]]. Der fertige Bericht öffnet sich in einem neuen Browser-Tab.`,
  quiz: [
    { q: "Was gibt eine Berichts-Abschnittsfunktion zurück, wenn es nichts zu zeigen gibt?", o: ["NULL", "\"\" (leerer Text)", "Einen Fehler", "NA"], a: 1 },
    { q: "Warum hat der Bericht keine Hintergrundfarben?", o: ["Weil HTML das nicht kann", "Er ist druckfertig auf A4 ausgelegt", "Aus Datenschutz", "Wegen Dark Mode"], a: 1 },
    { q: "Woher kommt die Zeitschätzung im Berichtsdialog?", o: ["Zufall", "Aus den Messwerten des Stresstests", "Vom Internet", "Aus dem Audit-Trail"], a: 1 }
  ]
},

/* ===================================================================== APP */
{
  id: "p-arch", branch: "app", title: "Architektur der Shiny-App", short: "App-Aufbau", req: ["g-shiny", "k-open"], xp: 50,
  files: ["R/app.R", "R/app_ui.R", "R/app_helpers.R", "R/addins.R", "inst/app/www/README.md"], fns: ["qda_app", ".jellyqda_ui", ".jellyqda_assets", ".jq_read_assets", ".jq_ico"],
  lesson: `
[[qda_app]] startet eine lokale Shiny-App auf \`127.0.0.1\` (nur der eigene Rechner, kein Internet) und öffnet sie im RStudio-Viewer oder Browser.

Die Datei [[R/app.R]] erklärt die Aufteilung:

{{src:R/app.R|The app is spread over several files|18}}

**Das Layout** ([[.jellyqda_ui]] in [[R/app_ui.R]]) folgt der Arbeitslogik von MAXQDA, aber im eigenen Look:

- **links**: Dokumente (oben), Codesystem (unten)
- **Mitte**: Dokument-Browser (Text markieren → Codes), darunter die gefundenen Stellen eines Codes
- **rechts**: Memos

Eine obere Leiste, eine Symbolleiste und ein Raster mit **sieben verschiebbaren Panels**. Die Anordnung speichert der Browser in \`localStorage\`.

**CSS und JS einbinden**: [[.jellyqda_assets]] liest alle Dateien aus \`www/css\` und \`www/js\` **in Namensreihenfolge** und schreibt sie in **einen** \`<style>\`- und **einen** \`<script>\`-Tag:

{{fn:.jq_read_assets|12}}

Folgen davon:

- Die Reihenfolge der CSS-Regeln ist die der Dateinummern.
- Eine JS-Funktion aus \`01-helpers.js\` ist in allen anderen Dateien verfügbar.
- Eine neue Datei braucht nur die richtige Nummer, keine Registrierung.

[[R/app_helpers.R]] enthält kleine Helfer: Button-Icons ([[.jq_ico]]), In-vivo-Namen, den Bericht als HTTP-Antwort, das Favicon.`,
  quiz: [
    { q: "Auf welcher Adresse läuft die App?", o: ["Auf einem Server im Internet", "127.0.0.1 (nur der eigene Rechner)", "github.io", "localhost:80 für alle im WLAN"], a: 1 },
    { q: "Wie werden die 19 JS-Dateien in die Seite geladen?", o: ["Einzeln mit 19 script-Tags", "In Namensreihenfolge zu einem script-Tag zusammengefügt", "Über einen Bundler wie webpack", "Gar nicht, sie sind Teil von Shiny"], a: 1 },
    { q: "Du willst eine neue JS-Datei hinzufügen. Was musst du tun?", o: ["In app.R registrieren", "Sie mit passender Nummer (z. B. 20-xyz.js) in www/js legen und das Paket neu installieren", "In NAMESPACE eintragen", "In DESCRIPTION eintragen"], a: 1 },
    { q: "Was steht in der mittleren Spalte der App?", o: ["Memos", "Dokument-Browser und gefundene Stellen", "Codesystem", "Einstellungen"], a: 1 }
  ]
},
{
  id: "p-server", branch: "app", title: "Server: rv, bump & observeEvent", short: "Server", req: ["p-arch"], xp: 60, view: "bridge",
  files: ["R/app_server.R", "R/app_server_coding.R", "R/app_server_codes.R", "R/app_server_documents.R", "R/app_server_memos.R", "R/app_server_project.R", "R/app_server_analysis.R", "R/app_server_tables.R"], fns: [".jellyqda_server", ".srv_document_browser", ".srv_code_system", ".srv_undo_redo", ".srv_header"],
  lesson: `
[[.jellyqda_server]] hält den **reaktiven Zustand** einer Sitzung und registriert die Server-Teile.

{{src:R/app_server.R|# Reactive state of the session:|20}}

**Das Muster \`rv$tick\` + \`bump()\`**: Fast jede Aktion ändert die Datenbank. Shiny weiß aber nichts von SQLite. Darum gibt es einen Zähler \`tick\`:

- Nach jeder Änderung ruft der Handler \`bump()\` auf. \`tick\` steigt um 1.
- Alle Ausgaben, die \`rv$tick\` lesen, werden neu berechnet: Dokument, Codebaum, Memo-Liste, Statistik.

Das ist grob, aber robust: Es kann nie passieren, dass eine Liste veraltete Daten zeigt.

**Server-Teile**: Jede Datei \`app_server_*.R\` definiert Funktionen wie \`.srv_document_browser(input, output, session, rv, …)\`. \`.jellyqda_server\` ruft sie **in fester Reihenfolge** auf, damit die Observer immer gleich angelegt werden:

- **documents**: Dokumentbaum, Import, Volltextsuche, Variablen, Segmente
- **coding**: Dokument-Browser, Coding-Leiste, angeklicktes Coding
- **codes**: Codesystem, gefundene Stellen, Drag & Drop
- **memos**: Memo-Panel
- **project**: Kopfzeile, Undo/Redo, Layout, Beenden
- **analysis**, **tables**, **intercoder**, **query**, **visuals**, **report**, **cases**, **merge**, **survey**, **pseudonyms**

**Gemeinsame Helfer** stehen in \`.jellyqda_server\` selbst, z. B. \`assign_sel(code_id)\`: speichert die aktuelle Auswahl \`rv$sel\` mit einem Code. Sie wird vom Codebaum, der Coding-Leiste und der Suche benutzt.

\`notify_undo(msg)\` zeigt eine Meldung mit einem Link „Rückgängig“.

Im Menü **„Brücke“** siehst du alle Inputs und Nachrichten zwischen Browser und Server, automatisch aus dem Code gelesen.`,
  quiz: [
    { q: "Wozu dient rv$tick?", o: ["Zeitmessung", "Ein Zähler, dessen Erhöhung alle davon abhängigen Ausgaben neu zeichnet", "Speichert die Anzahl der Codings", "Zählt Mausklicks"], a: 1 },
    { q: "Warum braucht jellyqda bump() überhaupt?", o: ["Shiny merkt Änderungen in der SQLite-Datei nicht von selbst", "Wegen der Geschwindigkeit", "Für das Undo", "Für die Übersetzung"], a: 0 },
    { q: "Wo ist rv$sel (die aktuelle Textauswahl) definiert?", o: ["In app_ui.R", "In .jellyqda_server (app_server.R)", "In coding.R", "In 01-helpers.js"], a: 1 },
    { q: "In welcher Datei liegt der Server-Teil für Undo/Redo?", o: ["app_server_coding.R", "app_server_project.R", "history.R", "app_server_memos.R"], a: 1 }
  ]
},
{
  id: "p-bridge", branch: "app", title: "Die JS↔R-Brücke", short: "Brücke", req: ["p-server", "g-js"], xp: 60, view: "bridge",
  files: ["inst/app/www/js/03-document-clicks.js", "inst/app/www/js/04-list-clicks.js", "inst/app/www/js/10-server-messages.js", "inst/app/www/js/11-page-load.js", "inst/app/www/js/06-shortcuts.js", "inst/app/www/js/15-code-tree.js"], fns: ["absOffset", "scrollToChar", "jqApplyTree"],
  lesson: `
Browser und R-Server reden in **zwei Richtungen**:

**Browser → Server: Inputs.** JS setzt \`Shiny.setInputValue('name', wert)\`, R reagiert mit \`observeEvent(input$name, …)\`. Beispiele:

- \`selection\`: die markierte Textstelle (\`02-text-selection.js\`)
- \`caret\`: die Cursor-Position bei einem einfachen Klick (für „Hier teilen“)
- \`assign_code\`: Klick auf einen Code in der Coding-Leiste
- \`code_color\`: neue Farbe aus dem Farbwähler (\`15-code-tree.js\`)

**Server → Browser: Custom Messages.** R schickt \`session$sendCustomMessage("jellyqdaScroll", list(cid = 12))\`, JS hat einen Handler:

{{src:inst/app/www/js/10-server-messages.js|Shiny.addCustomMessageHandler('jellyqdaScroll'|12}}

Die fünf Nachrichtentypen: \`jellyqdaScroll\` (zu einem Coding scrollen), \`jellyqdaHistory\` (Tooltips von Undo/Redo), \`jellyqdaMemoFocus\`, \`jellyqdaReset\`, \`jellyqdaReportReady\`.

Das \`setTimeout(…, 250)\` ist wichtig: Der Server zeichnet das Dokument gerade neu. Erst danach existiert das \`<mark>\`, zu dem gescrollt werden soll.

**Delegierte Klicks** ([[inst/app/www/js/04-list-clicks.js]]): Listen bestehen aus Zeilen mit \`data-\`-Attributen (\`data-codeid\`, \`data-srcid\`). Ein Handler am Dokument liest das Attribut und setzt den passenden Input.

**Tastenkürzel** ([[inst/app/www/js/06-shortcuts.js]]): Strg+Z / Strg+Y klicken die Undo/Redo-Buttons.

**Beim Laden** ([[inst/app/www/js/11-page-load.js]]): Layout aus \`localStorage\` wiederherstellen, Zoom und Dark Mode setzen.`,
  quiz: [
    { q: "Wie heißt die Nachricht, mit der R den Browser zu einem Coding scrollen lässt?", o: ["scrollTo", "jellyqdaScroll", "input$scroll", "jqScroll"], a: 1 },
    { q: "Warum wartet der jellyqdaScroll-Handler 250 ms?", o: ["Für eine Animation", "Der Server rendert das Dokument gerade neu; das Ziel-<mark> existiert erst danach", "Wegen der Netzwerkverbindung", "Zufall"], a: 1 },
    { q: "Woher kennt ein Klick-Handler die id des angeklickten Codes?", o: ["Aus einem data-codeid-Attribut der Zeile", "Aus dem Text", "Vom Server", "Aus localStorage"], a: 0 },
    { t: "in", q: "Wie heißt der Input, über den JS die markierte Textstelle an R schickt?", a: ["selection", "input$selection"] }
  ]
},
{
  id: "p-css", branch: "app", title: "CSS-Architektur & Dark Mode", short: "App-CSS", req: ["p-arch", "g-web"], xp: 40, lab: "css",
  files: ["inst/app/www/css/01-layout.css", "inst/app/www/css/02-document.css", "inst/app/www/css/07-dark-mode.css", "inst/app/www/css/08-code-tree.css", "inst/app/www/js/08-display.js"],
  lesson: `
Die zwölf CSS-Dateien in \`inst/app/www/css/\` sind nach Bereichen getrennt und werden in Nummernreihenfolge zusammengefügt:

- \`01-layout.css\`: Grundlayout, Raster, Panels
- \`02-document.css\`: Dokument-Browser: \`<mark>\`, Überlappungen, Segmentnummern
- \`03-action-bar.css\`: Aktions- und Coding-Leiste
- \`04-lists.css\`: Listen (Codes, Dokumente, Stellen, Memos)
- \`05-toolbar.css\`, \`06-tables.css\`
- \`07-dark-mode.css\`: **überschreibt** die Farben aus 01–06
- \`08-code-tree.css\` … \`12-cases.css\`: spätere Funktionen, jeweils mit eigenen Dark-Mode-Regeln am Ende

**Feste Farben** laut [[inst/app/www/README.md]]: Hauptfarbe \`#2c6fbb\` (Blau), Memo-Farbe \`#b58900\` (Gelb), doppelte Codings \`#d81b60\` (Pink).

**Dark Mode**: [[inst/app/www/js/08-display.js]] setzt beim Klick \`data-bs-theme="dark"\` auf \`<html>\`. Das ist der Farbmodus von Bootstrap 5.3. Die Regeln in \`07-dark-mode.css\` beginnen mit \`[data-bs-theme="dark"]\` und definieren Variablen wie \`--jq-page\` und \`--jq-text\` neu.

{{src:inst/app/www/css/07-dark-mode.css|[data-bs-theme="dark"] {|8}}

**Segmentnummern und Überlappungsnummern** sind \`::before\`-Inhalte. Das ist kein Stil-Detail, sondern Pflicht: Nur so bleibt der Text von \`#doc\` identisch mit dem eingefrorenen Text.

{{src:inst/app/www/css/02-document.css|#doc mark.ovl.ovl-start::before|3}}

Die Kontraste im Dark Mode wurden geprüft, damit er gut lesbar bleibt.`,
  quiz: [
    { q: "Woran erkennt das CSS, dass der Dark Mode aktiv ist?", o: ["An der Klasse .dark am body", "Am Attribut data-bs-theme=\"dark\" am <html>-Element", "An einer Media-Query", "An einem Cookie"], a: 1 },
    { q: "Warum kann 07-dark-mode.css die Farben aus 02-document.css überschreiben?", o: ["Wegen !important überall", "Weil die Dateien in Nummernreihenfolge geladen werden und spätere Regeln gewinnen", "Zufall", "Weil Bootstrap das macht"], a: 1 },
    { q: "Welche Farbe markiert doppelte Codings (identischer Bereich)?", o: ["#2c6fbb Blau", "#b58900 Gelb", "#d81b60 Pink", "#000 Schwarz"], a: 2 }
  ]
},
{
  id: "p-select", branch: "app", title: "Vom Mausklick zum Coding", short: "Mausklick", req: ["p-bridge", "a-render"], xp: 80, lab: "offset",
  files: ["inst/app/www/js/01-helpers.js", "inst/app/www/js/02-text-selection.js", "inst/app/www/js/03-document-clicks.js", "R/app_server_coding.R"], fns: ["absOffset", "jqCpLen", "hasTextSelection", ".srv_document_browser"],
  lesson: `
Jetzt verfolgst du **einen** Vorgang durch das ganze System: Du markierst Text und klickst einen Code.

**1. Maus loslassen** ([[inst/app/www/js/02-text-selection.js]]):

{{src:inst/app/www/js/02-text-selection.js|$(document).on('mouseup'|24}}

- Nur Auswahlen innerhalb von \`#doc\` zählen.
- \`anchor\` (Beginn) und \`focus\` (Ende) können vertauscht sein, wenn man rückwärts markiert. Daher \`Math.min\`/\`Math.max\`.
- \`+ 1\` am Start: JS zählt ab 0, jellyqda ab 1. Das Ende bleibt, weil es in JS exklusiv und in jellyqda inklusiv ist.

**2. Position messen** ([[absOffset]]): Ein \`Range\` vom Anfang von \`#doc\` bis zur Mausposition; dessen Textlänge **in Codepoints** ([[jqCpLen]]) ist der Offset.

{{fn:absOffset|8}}

Das funktioniert **nur**, weil \`#doc\` exakt den eingefrorenen Text enthält (Invariante von render.R).

**3. Server**: \`input$selection\` wird zu \`rv$sel\`. Die Aktionsleiste erscheint: „Markiert: Zeichen X–Y“ und Code-Buttons.

**4. Klick auf einen Code**: JS setzt \`assign_code\`; in [[R/app_server_coding.R]] ruft \`observeEvent(input$assign_code, …)\` den Helfer \`assign_sel()\` auf, der [[qda_code]] mit \`rv$sel$start\` und \`rv$sel$end\` aufruft.

**5. Speichern**: [[qda_code]] prüft, fügt ein und schreibt [[log_event]] mit Schnappschuss.

**6. Neu zeichnen**: \`bump()\` erhöht \`rv$tick\`, [[.render_doc_html]] erzeugt das neue HTML mit dem \`<mark>\`, die Liste der Codings und die Statistik aktualisieren sich, \`jellyqdaHistory\` aktualisiert den Undo-Tooltip.

Ein Bugfix-Kommentar in \`03-document-clicks.js\` erklärt eine Falle: Direkt nach einer Mausauswahl folgt ein \`click\`-Ereignis. Würde es die Auswahl überschreiben (z. B. durch Klick auf ein Segment), würde das falsche Stück codiert. [[hasTextSelection]] verhindert das.`,
  quiz: [
    { q: "JS misst: 5 Zeichen vor dem Auswahlbeginn, 12 Zeichen vor dem Auswahlende. Welche Offsets bekommt jellyqda?", o: ["start 5, end 12", "start 6, end 12", "start 6, end 13", "start 5, end 11"], a: 1, w: "start = 5 + 1 (1-basiert), end = 12 (exklusiv in JS = inklusiv in jellyqda)." },
    { q: "Warum nutzt absOffset jqCpLen statt .length?", o: ["Schneller", "Damit Emojis wie in R als ein Zeichen zählen", "Wegen der Übersetzung", "Für den Dark Mode"], a: 1 },
    { q: "Warum Math.min/Math.max beim Auswahlbereich?", o: ["Für Rundung", "Weil man auch rückwärts markieren kann (focus vor anchor)", "Wegen Überlappungen", "Für Segmente"], a: 1 },
    { t: "order", q: "Bring den Weg vom Markieren bis zur Anzeige in die richtige Reihenfolge.", items: ["mouseup → absOffset misst Start und Ende", "Shiny.setInputValue('selection', …)", "Server: rv$sel, Aktionsleiste erscheint", "Klick auf Code → input$assign_code", "assign_sel() → qda_code() → INSERT + log_event", "bump() → .render_doc_html() zeichnet neu"] }
  ]
},

/* ===================================================================== MEISTER */
{
  id: "m-tests", branch: "meister", title: "Tests mit testthat", short: "Tests", req: ["g-pkg", "k-coding"], xp: 50, view: "tests",
  files: ["tests/testthat.R", "tests/testthat/helper-setup.R", "tests/testthat/helper-transcript.R", "tests/testthat/test-render-offsets.R", "tests/testthat/test-history.R"],
  lesson: `
jellyqda hat rund 40 Testdateien mit Hunderten Prüfungen. Sie laufen mit \`devtools::test()\` und bei jeder Paketprüfung.

**Aufbau eines Tests**:

{{src:tests/testthat/test-render-offsets.R|test_that("overlapping codings do not duplicate text|10}}

- \`test_that("Beschreibung", { … })\` gruppiert Prüfungen.
- \`expect_identical(a, b)\`, \`expect_equal\`, \`expect_error(code, "Text")\`, \`expect_true\`.
- \`on.exit(qda_close(), add = TRUE)\` räumt auch nach einem Fehler auf.
- \`jellyqda:::\` greift auf interne Funktionen zu.

**Helfer** in \`helper-*.R\` werden vor allen Tests geladen:

{{src:tests/testthat/helper-setup.R|new_project <- function|7}}

- \`new_project()\` legt ein frisches Projekt im temporären Ordner an, ohne Auto-Backups (\`auto_snapshot = Inf\`).
- Die Sprache wird auf Deutsch festgelegt, weil die Tests deutsche Meldungen prüfen.
- \`helper-transcript.R\` erzeugt künstliche Transkripte mit vielen Sprecherwechseln.

**Regressionstests**: Wenn ein Fehler gefunden wird, schreibt man zuerst einen Test, der ihn zeigt, dann die Korrektur. \`test-render-offsets.R\` ist so entstanden.

Im Menü **„Tests“** siehst du alle Testdateien, wie viele Tests sie haben und welche \`qda_*\`-Funktionen sie am meisten benutzen.`,
  quiz: [
    { q: "Warum setzen die Tests auto_snapshot = Inf?", o: ["Damit Tests schneller sind und keine Backup-Dateien entstehen", "Weil Backups in Tests verboten sind", "Für Undo", "Zufall"], a: 0 },
    { q: "Welche Funktion prüft, dass ein Aufruf einen Fehler wirft?", o: ["expect_identical", "expect_error", "expect_true", "stop"], a: 1 },
    { q: "Was ist ein Regressionstest?", o: ["Ein Test für Statistik", "Ein Test, der einen einmal gefundenen Fehler dauerhaft verhindert", "Ein langsamer Test", "Ein Test für alte R-Versionen"], a: 1 },
    { q: "Warum stellt helper-setup.R die Sprache auf Deutsch?", o: ["Weil die Autorin Deutsch spricht", "Die meisten Tests prüfen deutsche Texte (die Quellsprache)", "Weil testthat nur Deutsch kann", "Für CRAN"], a: 1 }
  ]
},
{
  id: "m-ci", branch: "meister", title: "CI, R CMD check & Releases", short: "CI", req: ["m-tests", "g-git2"], xp: 50,
  files: [".github/workflows/R-CMD-check.yaml", ".github/workflows/website.yml", "cran-comments.md", "NEWS.md", "dev/stress_test.R"],
  lesson: `
**Continuous Integration** (CI): Bei jedem Push und jedem Pull Request prüft GitHub das Paket automatisch.

{{src:.github/workflows/R-CMD-check.yaml|matrix:|8}}

- Vier Kombinationen: Ubuntu mit R-release und R-devel, macOS, Windows. So prüft auch CRAN.
- Nur der Linux-Lauf baut zusätzlich das **PDF-Handbuch** (LaTeX über TinyTeX).
- \`fail-fast: false\`: Alle Plattformen laufen zu Ende, auch wenn eine scheitert.

**R CMD check --as-cran** prüft u. a.:

- Das Paket lässt sich bauen und installieren.
- Alle \`@examples\` laufen fehlerfrei.
- Alle Tests sind grün.
- Die Doku passt zu den Funktionen (Argumente!).
- Keine Dateien bleiben im System-Temp zurück (deshalb die Backup-Sonderregel).

**Ein zweiter Workflow** ([[.github/workflows/website.yml]]) baut die Webseite und das Wiki (\`dev/wiki/build_wiki.sh\`) und veröffentlicht sie auf GitHub Pages.

**Release-Ablauf** (wie bei 0.10.0, Branch \`release/0.10.0\`):

- Version in DESCRIPTION erhöhen, [[NEWS.md]] ergänzen
- \`devtools::document()\`, \`devtools::check()\`
- Pull Request, CI grün, mergen
- [[cran-comments.md]] für die CRAN-Einreichung pflegen

**Stresstest**: [[dev/stress_test.R]] misst mit bis zu 150 Interviews, wie lange Aktionen dauern. Die Ergebnisse stehen in \`dev/stress-test-results.md\` und speisen die Zeitschätzung des Berichts.`,
  quiz: [
    { q: "Auf wie vielen Betriebssystem/R-Kombinationen läuft der R-CMD-check?", o: ["1", "2", "4", "10"], a: 2 },
    { q: "Was bedeutet fail-fast: false?", o: ["Fehler werden ignoriert", "Alle Plattformen laufen zu Ende, auch wenn eine scheitert", "Tests laufen schneller", "Nur ein Fehler wird gemeldet"], a: 1 },
    { q: "Was prüft R CMD check unter anderem?", o: ["Die Rechtschreibung im README", "Dass alle @examples und Tests laufen und die Doku passt", "Die Geschwindigkeit", "Die Git-Historie"], a: 1 }
  ]
},
{
  id: "m-boss", branch: "meister", title: "Abschlussprüfung: jellyqda komplett", short: "Boss", req: ["p-select", "t-report", "k-undo", "m-ci", "t-merge", "t-ic", "a-query"], xp: 150, boss: true,
  lesson: `
Du bist am Ende des Baums angekommen. Die Abschlussprüfung mischt Fragen aus **allen** Skills und zusätzlich automatisch erzeugte Fragen zu Dateien und Funktionen.

Bestehen: **mindestens 80 %**.

Bevor du startest, erkläre dir selbst (laut oder schriftlich) diese fünf Fragen. Wenn du sie ohne Nachschlagen beantworten kannst, hast du jellyqda verstanden:

- Warum kann jellyqda Codings als reine Zeichenpositionen speichern, und was müsste passieren, damit das kaputtgeht?
- Wie entsteht der Undo-Stapel nach einem Neustart von R?
- Welche Dateien durchläuft ein Mausklick auf einen Code, vom Browser bis zur Datenbank und zurück?
- Wieso funktionieren Intercoder, Abfrage und Überschneidung mit derselben Matrix?
- Was müsstest du ändern, um eine neue Tabelle (z. B. „Tags“) einzuführen, die rückgängig machbar ist? (Tipp: schema.R, .SNAP_COLS, .SNAP_ORDER, .UNDOABLE, log_event mit changes.)`,
  quiz: []
}
);

/* ===================================================================== GLOSSAR */
JQC.glossary = [
  ["Audit-Trail", "Lückenloses Protokoll aller Aktionen in der Tabelle events. Grundlage für Undo/Redo und für den Methodenteil."],
  ["Ankerbeispiel", "Typische Textstelle, die zeigt, wann ein Code passt. Teil des Kodierleitfadens (codes.anchor)."],
  ["bump()", "Helfer im Shiny-Server, der rv$tick erhöht und dadurch alle abhängigen Ausgaben neu zeichnen lässt."],
  ["Code", "Kategorie im Codesystem. Codes bilden über parent_id einen Baum."],
  ["Code-Familie", "Ein Hauptcode mit allen Subcodes. Teilt eine Farbe (root_color)."],
  ["Coding", "Ein Code an einer Textstelle: source_id, code_id, start, end."],
  ["Cohens Kappa", "Übereinstimmungsmaß zweier Codierender über den Zufall hinaus: (po − pe) / (1 − pe)."],
  ["Custom Message", "Nachricht vom R-Server an JavaScript (session$sendCustomMessage)."],
  ["DBI", "R-Paket mit einer einheitlichen Schnittstelle zu Datenbanken (dbConnect, dbGetQuery, dbExecute)."],
  ["Eingefrorener Text", "sources.frozen_text: beim Import einmal extrahiert und nie wieder verändert. Alle Offsets beziehen sich darauf."],
  ["Fall", "Person, Gruppe oder Organisation, unabhängig von Dokumenten (cases, case_members)."],
  ["Fremdschlüssel", "Spalte, die auf die id einer anderen Tabelle zeigt (REFERENCES). Mit ON DELETE CASCADE werden abhängige Zeilen mitgelöscht."],
  ["i18n", "Internationalisierung. In jellyqda: deutsche Quelltexte in .t(), englische Kataloge."],
  ["In-vivo-Code", "Code, dessen Name ein wörtliches Zitat aus dem Material ist."],
  ["Invariante", "Bedingung, die immer gelten muss. Wichtigste in jellyqda: Der sichtbare Text von #doc ist exakt der eingefrorene Text."],
  ["KWIC", "Keyword in Context: jedes Vorkommen eines Wortes mit Text links und rechts (qda_kwic)."],
  ["Krippendorffs Alpha", "Zuverlässigkeitsmaß, hier nominal für zwei Codierende."],
  ["Memo", "Notiz. Vier Arten: Textstelle, Dokument, Code, Projekt."],
  ["meta_json", "JSON-Spalte in sources und cases für Import-Infos und Variablen."],
  ["NFC", "Unicode-Normalform, in der zusammengesetzte Zeichen (a + ¨) zu einem Zeichen (ä) werden."],
  ["Offset", "Zeichenposition im eingefrorenen Text. In jellyqda 1-basiert und inklusive."],
  ["observeEvent", "Shiny-Funktion, die Code ausführt, wenn sich ein Input ändert."],
  ["PRAGMA", "SQLite-Einstellung, z. B. foreign_keys = ON oder busy_timeout."],
  ["Pull Request", "Bitte auf GitHub, einen Branch in main zu mergen. Löst die CI-Prüfung aus."],
  ["reactiveValues", "Reaktiver Zustand in Shiny (bei jellyqda: rv)."],
  ["REFI-QDA", "Austauschformat zwischen QDA-Programmen (.qdpx = ZIP mit XML und Texten)."],
  ["roxygen2", "Erzeugt aus #'-Kommentaren die Hilfeseiten (man/) und NAMESPACE."],
  ["Segment", "Abschnitt eines Dokuments (Absatz, Sprecherbeitrag). Analyseeinheit."],
  ["Schnappschuss", "Kopie der betroffenen Zeilen vor und nach einer Aktion (details$changes im Event)."],
  ["SQLite", "Datenbank in einer einzigen Datei, ohne Server. Format der .jellyqda-Datei."],
  ["Surrogat-Paar", "Zwei UTF-16-Einheiten für ein Zeichen außerhalb der Grundebene (z. B. Emoji). Grund für jqCpLen."],
  ["Summary-Grid", "Tabelle mit einer Zusammenfassung pro Code × Dokument (summaries)."],
  ["tibble", "Moderner data.frame. Rückgabeformat der qda_*()-Funktionen."],
  ["Upsert", "Einfügen oder, falls vorhanden, aktualisieren. Z. B. qda_summary_set."],
  ["Vierfeldertafel", "2×2-Tabelle für einen Code: beide / nur A / nur B / keiner."]
];
