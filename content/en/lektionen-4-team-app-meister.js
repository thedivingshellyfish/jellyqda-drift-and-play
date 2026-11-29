/* jellyqda drift & play – English lessons, package 4: team & exchange, the
   Shiny app and mastery (intercoder, merge, export, report, app architecture,
   server, JS↔R bridge, CSS, mouse click, tests, CI, final test).
   Same ids, same structure and same answer positions as content/jellyqda.js;
   tools/i18n_check.js compares both. Only used on the English page. */
"use strict";

JQC_EN_LESSON("t-ic", {
  lesson: `
How reliable is your code system? A second person codes the same material, then the two are compared. The process across six files:

{{src:R/intercoder_stats.R|Overview of the intercoder files|8}}

**1. Blind copy** ([[qda_intercoder_copy]]): keeps documents, segments, variables, code system and guideline; **removes** codings, summaries, other memos and the audit trail.

**2. Comparison** ([[qda_intercoder]]): [[.ic_build]] reads both projects (the other one **read-only**), matches documents via a **hash of the text** (not via the name) and codes via their path. Then one logical matrix per person (units.R).

**3. The 2×2 table** per code: a = both coded, b = only A, c = only B, d = neither. From it, [[.ic_stats]] calculates:

{{fn:.ic_stats|17}}

- **Percentage agreement** \`po = (a + d) / n\`
- **Expected chance agreement** \`pe\`
- **Cohen’s kappa** \`(po − pe) / (1 − pe)\`: agreement beyond chance. Undefined (NA) when \`pe = 1\`.
- **Brennan & Prediger** \`2·po − 1\` (two categories)
- **Krippendorff’s alpha** (nominal, two people)

[[.ic_rating]] puts kappa into words according to **Landis & Koch** (1977): up to 0 poor, up to 0.2 slight, up to 0.4 fair, up to 0.6 moderate, up to 0.8 substantial, above that almost perfect.

**4. Differences** ([[qda_intercoder_diff]]): the units in which you disagree, for the consensus discussion.

**5. Consensus** ([[qda_intercoder_adopt]]): take over the other person’s codings for a unit, as one undo step.

Calculate it yourself in the **kappa lab**.`,
  quiz: [
    { q: "a = 40, b = 5, c = 5, d = 50. What is the percentage agreement?", o: ["0.40", "0.90", "0.50", "0.95"], a: 1, w: "(40 + 50) / 100 = 0.90" },
    { q: "Why are documents matched via a hash of the text when comparing?", o: ["Hashes are shorter", "The name can differ; identical text means an identical document", "Because names are secret", "Because of SQLite"], a: 1 },
    { q: "Nobody used a code (a = b = c = 0). What is kappa?", o: ["1", "0", "NA (undefined, because pe = 1)", "-1"], a: 2 },
    { q: "What does qda_intercoder_copy() remove from the copy?", o: ["The documents", "The code system", "The codings (and summaries, other memos, the audit trail)", "The segments"], a: 2 },
    { q: "Kappa = 0.72. What is the rating according to Landis & Koch?", o: ["moderate", "substantial", "almost perfect", "fair"], a: 1 }
  ]
});

JQC_EN_LESSON("t-merge", {
  lesson: `
**Team work**: one person creates the project (documents, code system, guideline) and hands out copies. Everyone codes their part. [[qda_merge]] brings the work back into the main project.

{{src:R/merge.R|documents   matched by|14}}

The rules in short:

- **Documents** via the frozen text, not the name. New ones are added.
- **Codes** via the path (“Team / Support”). Missing ones are created under the right parent code.
- **Codings** are added, unless the same code already covers the same passage.
- **Variables**: missing ones are added; a **different value is a conflict**, and the open project keeps its value.

**Safety**:

- The other file is only opened **read-only**.
- \`dry_run = TRUE\`: everything runs in a **transaction that is rolled back**. That is how the app shows beforehand what would happen.
- A real merge first makes a **backup**. You undo it via this backup, not with Ctrl+Z.

[[.merge_read]] reads a table of the other file and fills columns that did not exist there yet (in older versions) with \`NA\`. That way old project files can be merged too.`,
  quiz: [
    { q: "How does qda_merge recognise that two documents are the same?", o: ["By the name", "By the frozen text", "By the id", "By the import date"], a: 1 },
    { q: "What happens with qda_merge(..., dry_run = TRUE)?", o: ["Nothing is read", "Everything runs in a transaction that is rolled back at the end; you only see what would happen", "Only a backup is made", "The copy is deleted"], a: 1 },
    { q: "Document 1 has role = \"nursing\", the copy has role = \"doctor\". What happens?", o: ["The value of the copy wins", "Conflict: the open project keeps \"nursing\"", "Both values are saved", "Error"], a: 1 }
  ]
});

JQC_EN_LESSON("t-export", {
  lesson: `
[[qda_export]] writes results to \`exports/\` next to the project file: segments, codebook, codings, audit trail as **CSV**, **Excel** (writexl) or **Word** (officer), plus the HTML report. Every export is logged.

**REFI-QDA** is the exchange format between QDA programs (MAXQDA, ATLAS.ti, NVivo, QualCoder). [[qda_export_qdpx]] writes a \`.qdpx\` file: a ZIP with

- \`project.qde\`: XML with users, codebook, variables, sources, notes,
- \`sources/<GUID>.txt\`: the frozen text of every document.

**Converting the offsets** is a nice detail:

{{src:R/export_qdpx.R|# Positions: REFI counts|2}}

jellyqda counts from 1 with an inclusive end, REFI from 0 with an exclusive end. A coding [5, 11] becomes startPosition 4, endPosition 11.

**GUIDs**: in REFI every object needs a worldwide unique ID. [[.qdpx_guid]] derives it **deterministically** from the project and the row id. Exporting twice gives the same GUIDs, which makes comparisons possible.

[[.qdpx_esc]] escapes text for XML and removes characters that are forbidden in XML 1.0.

What REFI does not know (segments, summary grid, audit trail) is not exported. Your project is still **never locked in**.`,
  quiz: [
    { q: "A jellyqda coding has start = 1, end = 10. Which REFI positions does that give?", o: ["start 1, end 10", "start 0, end 10", "start 0, end 9", "start 1, end 11"], a: 1, w: "startPosition = start − 1, endPosition = end." },
    { q: "What is a .qdpx file?", o: ["An SQLite file", "A ZIP archive with project.qde (XML) and the texts", "A PDF", "An Excel file"], a: 1 },
    { q: "Why are the GUIDs deterministic?", o: ["Because randomness does not work in R", "Exporting twice gives the same GUIDs", "For security", "Because MAXQDA demands it"], a: 1 }
  ]
});

JQC_EN_LESSON("t-report", {
  lesson: `
The **report** is a standalone HTML page, ready to print on A4, without background colours. [[.report_html]] in export.R builds it from sections:

- overview and frequencies in percent
- code system with guideline
- [[.viz_report_cooc]] / [[.viz_report_portraits]] ([[R/report_visuals.R]]): the same SVG graphics as in the app. At most 25 codes for large projects.
- [[.report_cases_html]]: cases (if there are any)
- [[.ic_report_html]]: the last intercoder comparison from the audit trail
- [[.report_doc_html]]: every interview with a **margin column** that shows where which codings, comments and memos are. Uses the same cutting method from render.R.

Every section returns \`""\` when there is nothing to show. That keeps \`.report_html\` simple: just join the sections.

**In the app** ([[R/app_server_report.R]]): a dialog offers **overview** (fast, without documents) or **complete**. [[.report_estimate]] estimates the time from the values of the stress test (\`dev/stress_test.R\`, up to 150 interviews). A progress bar, and a hint when nothing moves, come from [[inst/app/www/js/19-report.js]]. The finished report opens in a new browser tab.`,
  quiz: [
    { q: "What does a report section function return when there is nothing to show?", o: ["NULL", "\"\" (empty text)", "An error", "NA"], a: 1 },
    { q: "Why does the report have no background colours?", o: ["Because HTML cannot do that", "It is designed to be printed on A4", "For data protection", "Because of dark mode"], a: 1 },
    { q: "Where does the time estimate in the report dialog come from?", o: ["Chance", "From the measurements of the stress test", "From the internet", "From the audit trail"], a: 1 }
  ]
});

JQC_EN_LESSON("p-arch", {
  lesson: `
[[qda_app]] starts a local Shiny app on \`127.0.0.1\` (only your own computer, no internet) and opens it in the RStudio Viewer or the browser.

The file [[R/app.R]] explains how it is split up:

{{src:R/app.R|The app is spread over several files|18}}

**The layout** ([[.jellyqda_ui]] in [[R/app_ui.R]]) follows the working logic of MAXQDA, but with its own look:

- **left**: documents (top), code system (bottom)
- **middle**: document browser (mark text → codes), below it the passages found for a code
- **right**: memos

A top bar, a toolbar and a grid with **seven movable panels**. The browser saves the arrangement in \`localStorage\`.

**Including CSS and JS**: [[.jellyqda_assets]] reads all files from \`www/css\` and \`www/js\` **in name order** and writes them into **one** \`<style>\` and **one** \`<script>\` tag:

{{fn:.jq_read_assets|12}}

What follows from it:

- The order of the CSS rules is that of the file numbers.
- A JS function from \`01-helpers.js\` is available in all other files.
- A new file only needs the right number, no registration.

[[R/app_helpers.R]] contains small helpers: button icons ([[.jq_ico]]), in vivo names, the report as an HTTP response, the favicon.`,
  quiz: [
    { q: "At which address does the app run?", o: ["On a server on the internet", "127.0.0.1 (only your own computer)", "github.io", "localhost:80 for everyone on the Wi-Fi"], a: 1 },
    { q: "How are the 19 JS files loaded into the page?", o: ["One by one with 19 script tags", "Joined in name order into one script tag", "With a bundler such as webpack", "Not at all, they are part of Shiny"], a: 1 },
    { q: "You want to add a new JS file. What do you have to do?", o: ["Register it in app.R", "Put it in www/js with a fitting number (e.g. 20-xyz.js) and reinstall the package", "Add it to NAMESPACE", "Add it to DESCRIPTION"], a: 1 },
    { q: "What is in the middle column of the app?", o: ["Memos", "Document browser and passages found", "Code system", "Settings"], a: 1 }
  ]
});

JQC_EN_LESSON("p-server", {
  lesson: `
[[.jellyqda_server]] holds the **reactive state** of a session and registers the server parts.

{{src:R/app_server.R|# Reactive state of the session:|20}}

**The pattern \`rv$tick\` + \`bump()\`**: almost every action changes the database. But Shiny knows nothing about SQLite. That is why there is a counter \`tick\`:

- After every change the handler calls \`bump()\`. \`tick\` goes up by 1.
- All outputs that read \`rv$tick\` are recalculated: document, code tree, memo list, statistics.

That is rough, but robust: it can never happen that a list shows outdated data.

**Server parts**: every file \`app_server_*.R\` defines functions such as \`.srv_document_browser(input, output, session, rv, …)\`. \`.jellyqda_server\` calls them **in a fixed order**, so that the observers are always created the same way:

- **documents**: document tree, import, full-text search, variables, segments
- **coding**: document browser, coding bar, clicked coding
- **codes**: code system, passages found, drag & drop
- **memos**: memo panel
- **project**: header, undo/redo, layout, quit
- **analysis**, **tables**, **intercoder**, **query**, **visuals**, **report**, **cases**, **merge**, **survey**, **pseudonyms**

**Shared helpers** are in \`.jellyqda_server\` itself, e.g. \`assign_sel(code_id)\`: saves the current selection \`rv$sel\` with a code. The code tree, the coding bar and the search use it.

\`notify_undo(msg)\` shows a message with an “Undo” link.

In the menu **“Bridge”** you see all inputs and messages between browser and server, read automatically from the code.`,
  quiz: [
    { q: "What is rv$tick for?", o: ["Measuring time", "A counter whose increase redraws all outputs that depend on it", "Saves the number of codings", "Counts mouse clicks"], a: 1 },
    { q: "Why does jellyqda need bump() at all?", o: ["Shiny does not notice changes in the SQLite file by itself", "Because of speed", "For undo", "For the translation"], a: 0 },
    { q: "Where is rv$sel (the current text selection) defined?", o: ["In app_ui.R", "In .jellyqda_server (app_server.R)", "In coding.R", "In 01-helpers.js"], a: 1 },
    { q: "Which file contains the server part for undo/redo?", o: ["app_server_coding.R", "app_server_project.R", "history.R", "app_server_memos.R"], a: 1 }
  ]
});

JQC_EN_LESSON("p-bridge", {
  lesson: `
The browser and the R server talk in **two directions**:

**Browser → server: inputs.** JS sets \`Shiny.setInputValue('name', value)\`, R reacts with \`observeEvent(input$name, …)\`. Examples:

- \`selection\`: the marked passage (\`02-text-selection.js\`)
- \`caret\`: the cursor position on a simple click (for “Split here”)
- \`assign_code\`: a click on a code in the coding bar
- \`code_color\`: a new colour from the colour picker (\`15-code-tree.js\`)

**Server → browser: custom messages.** R sends \`session$sendCustomMessage("jellyqdaScroll", list(cid = 12))\`, JS has a handler:

{{src:inst/app/www/js/10-server-messages.js|Shiny.addCustomMessageHandler('jellyqdaScroll'|12}}

The five message types: \`jellyqdaScroll\` (scroll to a coding), \`jellyqdaHistory\` (tooltips of undo/redo), \`jellyqdaMemoFocus\`, \`jellyqdaReset\`, \`jellyqdaReportReady\`.

The \`setTimeout(…, 250)\` is important: the server is just redrawing the document. Only after that does the \`<mark>\` exist that should be scrolled to.

**Delegated clicks** ([[inst/app/www/js/04-list-clicks.js]]): lists consist of rows with \`data-\` attributes (\`data-codeid\`, \`data-srcid\`). A handler on the document reads the attribute and sets the matching input.

**Keyboard shortcuts** ([[inst/app/www/js/06-shortcuts.js]]): Ctrl+Z / Ctrl+Y click the undo/redo buttons.

**On loading** ([[inst/app/www/js/11-page-load.js]]): restore the layout from \`localStorage\`, set zoom and dark mode.`,
  quiz: [
    { q: "What is the message called with which R makes the browser scroll to a coding?", o: ["scrollTo", "jellyqdaScroll", "input$scroll", "jqScroll"], a: 1 },
    { q: "Why does the jellyqdaScroll handler wait 250 ms?", o: ["For an animation", "The server is just rendering the document again; the target <mark> only exists after that", "Because of the network connection", "By chance"], a: 1 },
    { q: "How does a click handler know the id of the clicked code?", o: ["From a data-codeid attribute of the row", "From the text", "From the server", "From localStorage"], a: 0 },
    { t: "in", q: "What is the input called through which JS sends the marked passage to R?", a: ["selection", "input$selection"] }
  ]
});

JQC_EN_LESSON("p-css", {
  lesson: `
The twelve CSS files in \`inst/app/www/css/\` are split by area and joined in number order:

- \`01-layout.css\`: basic layout, grid, panels
- \`02-document.css\`: document browser: \`<mark>\`, overlaps, segment numbers
- \`03-action-bar.css\`: action and coding bar
- \`04-lists.css\`: lists (codes, documents, passages, memos)
- \`05-toolbar.css\`, \`06-tables.css\`
- \`07-dark-mode.css\`: **overrides** the colours from 01–06
- \`08-code-tree.css\` … \`12-cases.css\`: later features, each with dark mode rules of its own at the end

**Fixed colours** according to [[inst/app/www/README.md]]: main colour \`#2c6fbb\` (blue), memo colour \`#b58900\` (yellow), duplicate codings \`#d81b60\` (pink).

**Dark mode**: on a click, [[inst/app/www/js/08-display.js]] sets \`data-bs-theme="dark"\` on \`<html>\`. That is the colour mode of Bootstrap 5.3. The rules in \`07-dark-mode.css\` start with \`[data-bs-theme="dark"]\` and redefine variables such as \`--jq-page\` and \`--jq-text\`.

{{src:inst/app/www/css/07-dark-mode.css|[data-bs-theme="dark"] {|8}}

**Segment numbers and overlap numbers** are \`::before\` content. That is not a detail of style, it is a must: only this way does the text of \`#doc\` stay identical to the frozen text.

{{src:inst/app/www/css/02-document.css|#doc mark.ovl.ovl-start::before|3}}

The contrasts in dark mode were checked, so that it stays easy to read.`,
  quiz: [
    { q: "How does the CSS know that dark mode is on?", o: ["From the class .dark on body", "From the attribute data-bs-theme=\"dark\" on the <html> element", "From a media query", "From a cookie"], a: 1 },
    { q: "Why can 07-dark-mode.css override the colours from 02-document.css?", o: ["Because of !important everywhere", "Because the files are loaded in number order and later rules win", "By chance", "Because Bootstrap does that"], a: 1 },
    { q: "Which colour marks duplicate codings (identical range)?", o: ["#2c6fbb blue", "#b58900 yellow", "#d81b60 pink", "#000 black"], a: 2 }
  ]
});

JQC_EN_LESSON("p-select", {
  lesson: `
Now you follow **one** single action through the whole system, from start to finish: you mark text and click a code.

**1. Releasing the mouse** ([[inst/app/www/js/02-text-selection.js]]):

{{src:inst/app/www/js/02-text-selection.js|$(document).on('mouseup'|24}}

- Only selections inside \`#doc\` count.
- \`anchor\` (start) and \`focus\` (end) can be swapped when you mark backwards. Hence \`Math.min\`/\`Math.max\`.
- \`+ 1\` at the start: JS counts from 0, jellyqda from 1. The end stays, because it is exclusive in JS and inclusive in jellyqda.

**2. Measuring the position** ([[absOffset]]): a \`Range\` from the start of \`#doc\` to the mouse position; its text length **in code points** ([[jqCpLen]]) is the offset.

{{fn:absOffset|8}}

This **only** works because \`#doc\` contains exactly the frozen text (the invariant of render.R).

**3. Server**: \`input$selection\` becomes \`rv$sel\`. The action bar appears: “Marked: characters X–Y” and code buttons.

**4. Clicking a code**: JS sets \`assign_code\`; in [[R/app_server_coding.R]], \`observeEvent(input$assign_code, …)\` calls the helper \`assign_sel()\`, which calls [[qda_code]] with \`rv$sel$start\` and \`rv$sel$end\`.

**5. Saving**: [[qda_code]] checks, inserts and writes [[log_event]] with a snapshot.

**6. Redrawing**: \`bump()\` increases \`rv$tick\`, [[.render_doc_html]] creates the new HTML with the \`<mark>\`, the list of codings and the statistics update, \`jellyqdaHistory\` updates the undo tooltip.

A bug-fix comment in \`03-document-clicks.js\` explains a trap: right after a mouse selection comes a \`click\` event. If it overwrote the selection (e.g. by a click on a segment), the wrong piece would be coded. [[hasTextSelection]] prevents that.`,
  quiz: [
    { q: "JS measures: 5 characters before the start of the selection, 12 characters before its end. Which offsets does jellyqda get?", o: ["start 5, end 12", "start 6, end 12", "start 6, end 13", "start 5, end 11"], a: 1, w: "start = 5 + 1 (1-based), end = 12 (exclusive in JS = inclusive in jellyqda)." },
    { q: "Why does absOffset use jqCpLen instead of .length?", o: ["Faster", "So that emojis count as one character, as in R", "Because of the translation", "For dark mode"], a: 1 },
    { q: "Why Math.min/Math.max for the selected range?", o: ["For rounding", "Because you can also mark backwards (focus before anchor)", "Because of overlaps", "For segments"], a: 1 },
    { t: "order", q: "Put the way from marking to the display in the right order.", items: ["mouseup → absOffset measures start and end", "Shiny.setInputValue('selection', …)", "Server: rv$sel, the action bar appears", "Click on a code → input$assign_code", "assign_sel() → qda_code() → INSERT + log_event", "bump() → .render_doc_html() redraws"] }
  ]
});

JQC_EN_LESSON("m-tests", {
  lesson: `
jellyqda has about 40 test files with hundreds of checks. They run with \`devtools::test()\` and with every package check.

**How a test is built**:

{{src:tests/testthat/test-render-offsets.R|test_that("overlapping codings do not duplicate text|10}}

- \`test_that("description", { … })\` groups checks.
- \`expect_identical(a, b)\`, \`expect_equal\`, \`expect_error(code, "text")\`, \`expect_true\`.
- \`on.exit(qda_close(), add = TRUE)\` cleans up even after an error.
- \`jellyqda:::\` reaches internal functions.

**Helpers** in \`helper-*.R\` are loaded before all tests:

{{src:tests/testthat/helper-setup.R|new_project <- function|7}}

- \`new_project()\` creates a fresh project in the temporary folder, without automatic backups (\`auto_snapshot = Inf\`).
- The language is set to German, because the tests check German messages.
- \`helper-transcript.R\` creates artificial transcripts with many speaker turns.

**Regression tests**: when a bug is found, you first write a test that shows it, then the fix. \`test-render-offsets.R\` came about that way.

In the menu **“Tests”** you see all test files, how many tests they have and which \`qda_*\` functions they use most.`,
  quiz: [
    { q: "Why do the tests set auto_snapshot = Inf?", o: ["So that tests are faster and no backup files are created", "Because backups are forbidden in tests", "For undo", "By chance"], a: 0 },
    { q: "Which function checks that a call throws an error?", o: ["expect_identical", "expect_error", "expect_true", "stop"], a: 1 },
    { q: "What is a regression test?", o: ["A test for statistics", "A test that permanently prevents a bug that was found once", "A slow test", "A test for old R versions"], a: 1 },
    { q: "Why does helper-setup.R set the language to German?", o: ["Because the author speaks German", "Most tests check German texts (the source language)", "Because testthat only knows German", "For CRAN"], a: 1 }
  ]
});

JQC_EN_LESSON("m-ci", {
  lesson: `
**Continuous integration** (CI): with every push and every pull request GitHub checks the package automatically.

{{src:.github/workflows/R-CMD-check.yaml|matrix:|8}}

- Four combinations: Ubuntu with R-release and R-devel, macOS, Windows. That is how CRAN checks too.
- Only the Linux run also builds the **PDF manual** (LaTeX via TinyTeX).
- \`fail-fast: false\`: all platforms run to the end, even if one fails.

**R CMD check --as-cran** checks, among other things:

- The package can be built and installed.
- All \`@examples\` run without errors.
- All tests are green.
- The documentation matches the functions (arguments!).
- No files are left behind in the system temp (hence the special rule for backups).

**A second workflow** ([[.github/workflows/website.yml]]) builds the website and the wiki (\`dev/wiki/build_wiki.sh\`) and publishes them on GitHub Pages.

**The release process** (as for 0.10.0, branch \`release/0.10.0\`):

- Increase the version in DESCRIPTION, add to [[NEWS.md]]
- \`devtools::document()\`, \`devtools::check()\`
- Pull request, CI green, merge
- Keep [[cran-comments.md]] up to date for the CRAN submission

**Stress test**: [[dev/stress_test.R]] measures with up to 150 interviews how long actions take. The results are in \`dev/stress-test-results.md\` and feed the time estimate of the report.`,
  quiz: [
    { q: "On how many operating system/R combinations does R-CMD-check run?", o: ["1", "2", "4", "10"], a: 2 },
    { q: "What does fail-fast: false mean?", o: ["Errors are ignored", "All platforms run to the end, even if one fails", "Tests run faster", "Only one error is reported"], a: 1 },
    { q: "What does R CMD check check, among other things?", o: ["The spelling in the README", "That all @examples and tests run and the documentation matches", "The speed", "The Git history"], a: 1 }
  ]
});

JQC_EN_LESSON("m-boss", {
  lesson: `
You have reached the end of the tree. The final test mixes questions from **all** skills plus automatically generated questions about files and functions.

To pass: **at least 80 %**.

Before you start, explain these five questions to yourself (out loud or in writing). If you can answer them without looking anything up, you have understood jellyqda:

- Why can jellyqda save codings as pure character positions, and what would have to happen for that to break?
- How does the undo stack come about after a restart of R?
- Which files does a mouse click on a code pass through, from the browser to the database and back?
- Why do intercoder, query and co-occurrence work with the same matrix?
- What would you have to change to introduce a new table (e.g. “tags”) that can be undone? (Tip: schema.R, .SNAP_COLS, .SNAP_ORDER, .UNDOABLE, log_event with changes.)`,
  quiz: []
});
