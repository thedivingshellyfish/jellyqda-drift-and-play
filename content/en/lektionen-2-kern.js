/* jellyqda drift & play – English lessons, package 2: the jellyqda core
   (map, project file, schema, import, codes, codings, segments, memos, audit
   trail, undo, backups, variables, i18n).
   Same ids, same structure and same answer positions as content/jellyqda.js;
   tools/i18n_check.js compares both. Only used on the English page. */
"use strict";

JQC_EN_LESSON("k-map", {
  lesson: `
Before you read single functions, you need a map. Open the **file explorer** next to it (menu “Files”).

**R/** is the heart. The files can be sorted into groups:

- **Project & state**: \`open.R\`, \`utils.R\`, \`schema.R\`, \`backup.R\`
- **Data API**: \`import.R\`, \`import_survey.R\`, \`pseudonymise.R\`, \`sources.R\`, \`codes.R\`, \`coding.R\`, \`segments.R\`, \`memos.R\`, \`summary.R\`, \`cases*.R\`
- **Log & undo**: \`events.R\`, \`history.R\`, \`undo.R\`
- **Analysis**: \`stats.R\`, \`analysis.R\`, \`units.R\`, \`query.R\`, \`cooccurrence.R\`, \`portrait.R\`, \`stopwords.R\`
- **Graphics**: \`plot_svg.R\`, \`plot_cooccurrence.R\`, \`plot_network.R\`, \`plot_portrait.R\`
- **Team**: \`intercoder*.R\`, \`merge.R\`
- **Output**: \`render.R\`, \`view.R\`, \`export.R\`, \`export_qdpx.R\`, \`report_*.R\`
- **App**: \`app.R\`, \`app_ui.R\`, \`app_helpers.R\`, \`app_server.R\`, \`app_server_*.R\`, \`addins.R\`
- **Language**: \`i18n.R\`, \`i18n_lookup.R\`, \`i18n_catalog_*.R\`

Every file starts with a **header comment** in the form \`# jellyqda :: file.R -- purpose\`. Always read it first. The package file [[R/jellyqda-package.R]] even says explicitly where to start:

{{src:R/jellyqda-package.R|Start reading here|4}}

**inst/app/www/** contains the browser side of the app: 19 JS files and 12 CSS files, numbered and joined into **one** file in this order. The overview is in [[inst/app/www/README.md]].

**tests/testthat/** contains about 40 test files, one per topic (\`test-segments.R\`, \`test-render-offsets.R\` …).

The file [[NEWS.md]] tells the story: with every version came features and with them files (0.8.0 intercoder, 0.9.0 graphics and REFI-QDA, 0.10.0 cases, merging, pseudonyms).

In the file explorer you can tick off every file as **“understood”**. The goal: all R files.`,
  quiz: [
    { q: "Where are the browser files (JS, CSS) of the app in the repository?", o: ["R/www/", "inst/app/www/", "website/", "docs/"], a: 1, w: "inst/ is copied along during installation, hence there." },
    { q: "Which group does history.R belong to?", o: ["Analysis", "Log & undo", "App", "Graphics"], a: 1, w: "history.R builds undo/redo from snapshots in the audit trail." },
    { q: "How does every R file in jellyqda start?", o: ["With library(jellyqda)", "With a header comment “# jellyqda :: file.R -- purpose”", "With the licence", "With a test"], a: 1, w: "The header lines are the quickest way to find your way around." },
    { q: "Which file would you open to understand how documents get into the database?", o: ["R/render.R", "R/import.R", "R/view.R", "R/stats.R"], a: 1 }
  ]
});

JQC_EN_LESSON("k-open", {
  lesson: `
Everything starts with [[qda_open]]. The function turns a path into an **active project**:

{{fn:qda_open|28}}

Step by step:

- Normalise the path and add \`.jellyqda\` if the extension is missing.
- Close a project that is already open. There is always **only one** active project.
- Connect with \`DBI::dbConnect(RSQLite::SQLite(), path)\`. If the file does not exist, SQLite creates it.
- \`PRAGMA busy_timeout = 5000\`: wait up to 5 s if the file is locked for a moment. \`PRAGMA foreign_keys = ON\`: switch on foreign keys.
- \`create_schema(con)\` creates missing tables or adds columns (migration).
- Save the state in \`.jellyqda_env\`: connection, path, empty text cache, empty undo stack.
- Write \`log_event("project_create" / "project_open")\` into the log.

**The global state** \`.jellyqda_env\` (defined in [[R/utils.R]]) is the reason why after \`qda_open()\` you never have to name the file again in any function. Every function gets the connection with [[qda_con]]:

{{fn:qda_con|8}}

**The text cache** [[.texts]]: frozen texts never change, and ids are never reused. That is why jellyqda may read every text from the database **once per session** and then keep it in memory.

**Resolving arguments**: almost all functions accept an **id or a name**. [[.resolve_source]] and [[.resolve_code]] translate that into a table row and say clearly when there is no match or several.

[[qda_project]] shows an overview: file size, number of rows per table, backup folder.`,
  quiz: [
    { q: "What happens with qda_open(\"thesis\") (without an extension)?", o: ["Error", "thesis.jellyqda is opened or created", "A folder thesis is created", "The file used last is opened"], a: 1, w: "The extension is added, and the file is created if needed." },
    { q: "How many projects can be active at the same time?", o: ["Any number", "Exactly one; qda_open closes an open one first", "Two (for intercoder)", "One per RStudio window"], a: 1, w: "A second project (intercoder, merge) is only read separately and read-only." },
    { q: "Why may jellyqda cache texts in memory without ever checking whether they changed?", o: ["Because texts are small", "Because frozen_text is never changed and ids are never reused", "Because SQLite does that automatically", "It actually may not"], a: 1, w: "That follows directly from the frozen-text idea and from AUTOINCREMENT." },
    { q: "What does qda_con() return when no project is open?", o: ["NULL", "A new empty database", "An error pointing to qda_open()", "The last connection"], a: 2 },
    { t: "order", q: "Order in qda_open():", items: ["Normalise the path", "Close an open project", "dbConnect + PRAGMAs", "create_schema(con)", "State in .jellyqda_env", "log_event(...)"] }
  ]
});

JQC_EN_LESSON("k-schema", {
  lesson: `
[[R/schema.R]] defines the whole database in one function: [[create_schema]]. It runs **every** time a project is opened.

The tables and how they relate:

- **sources**: documents. \`frozen_text\` is the frozen text, \`meta_json\` contains import information (hash, original file) and the **variables** of the document as JSON.
- **codes**: the code system. \`parent_id\` points to the parent code, which makes a **tree**. Plus colour, definition (\`description\`), anchor example (\`anchor\`) and coding rule (\`coding_rule\`).
- **codings**: a code on a passage: \`source_id\`, \`code_id\`, \`start\`, \`end\`, a comment (\`memo\`) and the Mayring fields \`paraphrase\`, \`generalization\`.
- **memos**: four kinds (\`kind\`): passage, document, code, project.
- **summaries**: one summary per cell (code × document) with \`UNIQUE (code_id, source_id)\`.
- **segments**: saved segments of a document (e.g. speaker turns).
- **cases** and **case_members**: cases and what belongs to them.
- **events**: the audit trail.

**Migration without a version number.** Everything is \`CREATE TABLE IF NOT EXISTS\`. New columns are added by a small helper function that looks first:

{{src:R/schema.R|have <- DBI::dbGetQuery(con, "PRAGMA table_info(memos)")|5}}

That way a project file from version 0.5 is brought up to date automatically when it is opened, without losing data. The comments “V3”, “V5 (0.6.0)”, “V6 (0.10.0)” show when which parts were added.

**A neat trick** in the uniqueness index of the codes:

{{src:R/schema.R|CREATE UNIQUE INDEX IF NOT EXISTS idx_codes_label_parent|2}}

In SQL \`NULL\` never counts as equal. Without \`IFNULL(parent_id, 0)\` there could be any number of top-level codes “Motivation”. With the trick, “no parent code” counts as 0, and duplicates at the top level are forbidden.

Try the schema out in the **SQL lab**.`,
  quiz: [
    { q: "Where does jellyqda store the variables of a document (e.g. age, role)?", o: ["In a table variables", "As JSON in sources.meta_json", "In codes.description", "Nowhere"], a: 1, w: "See sources.R: qda_source_set_var() writes into meta_json$variables." },
    { q: "Why does the index use IFNULL(parent_id, 0)?", o: ["For speed", "Because NULL is never equal in UNIQUE; otherwise there could be duplicate top-level codes", "Because SQLite does not know NULL", "For sorting"], a: 1 },
    { q: "How does jellyqda bring old project files up to date?", o: ["With a conversion wizard", "create_schema() runs every time a project is opened and adds missing tables and columns", "Not at all, old files don’t work", "Via a version number in the file"], a: 1 },
    { q: "Which table has the constraint UNIQUE (code_id, source_id)?", o: ["codings", "summaries", "memos", "segments"], a: 1, w: "Exactly one summary per cell of the summary grid." },
    { q: "What does CHECK (start >= 1 AND end >= start) in codings mean?", o: ["The database itself rejects impossible positions", "A test in testthat", "A comment", "A sort order"], a: 0 }
  ]
});

JQC_EN_LESSON("k-import", {
  lesson: `
[[qda_import]] turns files into frozen text. This is the only moment in which jellyqda reads text from a file.

**The steps per file:**

- **Calculate the hash**: \`digest::digest(f, algo = "sha256", file = TRUE)\`. If a file with this hash has already been imported, it is **skipped**. The same file never gets into the project twice.
- **Extract the text**, depending on the format:
  - \`.txt\`/\`.md\`: [[.read_text_file]] reads the raw bytes, recognises the encoding (UTF-8 or e.g. Latin-1) and converts to UTF-8.
  - \`.docx\`: [[.read_docx_file]] with the package **officer**.
  - \`.pdf\`: [[.read_pdf_file]] with **pdftools**. PDFs without a text layer (scans) are imported with a warning.
- **Normalise** with [[.normalize_text]]: uniform line endings, Unicode form NFC, no spaces at the end of lines.
- **Optionally pseudonymise**: names are replaced before the text is frozen (see the skill “Survey import & pseudonyms”).
- **Insert** into \`sources\` with \`frozen_text\` and \`meta_json\` (file name, hash, path of the original).
- **Copy the original** to \`originals/\` next to the project file.

{{src:R/import.R|sha <- digest::digest|6}}

**Why NFC?** In Unicode an “ä” can be stored as one character or as “a + umlaut dots” (two characters). Without normalisation the same text would have different lengths, and search and offsets would drift apart.

**Duplicate names**: two different files called \`interview.txt\` get unique names such as \`interview (2).txt\` ([[.unique_name]]). No original is overwritten.

The test data in \`inst/extdata/\` cover the special cases: \`interview_latin1.txt\` (old encoding), \`broken_scan.pdf\` (no text layer), \`interview_03.docx\`.`,
  quiz: [
    { q: "You import the same file twice. What happens?", o: ["Afterwards it is in the project twice", "The second import is skipped (same SHA-256 hash)", "The first one is overwritten", "Error"], a: 1 },
    { q: "What does Unicode normalisation NFC mean here?", o: ["Everything in lower case", "Composed characters such as “a + umlaut dots” become one character “ä”", "Removing all umlauts", "Conversion to ASCII"], a: 1 },
    { q: "What does jellyqda read Word files with?", o: ["readxl", "officer", "pdftools", "xml2"], a: 1 },
    { q: "What happens to a scanned PDF without a text layer?", o: ["The import stops", "Import with a warning; the original stays the source", "jellyqda runs OCR automatically", "It is ignored"], a: 1 },
    { t: "order", q: "Order when importing a file:", items: ["Calculate SHA-256 and skip duplicates", "Extract the text (txt/docx/pdf)", "Normalise (line endings, NFC)", "Optionally pseudonymise", "Insert into sources (frozen_text)", "Copy the original to originals/"] }
  ]
});

JQC_EN_LESSON("k-codes", {
  lesson: `
Codes form a **tree**: every code has at most one parent code (\`parent_id\`). Top-level codes have \`parent_id = NULL\`. A path looks like this: \`"Motivation / intrinsic"\`.

The API in [[R/codes.R]]:

- [[qda_codes]]: the codebook as a table, with path, depth and number of codings
- [[qda_code_add]]: \`qda_code_add("intrinsic", parent = "Motivation")\`
- [[qda_code_rename]], [[qda_code_set_color]]
- [[qda_code_move]]: a new parent code (drag & drop in the app)
- [[qda_code_delete]]: deletes the code **with all its subcodes and their codings**

**Walking the tree**: [[.code_tree]] in utils.R orders the codes **depth-first** (first a code, then all its children, then the next sibling code) and calculates \`depth\` and \`root_id\`. The colour of a code family comes from the top-level code (\`root_color\`).

{{src:R/utils.R|walk <- function(p, d, r)|10}}

\`walk\` calls itself (recursion) and writes into the vectors of the outer function with \`<<-\`. \`if (d < 50L)\` is an emergency brake against endless loops with broken data.

**Recursive SQL when deleting**: to find all descendants of a code, [[qda_code_delete]] uses a \`WITH RECURSIVE\` query:

{{src:R/codes.R|WITH RECURSIVE sub(id) AS|3}}

Before deleting, **all** affected rows (codes, codings, summaries, memos) are saved as a snapshot. That way undo really restores everything.

**Cycle check**: [[qda_code_move]] prevents a code from moving under one of its own subcodes. It walks up from the new parent code; if it meets the moved code on the way, it stops.

{{src:R/codes.R|# cycle check|6}}`,
  quiz: [
    { q: "What happens when you delete a top-level code with three subcodes?", o: ["Only the top-level code is deleted, the subcodes move up", "The top-level code, all subcodes and all their codings are deleted (can be undone)", "Deleting is forbidden", "The codings stay without a code"], a: 1 },
    { q: "Codes: A (id 1), A/B (id 2, parent 1). What happens with qda_code_move(1, parent = 2)?", o: ["A becomes a child of B", "Error: a code cannot go under one of its own subcodes", "B is deleted", "Both become top-level codes"], a: 1, w: "That would be a cycle: A → B → A." },
    { q: "In which order does .code_tree() return these codes? A, B (top level), A1 (child of A)", o: ["A, B, A1", "A, A1, B", "A1, A, B", "B, A, A1"], a: 1, w: "Depth-first: first A, then its child A1, then B." },
    { q: "Where does a subcode get its colour from in the display?", o: ["Always grey", "From the top-level code of its family (root_color)", "Randomly", "From the CSS"], a: 1, w: "Subcodes appear as a light shade with an underline in the family colour." },
    { t: "in", q: "With which SQL construct does qda_code_delete() find all descendants? (two words)", a: ["WITH RECURSIVE", "with recursive"] }
  ]
});

JQC_EN_LESSON("k-coding", {
  lesson: `
A **coding** connects a code with a passage of text. **Only** this is saved: which document, which code, \`start\`, \`end\`.

- Positions are **1-based** (the first character is 1) and **inclusive** (\`end\` belongs to it).
- Counting is in **Unicode characters**, like \`nchar(type = "chars")\`.
- The text of the passage is always \`substr(frozen_text, start, end)\`.

[[qda_code]] in detail:

{{fn:qda_code|40}}

What happens here:

- \`.resolve_source\` and \`.resolve_code\` turn an id or a name into the row.
- Instead of \`start\`/\`end\` you may give a \`segment\`. Then [[.segments_for]] fetches the limits of the segment.
- The offsets are checked against the length of the text. Invalid values lead to a clear error.
- \`INSERT\` with placeholders, then the new id via \`last_insert_rowid()\`.
- [[log_event]] with \`changes\`: snapshot **before** (empty) and **after** (the new row). That makes the coding undoable.

**Reading**: [[qda_codings]] returns all codings with the text of the passage. The text is cut from the cache via [[.passages]], instead of attaching the whole document text to every row with a JOIN. With thousands of codings that saved hundreds of MB.

**More functions**: [[qda_coding_recode]] (another code), [[qda_coding_set_memo]] (comment), [[qda_coding_delete]], [[qda_segments]] (all passages of a code; despite its name codings, not segments: the segments of a document come from \`qda_source_segments()\`).

Try out in the **offset lab** how a mouse selection becomes \`start\`/\`end\`.`,
  quiz: [
    { q: "Text: \"I'm working late.\" Which offsets does the word “working” have?", o: ["start 4, end 11", "start 5, end 11", "start 5, end 12", "start 4, end 10"], a: 1, w: "I=1, '=2, m=3, space=4, w=5 … g=11. 1-based and inclusive." },
    { q: "What does the table codings NOT save?", o: ["start and end", "code_id", "The marked text itself", "A comment (memo)"], a: 2, w: "The text always follows from substr(frozen_text, start, end)." },
    { q: "What happens with qda_code(1, \"A\", start = 50, end = 40)?", o: ["Start and end are swapped", "Error: invalid offsets", "An empty coding", "The database corrects it"], a: 1 },
    { q: "Why do codings stay valid when you change the segments of a document?", o: ["Because they save the segment number and it is counted along", "Because they save character positions, never segment numbers", "Because segments cannot be changed", "They do not stay valid"], a: 1 },
    { q: "What does qda_code() write in addition to the INSERT?", o: ["Nothing", "An event with a before/after snapshot (coding_add)", "A backup", "A copy of the document"], a: 1 }
  ]
});

JQC_EN_LESSON("k-seg", {
  lesson: `
A **segment** is a section of a document, e.g. a paragraph or a speaker turn. In the app you see “Seg 1”, “Seg 2” … in the margin. Segments are the **units of analysis** for intercoder agreement, queries and co-occurrences.

There are two sources, described in the header of [[R/segments.R]]:

- **Automatic** (default): paragraphs, separated by blank lines. Calculated when needed, nothing is saved ([[.segments_of]] in utils.R).
- **Saved** in the table \`segments\`: as soon as a document has been split by another rule or edited by hand. Then **only** the saved rows count.

[[.segments_for]] makes the decision:

{{fn:.segments_for|20}}

**Rules** for [[qda_segments_set]]: \`"paragraph"\`, \`"speaker"\` (speaker turns, by regex), \`"line"\` and more. [[.auto_segments]] calculates them.

**By hand**: [[qda_segment_split]] splits at a character position, [[qda_segment_merge]] joins with the next segment, [[qda_segment_define]] turns a marked passage into a segment of its own, [[qda_segments_reset]] goes back to automatic.

[[.trim_range]] makes sure that a segment never starts or ends with white space.

**The most important property**: codings save character positions, **never** segment numbers. Changing segments does not change a single coding. And every change can be undone via snapshots.

[[.seg_layout]] returns the segments **plus** the text before, between and after them, so that the display outputs every character exactly once.`,
  quiz: [
    { q: "A document has no rows in the table segments. Which segments apply?", o: ["None", "Automatic paragraphs (separated by blank lines)", "One segment per line", "One segment per sentence"], a: 1 },
    { q: "You split segment 3 in two. What happens to a coding that was in segment 4?", o: ["It is now in segment 5, the offsets are unchanged", "It is deleted", "It shifts by one character", "It has to be assigned again"], a: 0, w: "The number in the display changes, the saved positions do not." },
    { q: "Which function decides whether saved or automatic segments apply?", o: [".segments_of", ".segments_for", "qda_segments", ".auto_segments"], a: 1 },
    { q: "Which rule splits a group interview by person?", o: ["paragraph", "speaker", "line", "sentence"], a: 1 }
  ]
});

JQC_EN_LESSON("k-memo", {
  lesson: `
**Memos** are your notes while analysing. jellyqda knows four kinds (column \`kind\` in \`memos\`):

{{src:R/memos.R|kind        reference|7}}

[[qda_memo_add]] recognises the kind from the arguments:

\`\`\`r
qda_memo_add("Important passage", source = 1, start = 300, end = 420)  # passage
qda_memo_add("Context: interview in the office", source = 1)          # document
qda_memo_add("Definition: …", code = "Motivation")                     # code
qda_memo_add("Idea for chapter 4")                                     # project
\`\`\`

In addition, **every coding** can carry a short comment (\`codings.memo\`). The app lists them as “Comments on codings”.

**Migrating old projects**: earlier versions saved passage memos as codings with a reserved code “Memo”. [[.migrate_memo_codings]] converts them **once** when the project is opened. In the undo history this step is a **barrier**: nothing before it can be undone, because old events refer to the removed code.

**Summary grid**: [[R/summary.R]] saves one summary per cell (code × document). [[qda_summary_set]] writes with an **upsert**: if the cell already exists, it is updated, otherwise created. \`UNIQUE (code_id, source_id)\` in the schema takes care of that.

**Mayring**: for summarising content analysis every coding also has \`paraphrase\` and \`generalization\` ([[qda_coding_set_summary]] in analysis.R). The steps: paraphrase → generalisation → reduction to categories.`,
  quiz: [
    { q: "qda_memo_add(\"Note\", code = \"Team\") creates which kind of memo?", o: ["passage", "document", "code", "project"], a: 2 },
    { q: "qda_memo_add(\"Note\") without further arguments creates …", o: ["an error", "a project memo", "a document memo", "a coding"], a: 1 },
    { q: "What does UNIQUE (code_id, source_id) in summaries guarantee?", o: ["At most one summary per code-document cell", "That every code has a summary", "That summaries are sorted", "Nothing"], a: 0 },
    { q: "Which three steps belong to summarising content analysis according to Mayring?", o: ["Import → code → export", "Paraphrase → generalisation → reduction", "Read → mark → delete", "Segment → count → plot"], a: 1 }
  ]
});

JQC_EN_LESSON("k-audit", {
  lesson: `
**Every** action in jellyqda ends with a call to [[log_event]]. The result is a row in the table \`events\`: \`action\` (e.g. \`coding_add\`), \`details\` (JSON) and \`created_at\` (timestamp) – unless the action changed nothing.

{{fn:log_event|40}}

What happens here:

- **No change, no event**: if the snapshots before and after show the same (e.g. the same colour set again; timestamps do not count), [[log_event]] stops right at the start (\`.no_change(changes)\`). So there is no empty undo step where Ctrl+Z seems to do nothing. The check sits centrally here, so it covers every function that sets something.
- \`desc\` is a short description for the interface (“Coding added: 'Team' in Interview 1 (characters 120–245)”).
- \`changes\` are the **before/after snapshots** for undo. With \`dataframe = "rows"\`, table rows are saved as JSON objects.
- \`dbAppendTable\` appends the row. Events are **only appended**, never changed.
- **Automatic backup**: have at least \`auto_snapshot\` (default 25) events passed since the last backup? Then \`qda_backup(auto = TRUE)\` is called. \`auto_busy\` prevents the backup (which writes an event itself) from triggering itself again recursively. \`tryCatch\` makes sure that a failed backup does not prevent the actual action.

**Reading**: [[qda_events]] returns the log as a table. You can export it for the methods section of your thesis: \`qda_export("events")\`.

So the audit trail does **three jobs** at once: traceability for research, the basis for undo/redo and the trigger for automatic backups.`,
  quiz: [
    { q: "Which three jobs does the table events do?", o: ["Log, undo/redo, automatic backup trigger", "Export, import, translation", "Rendering, statistics, search", "Only the log"], a: 0 },
    { q: "What is .jellyqda_env$auto_busy for in log_event()?", o: ["Shows a loading animation", "Prevents the automatic backup from triggering itself again with its own event", "Locks the database", "Counts events"], a: 1 },
    { q: "What happens when the automatic backup fails (e.g. the disk is full)?", o: ["The action is undone", "The error is caught, the action stays saved", "R crashes", "The project is closed"], a: 1, w: "tryCatch(..., error = function(e) NULL)." },
    { t: "in", q: "After how many events is an automatic backup made by default?", a: ["25"], w: "qda_open(path, auto_snapshot = 25)" },
    { q: "You give a code the same colour again. What does log_event() write?", o: ["A new row with an undo step", "Nothing: before and after are the same, so no event and no undo step", "An error message", "An automatic backup"], a: 1, w: ".no_change(changes) at the start of log_event()." }
  ]
});

JQC_EN_LESSON("k-undo", {
  lesson: `
This is one of the most elegant parts of jellyqda. Read the header of [[R/history.R]]:

{{src:R/history.R|# Idea: every undoable action|18}}

**One mechanism for everything**: there is no undo code of its own per action. Every action saves which rows of which tables it changed, **before** and **after**.

- [[.snap]] reads the current rows \`ids\` of a table, only the columns from \`.SNAP_COLS\`. From \`sources\` only \`meta_json\`, never the huge (and unchangeable) text.
- [[.chg]] packs \`list(table, before, after)\`.
- [[.apply_changes]] brings the tables into the state “before” (undo) or “after” (redo): rows that are missing in the target state are deleted; the others are written. Order according to \`.SNAP_ORDER\`: insert parents before children, delete children before parents.

**The stacks are not saved**, they are **calculated** from the audit trail ([[.history_state]]):

- An undoable action goes onto the undo stack and **empties the redo stack** (as in every editor).
- An \`undo\` event moves the action from the undo stack to the redo stack, a \`redo\` event moves it back.
- \`memo_migrate\` is a barrier and empties both stacks.

{{src:R/history.R|for (i in seq_len(nrow(ev))) {|14}}

That way **the history survives restarts**: if you close R and open the project tomorrow, you can still undo. Since an optimisation, \`.history_state\` remembers its result and only reads the new events.

[[qda_undo]] fetches the top event, restores \`before\` and writes an \`undo\` event itself. Events of old versions without a snapshot are handled by [[.legacy_undo]].

Try it out in the **undo lab**.`,
  quiz: [
    { q: "Where does jellyqda store the undo stack?", o: ["In a table undo_stack", "Nowhere: it is calculated from the table events", "In a file .undo", "Only in memory, gone after a restart"], a: 1 },
    { q: "You do A, B, then undo (B gone), then C. What is on the redo stack?", o: ["B", "Nothing, the new action C has emptied it", "A and B", "C"], a: 1 },
    { q: "Why does .snap() only save id and meta_json for sources?", o: ["For data protection", "The text is huge and never changes; only variables can change", "Because sources cannot be undone", "By chance"], a: 1 },
    { q: "When restoring a deleted code with codings: what has to be inserted first?", o: ["The codings", "The code (parents before children, .SNAP_ORDER)", "It doesn’t matter", "The event"], a: 1, w: "Otherwise the codings would violate the foreign key to codes." },
    { q: "What is the advantage of snapshot undo over undo code per action?", o: ["Less memory", "One single mechanism works for all actions, new ones too", "Faster loading", "No advantage"], a: 1 }
  ]
});

JQC_EN_LESSON("k-backup", {
  lesson: `
[[qda_backup]] packs the project file (and \`originals/\`) into a **ZIP file with a timestamp**, e.g. \`thesis_20261128-143012.zip\`.

{{fn:qda_backup|30}}

- **Where?** In \`jellyqda-backups/\` **outside** the project folder ([[default_backup_dir]]). If the project folder breaks, the backups survive. If the parent folder is not writable, they end up in the project folder.
- **Special case temp folder**: if the project is in R’s temporary folder (examples, tests), backups stay inside it. CRAN demands that nothing is left behind in the system temp.
- **Rotation**: only the newest \`keep = 10\` backups stay. \`unlink()\` deletes older ones.
- **Automatic**: [[log_event]] calls \`qda_backup(auto = TRUE)\` every 25 actions.

The backup is also the safety net for **merging**: a merge cannot be undone with Ctrl+Z, but via the backup that [[qda_merge]] makes beforehand.

[[R/addins.R]] provides backup and statistics as **RStudio add-ins** (menu “Addins”), registered in \`inst/rstudio/addins.dcf\`.`,
  quiz: [
    { q: "Why are backups outside the project folder by default?", o: ["So that they are not in the way", "So that they survive a damaged or deleted project folder", "Because of Git", "Because ZIP demands it"], a: 1 },
    { q: "What happens with the 11th backup when keep = 10?", o: ["It is not made", "The oldest backup is deleted", "All are deleted", "Error"], a: 1 },
    { q: "How do you undo a merge (qda_merge)?", o: ["Ctrl+Z", "Via the backup that qda_merge makes beforehand", "Not at all", "qda_undo(merge = TRUE)"], a: 1 }
  ]
});

JQC_EN_LESSON("k-vars", {
  lesson: `
[[qda_sources]] lists all documents with their number of characters, number of segments and how much is coded already.

**Variables** (case attributes) describe a document: age, role, location. They are stored as JSON in \`sources.meta_json$variables\`:

\`\`\`r
qda_source_set_var(1, "role", "nursing")
qda_source_set_var(1, "age", "34")
qda_source_vars(1)          # role = "nursing", age = "34"
\`\`\`

Variables are always **text**. That keeps the model simple; you convert numbers in R when needed.

Why JSON instead of a table of its own? Variables can be chosen freely, every document can have different ones. A column with JSON is flexible for that. The price: you cannot filter by them directly with SQL. That is why [[.all_source_vars]] reads the variables of **all** documents in **one** query and returns a list (id → named vector).

[[.source_meta]] fetches id, name and meta_json **without** the possibly very long text.

Variables are needed for:

- the **case comparison** ([[qda_case_matrix]]): codes × values of a variable,
- **queries** by group ([[qda_query]] with \`vars = list(role = "nursing")\`),
- **cases from variables** ([[qda_cases_from_variable]]).

Every change can be undone: the snapshot covers \`sources\` with \`id\` and \`meta_json\`.`,
  quiz: [
    { q: "Where are the variables of a document?", o: ["In codes", "In sources.meta_json as JSON", "In a table vars", "In memos"], a: 1 },
    { q: "Which type do variable values have?", o: ["Always a number", "Always text", "Depends on the input", "Date"], a: 1 },
    { q: "Why does .all_source_vars() read all documents in one query?", o: ["Because SQLite only allows one query", "So that filters over many documents don’t need a query of their own for every document", "Because of the cache", "By chance"], a: 1 }
  ]
});

JQC_EN_LESSON("k-i18n", {
  lesson: `
jellyqda can be used in **German and English**. The principle is called **i18n** (internationalization: i + 18 letters + n).

**German is the source language.** Every visible text is written in German in the code, wrapped in \`.t()\`:

\`\`\`r
shiny::showNotification(.t("Coding gespeichert"))
\`\`\`

[[.t]] looks the German text up in the table \`.I18N_EN\` and returns it in English when the language is \`"en"\`. Unknown texts stay unchanged.

{{fn:.t|10}}

**The language** is decided by [[.lang]] in this order:

- set for the running app, or [[qda_language]]\`("en")\`,
- the option \`jellyqda.lang\`,
- the system language: German locale → \`"de"\`, otherwise \`"en"\`.

The translations are spread over several catalogues (\`i18n_catalog_app.R\`, \`…_analysis.R\`, \`…_report.R\`, \`…_features.R\`, \`…_cases.R\`), [[R/i18n_lookup.R]] joins them into the table \`.I18N_EN\`.

**In the browser** [[.jq_i18n_script]] sends the English catalogue to the page as \`window.jqI18n\`. JS translates with [[jqT]] and fills placeholders with [[jqF]]: \`jqF('{0}: {1} ({2})', [label, text, key])\`. Numbered placeholders allow the word order to differ between languages.

The URL \`?lang=en\` switches the language of an app session ([[.lang_from_query]]).

Among other things, \`test-i18n.R\` checks that every \`.t("…")\` text has a translation.`,
  quiz: [
    { q: "What is the source language of the texts in the jellyqda code?", o: ["English", "German", "Both at the same time", "None, everything comes from catalogues"], a: 1 },
    { q: "What does .t(\"Unbekannter Text\") return with language \"en\" when there is no translation?", o: ["NA", "\"Unbekannter Text\"", "An error", "\"\""], a: 1 },
    { q: "Why does jqF use numbered placeholders {0}, {1}?", o: ["Because JS cannot join strings", "So that the translation can change the word order", "For number formats", "For dark mode"], a: 1 },
    { t: "in", q: "Which function sets the language of the app and the report in R? (name)", a: ["qda_language", "qda_language()"] }
  ]
});
