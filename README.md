# jellyqda drift & play

**Learn jellyqda by playing.** A learning app in plain language for the R package
[jellyqda](https://github.com/thedivingshellyfish/jellyqda) (qualitative content analysis, offline).
Step by step you learn how jellyqda works: from the basics (Git, R, SQL, HTML/CSS, JavaScript,
regex, Shiny) to every single R file, the undo mechanism and the Shiny app.

- **English:** https://thedivingshellyfish.github.io/jellyqda-drift-and-play/
- **Deutsch:** https://thedivingshellyfish.github.io/jellyqda-drift-and-play/de/ · [README auf Deutsch](README.de.md)

![Skill reef](docs/screenshots/skill-riff.png)

## What’s inside

| Area | What you do there |
|---|---|
| **Start** | Your companion jellyfish grows with your XP through 7 stages (planula → deep-sea medusa). “Your reef” shows every skill as a hexagon, the **depth gauge** shows how deep you have dived, and the **shell collection** your badges. |
| **Skill reef** | 46 lessons as an underwater reef. Passed skills glow, locked ones are bleached. Click for details, drag with the mouse to move the reef. |
| **Lessons** | “Simply put”, then step by step with short checks. Every underlined word in the code and the text explains itself when you tap it. A quiz at the end (passed from 80 %). |
| **Jellyfish** | Each of the more than 240 R functions is a jellyfish (the number grows with jellyqda, see `data/jq-data.js`). **Eggs** (by skill and difficulty) → **hatchery** (raising with 5 mini games) → **aquarium** (feeding with code: ordering lines, typing them out or writing them from memory). |
| **Code atlas** | All files with source code, all functions with a call graph, the JS↔R bridge and all tests – read automatically from the jellyqda repository. |
| **Playground → Games** | **Daily current** (3 questions a day, streak bonus) · **Journey of a click** (a coding travels from the mouse into the database) · **Bug hunt** (find bugs in real jellyqda code) · **Explain workshop** (explain functions in your own words) · **Expedition** (analyse an interview from `qda_open()` to the report) · **R console** (real R in the browser with webR, including some real jellyqda functions) |
| **Playground → Labs / Training** | 9 labs (Git simulator, real SQLite in the browser with a JOIN game, regex, JS console, CSS, offsets, undo, queries, kappa) and training with 7 modes. |
| **Glossary** | All terms in plain words. |

<p>
<img src="docs/screenshots/lektion.png" width="49%" alt="A lesson, step by step">
<img src="docs/screenshots/aquarium.png" width="49%" alt="Aquarium">
</p>

## Getting started

No build, no installation. Two ways:

```bash
# 1. just open it
open index.html            # macOS  (Linux: xdg-open index.html, Windows: double click)

# 2. or with a small local server
python3 -m http.server 8000
# then in the browser: http://localhost:8000  (German: http://localhost:8000/de/)
```

Everything runs offline and nothing comes from third-party servers: the fonts are part of the
project (`fonts/`, OFL licence), and so are the libraries for the SQL lab
([sql.js](https://github.com/sql-js/sql.js) 1.8.0) and the R console
([webR](https://docs.r-wasm.org/webr/) 0.5.9, about 45 MB the first time) in `vendor/`.
The R console needs a server (way 2 above, or GitHub Pages); opened straight from disk
(`file://`), the browser does not allow webR. `bash tools/vendor_libs.sh` makes the libraries
from the npm packages and checks their SHA-512.

**Privacy:** no cookies, no tracking; your progress stays in the browser’s `localStorage`. On GitHub
Pages, GitHub stores the IP address of every visit for security reasons. The note is in the app as
well (footer → Privacy).

Your progress lives only in your browser’s `localStorage`. With the floppy disk icon at the top right
you can save it as text and move it to another device.

The app runs on GitHub Pages as well: repository → Settings → Pages → branch `main`, folder `/`.

## Two languages

Like the whole jellyqda family, drift & play is available in English (`index.html`, the start page)
and in German (`de/index.html`). Switch with DE/EN at the top right or in the footer: you land on the
same view and keep your progress (both languages share the `localStorage`). Only the expedition has
its own state per language, because its codings are character positions in the (German or English)
interview.

- **The source texts are German.** Every visible text in the code is wrapped in `T("…")`
  (`js/core/00-sprache.js`). On the German page `T()` returns the text unchanged, on the English page
  the translation from `js/core/00-en.js` (German text → English text). For sentences whose word order
  differs there is `TF("Noch {1} XP bis {2}", a, b)`.
- **Content:** branches, skill names, the glossary, “simply put”, the explanations of words in the code
  and of the functions are in English in `content/en/inhalte.js`. The **lessons and quizzes** are in
  `content/en/lektionen-1-grundlagen.js` … `lektionen-4-team-app-meister.js`: same ids, same steps and
  the same answer positions as the German ones, so progress and quiz answers stay valid when you switch.
  **When you change a German lesson, change the English one too.** A skill without an English lesson
  would show its German lesson on the English page, with a note.
- **`de/index.html` is generated**, not edited by hand: after every change to `index.html`, run
  `python3 tools/build_de.py`.
- **Check:** `node tools/i18n_check.js` lists every `T("…")` text without an English version and
  compares every English lesson with the German one (steps, code blocks, source excerpts, quiz answers).

## Project structure

```text
jellyqda-drift-and-play/
├── LICENSE                    MIT licence
├── fonts/                     fonts (Atkinson Hyperlegible, Bricolage Grotesque, JetBrains Mono; OFL)
├── index.html                 page skeleton (English page): loads all CSS and JS files in a fixed order
├── de/index.html              German page, GENERATED by tools/build_de.py
├── logo.svg                   logo (violet → turquoise → lime), tab icon
├── apple-touch-icon.png, icon-192.png, icon-512.png, manifest.webmanifest   app icon for the home screen
├── css/                       the look, split by area (order = cascade)
│   ├── 00-schriften.css               the bundled fonts (instead of Google Fonts)
│   ├── 01-grundlagen-und-farben.css   colour tokens for light and dark, fonts
│   ├── …                              one area per file (header, lesson, jellyfish, reef …)
│   ├── 17-extras.css                  learning games
│   ├── 18-smartphone.css              phone layout
│   └── 19-fusszeile-und-sprache.css   footer and language button
├── js/
│   ├── core/                  the core (loaded first)
│   │   ├── 00-sprache.js      LANG, T(), TF(): German or English
│   │   ├── 00-en.js           English texts of the interface (German text → English text)
│   │   ├── 01-helfer.js       esc, shuffle, toast …
│   │   ├── 02-index.js        lookup tables: files, functions, skills
│   │   ├── 03-fortschritt.js  progress, XP, stages, the interface window.JQLW.api
│   │   ├── 04-syntax.js       syntax colours + tappable words in code
│   │   ├── 05-markdown.js     lesson text → HTML (with real source code)
│   │   ├── 06-quiz.js         quiz engine
│   │   ├── 07-auto-fragen.js  questions generated directly from the code
│   │   └── 08-rahmen.js       tabs, view(), companion jellyfish
│   ├── views/                 one file per view (start, skill reef, lesson, code atlas …)
│   ├── labs/                  one file per lab (git.js, sql.js, regex.js, …)
│   ├── games/                 jellyfish: state, drawing, mini games, raising, feeding, views, swarms
│   ├── extras/                learning games: tiefe.js, muscheln.js, stroemung.js, bug-jagd.js,
│   │                          erklaer-werkstatt.js, reise-des-klicks.js, expedition.js, r-konsole.js
│   └── router.js              starts the app (always loaded last)
├── content/                   hand-written content (German)
│   ├── grundlagen.js          branches + lessons on Git, R, SQL, web, JS, regex, Shiny
│   ├── jellyqda.js            lessons on jellyqda itself + glossary
│   ├── einfach.js             “simply put”, explanations of words in code, functions in plain words
│   └── en/                    English: inhalte.js (names, glossary, “simply put” …) and
│                              lektionen-1 … 4-*.js (lessons + quizzes, one file per package)
├── data/
│   ├── jq-data.js             GENERATED from the jellyqda repository (do not edit by hand;
│   │                          updated daily by .github/workflows/jq-data.yml)
│   └── JELLYQDA-LICENSE       licence of jellyqda (MIT), because jq-data.js contains its source code
├── vendor/                    sql.js and webR, GENERATED by tools/vendor_libs.sh (see vendor/README.md)
├── tools/
│   ├── build_data.py          creates data/jq-data.js
│   ├── bug_check.js           are the bug hunt cases still in jellyqda's code?
│   ├── build_de.py            creates de/index.html from index.html
│   ├── i18n_check.js          finds texts without an English version
│   └── vendor_libs.sh         fetches sql.js and webR (npm, hash checked) into vendor/
└── docs/screenshots/          pictures for this README
```

Every JS file starts with a header comment: **what** it does, **what** it provides and **what** it
needs. The comments in the code are mostly German.

### How the code fits together

- **No framework, no build step.** All scripts are plain `<script>` files and share one global
  namespace. A function from `js/core/01-helfer.js` is available everywhere.
- **Load order** (in `index.html`): language → data → content → `core` → `views` → `labs` → `games` →
  `extras` → `router.js`. Only code that runs *right away while loading* depends on the order (e.g.
  `02-index.js` builds its tables from `data/jq-data.js`). Everything else only runs when the app shows
  a view.
- **Views**: every view is a function `vName()` that writes its HTML into `<main id="app">` with
  `view(html, tab)`. `js/router.js` decides from the address (`#baum`, `#skill-g-sql`,
  `#qualle-qda-code` …) which view is shown.
- **Labs** register as `JQLABS.<name>(host)`, **jellyfish views** as `JQGAMES.v…()`. Both reach the
  core through `window.JQLW.api`.
- **Progress**: the object `S` in `js/core/03-fortschritt.js`, stored under the key
  `jellyqda-lernwelt-v1` in `localStorage`.

## Editing content

A lesson is an object in `content/grundlagen.js` or `content/jellyqda.js`:

```js
{
  id: "k-coding", branch: "kern", title: "Codings & Zeichen-Offsets", short: "Codings",
  req: ["k-import", "k-codes"],      // prerequisites = branches in the skill reef
  xp: 60, lab: "offset",             // optional: a lab inside the lesson
  files: ["R/coding.R"], fns: ["qda_code", "qda_codings"],
  lesson: `text in simple Markdown …`,
  quiz: [ { q: "Question?", o: ["A", "B", "C"], a: 1, w: "Explanation" } ]
}
```

In the lesson text you can use:

- `**bold**`, `` `code` ``, `==highlight==`, lists with `- `, code blocks with ```` ```r ````
- `[[qda_code]]` → link into the function atlas, `[[R/coding.R]]` → link into the file explorer
- `{{fn:qda_code|30}}` → the first 30 lines of the real function
- `{{src:R/open.R|PRAGMA busy|6}}` → 6 lines from the line that contains the text

Code excerpts are found by **anchor texts**, not by line numbers. When jellyqda changes, the lessons
usually stay right. If an anchor no longer finds anything, the lesson shows a note at that place.

More question types: `{t: "order", q, items: [...]}` (order) and `{t: "in", q, a: ["answer"]}` (input).
Plain explanations of words in code are in `content/einfach.js` under `JQC.words` (English:
`content/en/inhalte.js`).

## New bugs for the bug hunt

`js/extras/bug-jagd.js` contains the list `BUGS`. An entry needs the file, the original text (exactly
as it is in the code), the planted bug, an explanation and the matching skill. If the original text
can no longer be found after a jellyqda update, the case is skipped.

## Updating the data (new jellyqda version)

```bash
git clone https://github.com/thedivingshellyfish/jellyqda ../jellyqda
python3 tools/build_data.py ../jellyqda data/jq-data.js
```

The script reads the file tree, the source code, all functions with their roxygen titles, the call
graph, the JS↔R bridge, the tests and the SQL schema anew. Use a full clone (not `--depth 1`):
the data count the commits.

This happens **automatically every day** (`.github/workflows/jq-data.yml`): the workflow rebuilds
the data from jellyqda's `main` and commits them if jellyqda has changed, so the app never lags
behind by more than a day. Lesson texts are not touched; `node tools/bug_check.js` warns if a bug
hunt case refers to code that is no longer in jellyqda (the app would skip it).

## Developed with AI assistance

jellyqda drift & play is developed with AI assistance – with **Claude** (Anthropic) and
**Mistral Vibe**. Ideas, content and decisions are mine; I read and test changes before I take them
over. Commits with AI contributions carry a `Co-Authored-By` line or have the AI as author; the first
version and the work with Mistral Vibe are not marked one by one – from now on every AI contribution
is named. Why and how:
[How jellyqda came about](https://github.com/thedivingshellyfish/jellyqda#how-jellyqda-came-about).

## Licence

- jellyqda drift & play is under the **MIT licence** (see [`LICENSE`](LICENSE)).
- The content of `data/jq-data.js` comes from [jellyqda](https://github.com/thedivingshellyfish/jellyqda)
  and is under the MIT licence as well (licence text of jellyqda: `data/JELLYQDA-LICENSE`).
