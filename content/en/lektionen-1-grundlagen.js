/* jellyqda drift & play – English lessons, package 1: start and basics
   (Git, R, regex, SQL, HTML/CSS, JavaScript, Shiny).
   Same ids, same structure and same answer positions as content/grundlagen.js;
   tools/i18n_check.js compares both. Only used on the English page. */
"use strict";

JQC_EN_LESSON("start", {
  lesson: `
jellyqda is an **R package for qualitative content analysis** (QDA): you import interviews, build a code system, mark passages with codes, write memos and analyse. Everything runs **offline** on your computer.

Three ideas carry the whole package. Once you have understood these three, almost every file makes sense:

- **One project = one file.** A \`.jellyqda\` file is an **SQLite database**. Documents, codes, codings, memos and the log are tables in this one file.
- **Frozen text.** During import the text is extracted once and saved in \`sources.frozen_text\`. After that it is ==never changed again==. Codings only save character positions (\`start\`, \`end\`), and so these stay valid forever.
- **Every action is in the audit trail.** Every change writes a row into the table \`events\`, with a snapshot of the rows before and after. Undo/redo and the methods log for your work are made from it.

There are **two doors** to the same file:

- the **R API**: functions such as [[qda_open]], [[qda_import]], [[qda_code]], which return tables (tibbles),
- the **Shiny app** [[qda_app]], which runs in the browser and internally calls exactly the same \`qda_*()\` functions.

This is what a typical workflow in the R console looks like:

\`\`\`r
library(jellyqda)
qda_open("thesis.jellyqda")            # open the project or create it
qda_import("interview_01.txt")         # freeze the text
qda_code_add("Motivation")             # create a code
qda_code(source = 1, code = "Motivation", start = 120, end = 245)
qda_stats()                            # progress
qda_app()                              # the same file in the app
\`\`\`

The package description in the file [[DESCRIPTION]] sums all this up. This learning world is built like a **skill tree**: the basics at the bottom left (Git, R, SQL, web), the core in the middle, app and team features on the right, the final test at the very top.`,
  quiz: [
    { q: "What is a .jellyqda file, technically?", o: ["A ZIP archive with text files", "An SQLite database", "An RDS file with R objects", "A JSON document"], a: 1, w: "Everything is in tables of one single SQLite file. That is why a project is just one file that you can copy or back up." },
    { q: "Why is the text “frozen” during import?", o: ["To make the file smaller", "So that codings as character positions stay right forever", "So that nobody can read the text", "Because SQLite cannot do updates"], a: 1, w: "Codings only save start/end. If the text were extracted again later (e.g. from a PDF with another library), characters could shift, and every coding would point to the wrong place." },
    { q: "Which table is the audit trail?", o: ["codings", "memos", "events", "segments"], a: 2, w: "Every action writes a row into events via log_event()." },
    { q: "How does the Shiny app get to the data?", o: ["With its own SQL commands, separate from the API", "Through the same qda_*() functions as the console", "Through a copy of the file in the browser", "Through a web API on the internet"], a: 1, w: "App and console are two doors to the same file, both go through the qda_*() API." }
  ]
});

JQC_EN_LESSON("g-git", {
  lesson: `
**Git** is a version control system: it remembers every saved state of your project. jellyqda lives on **GitHub**, a service that hosts Git repositories online.

The three places you need to know:

- **Working directory**: your files, as you are editing them right now.
- **Staging area** (index): what should go into the next commit. You put files in with \`git add\`.
- **Repository**: the chain of commits. \`git commit\` turns the staging area into a new, unchangeable state.

\`\`\`bash
git clone https://github.com/thedivingshellyfish/jellyqda
cd jellyqda
git status                 # what is changed, what is staged?
git add R/coding.R         # stage a change
git commit -m "qda_code: check offsets"
git log --oneline          # look at the history
git diff                   # show unsaved changes
\`\`\`

Every commit has an **ID** (hash, e.g. \`43aa54f\`), an author, a date, a message and a pointer to its parent commit. That is how a chain comes about.

**What Git ignores**: the file [[.gitignore]] lists files that are never committed (e.g. \`.Rhistory\`). [[.Rbuildignore]] is something else: it tells **R** which files to leave out when building the package (e.g. \`dev/\`, \`website/\`).

Try it below in the **Git lab**: change a file, stage it, commit it and look at the history.`,
  quiz: [
    { q: "You changed R/coding.R. What does `git status` show now?", o: ["Nothing, Git only notices changes after the commit", "The file as “modified”, not staged yet", "The file as a new commit", "An error"], a: 1, w: "Git sees the change in the working directory right away. Only git add puts it into the staging area." },
    { t: "order", q: "Put the steps for a commit in the right order.", items: ["Edit the file", "git add R/coding.R", "git commit -m \"…\"", "git push"] },
    { q: "What is .Rbuildignore for?", o: ["Git ignores these files", "R leaves these files out when building the package", "RStudio hides them", "testthat skips them"], a: 1, w: ".gitignore is for Git, .Rbuildignore for R CMD build." },
    { t: "in", q: "Which command shows the history compactly, one line per commit? (git …)", a: ["git log --oneline", "log --oneline"], w: "git log --oneline shows the hash and message of every commit." }
  ]
});

JQC_EN_LESSON("g-git2", {
  lesson: `
A **branch** is just a movable pointer to a commit. \`main\` is the main branch. For every new feature you create a branch of its own, so that \`main\` always works.

\`\`\`bash
git switch -c feature/kappa     # create a new branch and switch to it
# … work, commit …
git switch main
git merge feature/kappa         # bring the changes together
\`\`\`

There are two cases when you **merge**:

- **Fast-forward**: \`main\` has not moved. Git simply moves the pointer forward.
- **Merge commit**: both branches have new commits. Git creates a commit with **two parents**.

On GitHub you do this with a **pull request** (PR): you push your branch and ask for it to be merged into \`main\`. You can see exactly that in the jellyqda history, e.g. “Merge pull request #11 from thedivingshellyfish/website/gallery-undo”. The branch names follow a pattern: \`website/…\`, \`release/0.10.0\`.

With every push and PR the **GitHub Action** [[.github/workflows/R-CMD-check.yaml]] runs: it checks the package on Linux, macOS and Windows. A PR is only merged when the check is green.

**Conflicts** happen when both branches changed the same line. Git marks the place with \`<<<<<<<\`, \`=======\` and \`>>>>>>>\`, you decide what stays, and you commit.

In the lab: \`git switch -c feature\`, change a file, commit, back to \`main\`, \`git merge feature\`.`,
  quiz: [
    { q: "What is a branch in Git?", o: ["A copy of all files", "A movable pointer to a commit", "A folder on GitHub", "A tag with a version number"], a: 1, w: "That is why branches are cheap in Git: only a pointer is created." },
    { q: "main has no new commits since the branch was created. What does `git merge feature` do?", o: ["A merge commit with two parents", "A fast-forward: afterwards main points to the last feature commit", "Nothing", "A conflict"], a: 1, w: "Without new commits of its own, main can simply move up." },
    { q: "What starts automatically with every pull request on jellyqda?", o: ["The upload to CRAN", "R CMD check on several operating systems", "Deleting the branch", "The translation into English"], a: 1, w: ".github/workflows/R-CMD-check.yaml takes care of that." },
    { t: "in", q: "How do you create a new branch “feature/memo” and switch to it at the same time? (git …)", a: ["git switch -c feature/memo", "git checkout -b feature/memo"], w: "git switch -c (new) or the older git checkout -b." }
  ]
});

JQC_EN_LESSON("g-r1", {
  lesson: `
In R almost everything is a **vector**. Even a single number is a vector of length 1.

\`\`\`r
x <- c(3, 8, 1)        # c() = combine
x * 2                  # 6 16 2  (calculates element by element)
x[2]                   # 8       (counting starts at 1!)
length(x)              # 3
x[x > 2]               # 3 8     (logical indexing)
v <- c(age = "34", role = "nursing")   # named vector
v["role"]              # "nursing"
\`\`\`

Important types: \`numeric\`, \`integer\` (\`3L\`), \`character\`, \`logical\` (\`TRUE\`/\`FALSE\`), plus \`NA\` (missing value) and \`NULL\` (nothing at all).

- \`NA == NA\` is \`NA\`, not \`TRUE\`. That is why you ask with \`is.na(x)\`.
- \`length(NULL)\` is \`0\`.

A **list** can contain different things: \`list(table = "codes", before = df)\`. jellyqda uses lists e.g. for the change snapshots.

A **data.frame** is a table: a list of vectors of the same length (columns). A **tibble** (package tibble) is a modern data.frame that jellyqda returns everywhere:

\`\`\`r
codes <- qda_codes()
codes$label            # a column as a vector
codes[codes$n_codings > 0, ]   # filter rows
nrow(codes)
\`\`\`

**Counting characters**: \`nchar("Müller")\` is 6. jellyqda counts with \`nchar(x, type = "chars")\` in Unicode characters. That becomes important later, when the browser counts differently.

**Cutting out text**: \`substr("Interview", 1, 5)\` gives \`"Inter"\`. Both limits are inclusive, exactly as with jellyqda codings (\`start\`, \`end\`).`,
  quiz: [
    { q: "What does the code give?", code: "x <- c(10, 20, 30)\nx[2]", o: ["10", "20", "30", "c(10, 30)"], a: 1, w: "R counts from 1." },
    { q: "What does the code give?", code: "x <- c(5, 1, 9)\nx[x > 4]", o: ["TRUE FALSE TRUE", "5 9", "1", "9"], a: 1, w: "x > 4 creates a logical vector that works as a filter." },
    { q: "What does `NA == NA` give?", o: ["TRUE", "FALSE", "NA", "Error"], a: 2, w: "An unknown value compared with an unknown value stays unknown. Check with is.na()." },
    { q: "What does the code give?", code: "substr(\"Motivation\", 1, 4)", o: ["\"Moti\"", "\"Mot\"", "\"otiv\"", "\"Motiv\""], a: 0, w: "Start and end are inclusive: characters 1 to 4." },
    { t: "in", q: "Which function gives the number of rows of a data.frame?", a: ["nrow", "nrow()"], w: "nrow(df); ncol(df) for columns." }
  ]
});

JQC_EN_LESSON("g-r2", {
  lesson: `
A function is built with \`function()\` and assigned to a name. The last result is the return value.

\`\`\`r
square <- function(x, plus = 0) {
  x^2 + plus
}
square(3)             # 9
square(3, plus = 1)   # 10   (named argument with a default value)
\`\`\`

All jellyqda functions are built like this. Look at [[qda_open]]: \`path\` is required, \`auto_snapshot = 25\` has a default value.

{{fn:qda_open|14}}

**Control flow**:

\`\`\`r
if (is_new) "project_create" else "project_open"   # if is an expression!
for (i in seq_len(nrow(df))) { … }                 # loop over rows
stop("error message", call. = FALSE)               # stop with a message
invisible(x)                                       # return without printing
\`\`\`

- \`stop()\` stops. That is how jellyqda checks input, e.g. invalid offsets in [[qda_code]].
- \`invisible()\`: the value is returned, but not printed in the console. Many \`qda_*()\` functions that change something return their result this way.
- **Functions with a dot at the start** (\`.resolve_source\`, \`.snap\`) are **internal** in jellyqda: not exported, only for the package itself. From outside you reach them with \`jellyqda:::.snap\` (three colons).

**The apply family** instead of loops: \`lapply(x, f)\` returns a list, \`vapply(x, f, numeric(1))\` a vector with a guaranteed type. More on this in the skill “R idioms”.`,
  quiz: [
    { q: "What does the function return?", code: "f <- function(x) {\n  y <- x + 1\n  y * 2\n}\nf(3)", o: ["4", "6", "8", "NULL"], a: 2, w: "The last expression (y * 2 = 8) is the return value." },
    { q: "What does the dot at the start of `.resolve_source` mean?", o: ["The function is outdated", "Convention: internal helper function, not exported", "The function is faster", "It is only for tests"], a: 1, w: "In R a leading dot hides objects in ls(). jellyqda uses that as a convention for internal helpers." },
    { q: "What does `invisible(x)` do?", o: ["Deletes x", "Returns x without printing it in the console", "Makes x read-only", "Encrypts x"], a: 1, w: "Handy for functions that mainly do something but still give back a result." },
    { t: "in", q: "How do you call a function `.snap` that is not exported from the package jellyqda? (prefix with colons)", a: ["jellyqda:::.snap", "jellyqda:::.snap()"], w: "Three colons reach into the namespace, internal objects included. The tests often do this." }
  ]
});

JQC_EN_LESSON("g-r3", {
  lesson: `
These patterns come up all the time in the jellyqda code. Once you recognise them, you read the code much faster.

**\`%||%\` – a default for NULL.** Defined in [[R/utils.R]]:

{{src:R/utils.R|\`%||%\` <-|1}}

\`input$x %||% ""\` means: take \`input$x\`, and if it is \`NULL\`, take \`""\`.

**\`vapply\` with a fixed type.** Instead of a loop:

\`\`\`r
vapply(codes$id, function(i) length(.code_descendants(codes, i)), numeric(1))
\`\`\`

\`numeric(1)\` guarantees: every result is exactly one number. Otherwise R stops instead of quietly giving something wrong.

**\`seq_len(n)\` instead of \`1:n\`.** For \`n = 0\`, \`1:0\` gives the vector \`1 0\` (two passes!), \`seq_len(0)\` is empty. That is why the code says \`for (i in seq_len(nrow(ev)))\` everywhere.

**\`match.arg\` for choice arguments.**

\`\`\`r
f <- function(unit = c("segment", "document")) {
  unit <- match.arg(unit)   # nothing given: "segment"; typo -> error
}
\`\`\`

**\`on.exit\` for cleaning up.** In the tests: \`on.exit(qda_close(), add = TRUE)\`, so that the project is closed even after an error.

**\`tryCatch\`** catches errors: in [[log_event]] a failed automatic backup must not break the actual action.

{{src:R/utils.R|tryCatch(qda_backup(quiet = TRUE|1}}

**Environments as state.** \`.jellyqda_env <- new.env()\` is a changeable container. It holds the open database connection, the text cache and the undo stack. An environment is passed on **by reference**, so all functions see the same state.

**\`<<-\`** assigns to a variable in the surrounding function. [[.code_tree]] uses it in the recursive function \`walk\`, which walks through the code tree.

**\`sprintf\`** builds texts: \`sprintf("Coding %d in %s", 3L, "Interview 1")\`.`,
  quiz: [
    { q: "What does the code give?", code: "NULL %||% \"empty\"", o: ["NULL", "\"empty\"", "NA", "Error"], a: 1, w: "%||% gives the right side when the left one is NULL." },
    { q: "What does the code give?", code: "n <- 0\nfor (i in 1:n) print(i)", o: ["Prints nothing", "Prints 1 and 0", "Error", "Prints 0"], a: 1, w: "1:0 is c(1, 0). That is exactly why jellyqda uses seq_len(n)." },
    { q: "What does the code give?", code: "f <- function(unit = c(\"segment\", \"document\")) match.arg(unit)\nf()", o: ["c(\"segment\", \"document\")", "\"segment\"", "\"document\"", "Error"], a: 1, w: "With nothing given, match.arg takes the first option." },
    { q: "Why does jellyqda keep the connection in an environment (.jellyqda_env) instead of a normal variable?", o: ["Environments are faster", "An environment can be changed and is shared by reference, all functions see the same state", "Because R has no global variables", "So that the connection is encrypted"], a: 1, w: "The namespace of a package is locked after loading. An environment inside it can still be changed, though." },
    { q: "What happens with vapply(1:3, function(i) c(i, i), numeric(1))?", o: ["Gives 1 1 2 2 3 3", "Error, because every result has length 2", "Gives a list", "Gives 1 2 3"], a: 1, w: "vapply checks the type and the length. That protects against quiet mistakes." }
  ]
});

JQC_EN_LESSON("g-pkg", {
  lesson: `
jellyqda is an **R package**. A package has a fixed folder structure that R knows:

- [[DESCRIPTION]]: name, version (e.g. \`0.11.0\`), author, licence and the **dependencies**. Under \`Imports\` are packages that must always be installed (DBI, RSQLite, digest, jsonlite … and since 0.11.0 also \`shiny\` and \`readxl\`, so that the app runs right after installing). Under \`Suggests\` are optional ones only needed for development, such as \`testthat\` for the tests or \`knitr\` for the vignette.
- **R/**: all the R code. R allows ==no subfolders== here. That is why the app files have the prefix \`app_\` and the translations the prefix \`i18n_\`.
- [[NAMESPACE]]: which functions are exported. This file is created **automatically** by roxygen2 (first line: “do not edit by hand”).
- **man/**: help pages (\`?qda_open\`), also created by roxygen2.
- **inst/**: copied over 1:1 during installation. \`inst/app/www\` contains the CSS and JS of the app, \`inst/extdata\` sample interviews.
- **tests/testthat/**: automatic tests.
- **vignettes/**, **docs/**, **website/**, **dev/**: guides, wiki, website, developer tools.

**roxygen2 comments** are right above the function and start with \`#'\`:

{{src:R/open.R|#' Open (or create)|22}}

- \`@param\` describes arguments, \`@return\` the return value.
- \`@export\` makes the function visible to users (it ends up in NAMESPACE).
- \`@noRd\` means: create no help page (for internal helpers).
- \`@examples\` are runnable examples. CRAN runs them during its check.

After installation the code reaches files in \`inst/\` with \`system.file()\`, e.g. \`system.file("app", "www", package = "jellyqda")\` in [[.jellyqda_assets]].

**Installing and developing**:

\`\`\`r
devtools::load_all()     # load the package from the folder, without installing
devtools::document()     # roxygen -> NAMESPACE + man/
devtools::test()         # run the tests
devtools::check()        # full R CMD check
\`\`\`

For end users there is [[install_jellyqda.R]], a script that installs all dependencies.`,
  quiz: [
    { q: "Why are the app files called app_server_coding.R etc. instead of app/server/coding.R?", o: ["Just a matter of taste", "R allows no subfolders in the folder R/", "Because Shiny demands it", "So that Git finds them"], a: 1, w: "The prefix replaces the folder structure and keeps files that belong together next to each other when sorted." },
    { q: "How is the file NAMESPACE created?", o: ["Written by hand", "Automatically by roxygen2 from the @export tags", "By Git", "Every time the app starts"], a: 1, w: "devtools::document() reads the #' comments and writes NAMESPACE and man/." },
    { q: "What does `@noRd` mean in a roxygen block?", o: ["The function is not exported and gets no help page", "The function is outdated", "The function uses no database", "The function does not run on Windows"], a: 0, w: "jellyqda marks internal helpers with it." },
    { q: "Where are the CSS and JS files of the app after installation?", o: ["In R/", "In the folder app/www of the installed package (from inst/app/www)", "In the project folder", "On the internet"], a: 1, w: "inst/ is installed 1:1, without the inst/. system.file() finds the path." },
    { q: "Which dependency is listed under Suggests (optional) instead of Imports?", o: ["RSQLite", "DBI", "testthat", "jsonlite"], a: 2, w: "Only those who run the tests need testthat. shiny was optional up to 0.10.0, but since 0.11.0 it is under Imports: the app should run right after install.packages()." }
  ]
});

JQC_EN_LESSON("g-regex", {
  lesson: `
A **regular expression** (regex) describes a text pattern. jellyqda needs regex e.g. to recognise **speaker turns** in transcripts.

The most important building blocks:

- \`^\` start of line, \`$\` end of line
- \`[0-9]\` a digit, \`[ \\t]\` a space or tab
- \`?\` optional, \`*\` any number of times, \`+\` at least once, \`{1,2}\` once or twice
- \`( … )\` group, \`\\[\` a real square bracket
- \`\\p{L}\` a **letter** in any language (ä, ö, ß too), \`\\p{N}\` a digit

In R a regex is written in a string. That is why every backslash is **doubled**: \`"\\\\p{L}"\` in the code is the regex \`\\p{L}\`.

The speaker pattern from [[R/segments.R]]:

{{src:R/segments.R|.SPEAKER_PATTERN <- paste0|3}}

Read from left to right:

- \`^[ \\t]*\`: at the start of the line, possibly some white space,
- \`(\\[?[0-9]{1,2}:[0-9]{2}(:[0-9]{2})?…\\]?[ \\t]*)?\`: optionally a timestamp such as \`[00:01:12]\`,
- \`\\p{L}[\\p{L}\\p{N}_-]{0,24}\`: a **single** word as the speaker tag (\`I\`, \`B1\`, \`Interviewer\`),
- \`:([ \\t]|$)\`: a colon, then a space or the end of the line.

Because the tag may only be **one word**, “He said: …” does not count as a speaker turn. If at least **two** lines of a document have a timestamp, jellyqda only takes lines **with** a timestamp (\`.SPEAKER_TS_PATTERN\`), so that header lines such as “Project: …” do not count as speakers.

The rule in [[.auto_segments]]: a new segment starts at every speaker line and after every blank line; all other lines belong to the current segment.

In R you check patterns e.g. with \`grepl(pattern, text, perl = TRUE)\` or with the \`stringi\` functions. Test the pattern below in the **regex lab**.`,
  quiz: [
    { q: "Which line does the speaker pattern recognise as a new speaker turn?", o: ["He said: that was hard.", "[00:02:15] B: Well, I…", "The weather: nice", "– pause –"], a: 1, w: "Timestamp optional, then one word as the tag, then a colon. “He said” is two words; so is “The weather”." },
    { q: "What does `\\p{L}` mean?", o: ["A small letter a–z", "Any letter, umlauts too", "A line", "A space"], a: 1, w: "The Unicode property “Letter”. That way “Befragte” or “Ärztin” work too." },
    { q: "Why does the R code say \"\\\\p{L}\" with two backslashes?", o: ["A typo", "In the R string \\\\ becomes one backslash, the regex then sees \\p{L}", "Two letters", "For Windows paths"], a: 1, w: "The string parser eats one backslash, the regex engine gets the other one." },
    { t: "in", q: "Which character stands for “start of line” in a regex?", a: ["^"], w: "^ at the start, $ at the end." }
  ]
});

JQC_EN_LESSON("g-sql", {
  lesson: `
**A database is a cupboard full of tables.** A \`.jellyqda\` file is such a cupboard. The program for it is called **SQLite**: a database that lives completely in **one single file**.

**A table looks like an Excel list.** Every **row** is an entry. Every **column** is a property. The table \`codes\` (your themes), for example, looks like this:

\`\`\`text
id | label        | parent_id
 1 | Motivation   | (empty)
 2 | intrinsic    | 1
 4 | Team         | (empty)
\`\`\`

**Every row has a number: the \`id\`.** It is like a house number. With it you can find exactly one row. \`parent_id = 1\` means: “My parent code is the one with house number 1”, that is, Motivation.

**Tables point to each other.** The table \`codings\` (your markings) does **not** save the name of the document, only its house number:

\`\`\`text
id | source_id | code_id | start | end
 1 |     1     |    2    |  57   | 101
 2 |     1     |    4    | 103   | 163
\`\`\`

\`source_id = 1\` means: “This marking belongs to the document with house number 1.” You find the **name** of this document in another table, \`sources\`. Why so complicated? Because the name is then stored in only **one** place. If you rename the document, it is right everywhere.

**SQL is the language for asking tables questions.** A question almost always starts like this:

\`\`\`sql
SELECT label FROM codes WHERE parent_id IS NULL;
\`\`\`

Read it like a sentence: “**Show me** the column label **from the table** codes, **but only the rows where** parent_id is empty.” Result: Motivation, Team. Tap a word in the code to get it explained.

**Now the most important trick: JOIN.** You want to see “marking 1 belongs to **Interview_01.txt**” instead of “belongs to 1”. For that you put two tables side by side:

\`\`\`sql
SELECT c.id, c.source_id, s.name
FROM codings c
JOIN sources s ON s.id = c.source_id;
\`\`\`

Line by line:

- \`FROM codings c\`: take the table codings. From now on it is called **c** for short (a nickname, “alias”).
- \`JOIN sources s\`: hang the table sources next to it. Nickname **s**.
- \`ON s.id = c.source_id\`: **which** row from sources fits which marking? The one whose house number (\`s.id\`) equals the document number of the marking (\`c.source_id\`).
- \`SELECT c.id, c.source_id, s.name\`: show me the id of the marking, its document number and the name from sources.

Without \`ON\` the database would not know which rows belong together. It would combine **every** marking with **every** document. That is almost never what you want.

**Changing rows** works with four commands: \`SELECT\` (read), \`INSERT\` (new row), \`UPDATE\` (change), \`DELETE\` (delete).

**Rules that the database enforces itself:**

- \`NOT NULL\`: this field must not be empty.
- \`CHECK (start >= 1 AND end >= start)\`: a marking cannot start before character 1 or run backwards.
- \`REFERENCES … ON DELETE CASCADE\`: if a code is deleted, its markings disappear automatically too. But that only works when \`PRAGMA foreign_keys = ON\` is switched on. That is exactly what [[qda_open]] does right after opening.

**This is how R talks to the database** (package DBI):

\`\`\`r
DBI::dbGetQuery(con, "SELECT * FROM codes WHERE id = ?", params = list(3))
\`\`\`

The \`?\` is a placeholder. The real value (3) comes separately in \`params\`. That way a code name such as “O'Brien” with an apostrophe cannot break the SQL sentence.

Below in the **SQL lab** you first play the JOIN game (connecting rows by hand) and then go through a real query **step by step**.`,
  quiz: [
    { q: "What does `ON DELETE CASCADE` do for codings.code_id?", o: ["Deleting a code is forbidden", "If you delete a code, its codings are deleted too", "Codings are moved to the bin", "Nothing"], a: 1, w: "The database cleans up dependent rows itself, provided PRAGMA foreign_keys = ON is set." },
    { q: "Why does qda_open() say `PRAGMA foreign_keys = ON`?", o: ["It is off by default in SQLite and must be switched on per connection", "It makes queries faster", "It encrypts the file", "It is needed for backups"], a: 0, w: "Without it CASCADE and REFERENCES would be ignored." },
    { q: "What does this query return?", code: "SELECT COUNT(*) FROM codings WHERE source_id = 2;", o: ["All codings of document 2", "The number of codings in document 2", "The length of document 2", "The code with id 2"], a: 1, w: "COUNT(*) counts the rows that WHERE leaves over." },
    { q: "Why does jellyqda use `params = list(...)` with `?` instead of sprintf in SQL?", o: ["Because sprintf is slow in R", "Values are passed safely, no risk of SQL injection, no problems with quotes in the text", "Because SQLite does not know sprintf", "For multilingualism"], a: 1, w: "A code name like O'Brien would otherwise break the SQL text." },
    { t: "in", q: "With which SQL keyword do you connect two tables via a key?", a: ["JOIN", "join", "INNER JOIN"], w: "e.g. FROM codings c JOIN codes k ON k.id = c.code_id" }
  ]
});

JQC_EN_LESSON("g-web", {
  lesson: `
**HTML** describes the structure of a page with **elements**: \`<div>\`, \`<p>\`, \`<button>\`, \`<mark>\`. Elements have **attributes**: \`<mark class="ovl" data-cid="12">\`. Attributes with \`data-\` are freely invented data fields. jellyqda stores e.g. the id of a coding in them, so that JavaScript knows which one is meant when you click.

**CSS** styles these elements. A rule consists of a **selector** and **declarations**:

\`\`\`css
#doc mark { padding: 0 1px; border-radius: 3px; }   /* every <mark> in #doc */
.ovl { background: #eee; }                           /* class ovl */
mark[data-cid] { cursor: pointer; }                  /* with attribute */
\`\`\`

- \`#id\` selects by id, \`.class\` by class, \`a b\` is “b anywhere inside a”.
- **Cascade**: with the same specificity, later rules win. jellyqda loads the CSS files in **name order** (01 … 12). That is why \`07-dark-mode.css\` can override the colours from 01–06.
- **Pseudo-elements** \`::before\` and \`::after\` create visible content that does **not** belong to the text of the document.

The last one is crucial for jellyqda. The segment numbers (“Seg 3”) in the document come from CSS:

{{src:inst/app/www/css/02-document.css|::before|6}}

Why? The browser calculates character positions from the **visible text** of \`#doc\`. If “Seg 3” were real text there, all offsets after it would be shifted. \`::before\` content does not count.

**Variables** (custom properties) such as \`--jq-page\` and \`var(--jq-page)\` make themes possible. jellyqda switches **dark mode** via the attribute \`data-bs-theme="dark"\` on the \`<html>\` element (the colour mode of Bootstrap 5.3). The rules for it are in [[inst/app/www/css/07-dark-mode.css]], the switch in [[inst/app/www/js/08-display.js]].

In the **CSS lab** you edit the look of a small jellyqda document live.`,
  quiz: [
    { q: "Which selector matches all <mark> elements with the attribute data-cid inside #doc?", o: [".doc mark.cid", "#doc mark[data-cid]", "mark#doc[cid]", "#doc > .data-cid"], a: 1, w: "#doc = id, space = descendant, [data-cid] = attribute present." },
    { q: "Why are segment numbers CSS ::before instead of text in the HTML?", o: ["Because it looks nicer", "::before content does not count as text, the character positions stay exact", "Because HTML cannot do numbers", "For dark mode"], a: 1, w: "That is the central invariant of render.R: visible text = frozen text, character by character." },
    { q: "Two rules with the same specificity set different colours. Which one wins?", o: ["The first", "The later one", "The shorter one", "Neither"], a: 1, w: "That is why the load order of the CSS files (01, 02, …) matters." },
    { t: "in", q: "With which prefix do freely definable HTML data attributes start?", a: ["data-", "data"], w: "e.g. data-cid, data-codeid, data-mid" }
  ]
});

JQC_EN_LESSON("g-js", {
  lesson: `
**JavaScript** (JS) runs in the browser. In jellyqda JS does everything that has to react right away: measuring the text selection, passing on clicks, keyboard shortcuts, drag & drop.

Basic building blocks:

\`\`\`js
var n = 3;                         // variable (jellyqda mostly uses var)
var s = "Interview";
s.length                           // 9
function double(x) { return x * 2; }
var codes = ["A", "B"];            // array
var c = {start: 5, end: 12};       // object
c.start                            // 5
if (n > 2) { … } else { … }
\`\`\`

**Events**: JS reacts to clicks, releasing the mouse, keys. jellyqda uses jQuery (\`$\`), which comes with Shiny:

\`\`\`js
$(document).on('click', '[data-codeid]', function(e) {
  var id = parseInt(this.getAttribute('data-codeid'), 10);
  Shiny.setInputValue('sel_code', id);
});
\`\`\`

This pattern is called **delegated event handling**: the handler sits on the whole document and checks whether the target fits. That also works for elements that the server redraws later.

**A trap with texts**: \`"😀".length\` is **2** in JS, in R \`nchar("😀")\` is **1**. JS counts UTF-16 units, R counts Unicode characters. An emoji before a marking would shift every coding by one place. That is why jellyqda counts in the browser with a function of its own:

{{fn:jqCpLen|5}}

The regex \`/[\\uD800-\\uDBFF][\\uDC00-\\uDFFF]/g\` finds **surrogate pairs** (characters outside the basic plane, e.g. emoji) and subtracts them once.

**Translation in the browser**: [[jqT]] looks a German text up in the catalogue \`window.jqI18n\`. Without a catalogue the German text stays.

Test it in the **JS lab**: \`"😀abc".length\` against \`jqCpLen("😀abc")\`.`,
  quiz: [
    { q: "What does `\"😀ab\".length` give in JavaScript?", o: ["3", "4", "2", "1"], a: 1, w: "The emoji consists of two UTF-16 units (a surrogate pair), plus a and b." },
    { q: "What does jqCpLen(\"😀ab\") return?", o: ["2", "3", "4", "1"], a: 1, w: "Length 4 minus one surrogate pair = 3, exactly like nchar() in R." },
    { q: "Why does jellyqda attach click handlers to the whole document with $(document).on('click', selector, …)?", o: ["So that clicks are faster", "So that they also work for elements that the server renders again later", "Because Shiny demands it", "Because of dark mode"], a: 1, w: "Shiny keeps replacing lists and the document with new HTML. Handlers attached directly would get lost on the way." },
    { q: "What does jqT('Speichern') do without an English catalogue?", o: ["Returns 'Save'", "Returns 'Speichern'", "Returns undefined", "Throws an error"], a: 1, w: "German is the source language. Without a catalogue the text stays as it is." }
  ]
});

JQC_EN_LESSON("g-shiny", {
  lesson: `
**Shiny** builds web apps in R. A Shiny app has two parts:

- **UI**: creates the HTML of the page (in jellyqda [[.jellyqda_ui]] in [[R/app_ui.R]]).
- **Server**: a function \`function(input, output, session)\` that reacts to input (in jellyqda [[.jellyqda_server]]).

The browser and the R server are connected by a **WebSocket connection**. Everything runs locally on \`127.0.0.1\`.

**Inputs**: every input in the browser has an id. In the server you read it as \`input$id\`. jellyqda sets many inputs straight from JavaScript:

\`\`\`js
Shiny.setInputValue('selection', {start: 120, end: 245, text: "…"}, {priority: 'event'});
\`\`\`

\`{priority: 'event'}\` makes sure that the server reacts even when the same value comes twice.

**Reactivity**: instead of “if X, then call Y” you describe dependencies. Shiny recalculates when something changes.

\`\`\`r
rv <- shiny::reactiveValues(src = NULL, tick = 0)   # reactive state
shiny::observeEvent(input$assign_code, {             # reacts to an event
  qda_code(rv$src, input$assign_code, start = …, end = …)
  rv$tick <- rv$tick + 1                              # triggers a redraw
})
output$doc <- shiny::renderUI({                      # is recalculated
  rv$tick                                            # when rv$tick changes
  htmltools::HTML(.render_doc_html(rv$src))
})
\`\`\`

- \`reactiveValues\`: state that triggers dependencies.
- \`observeEvent(x, {...})\`: runs code when \`x\` changes. Side effects such as saving belong here.
- \`renderUI\` / \`renderText\`: recalculate outputs as soon as a reactive value they read changes.
- \`isolate(x)\`: reads \`x\` without creating a dependency.

**From the server to the browser** you go with \`session$sendCustomMessage("jellyqdaScroll", list(cid = 12))\`; JS receives it with \`Shiny.addCustomMessageHandler('jellyqdaScroll', function(msg) {...})\`.

You learn the jellyqda pattern with \`rv$tick\` and \`bump()\` in the skill “Server: rv, bump & observeEvent”.`,
  quiz: [
    { q: "How does the server read the value that JS set with Shiny.setInputValue('selection', …)?", o: ["session$selection", "input$selection", "output$selection", "rv$selection"], a: 1, w: "Every input can be read in the server as input$<id>." },
    { q: "What is observeEvent for?", o: ["To create HTML", "To run code with side effects on an event, e.g. saving", "To load CSS", "To end the app"], a: 1, w: "render* functions calculate outputs, observeEvent runs actions." },
    { q: "What does `{priority: 'event'}` do with setInputValue?", o: ["The value is encrypted", "The server reacts even when the same value is sent again", "The value is processed first", "The value is saved"], a: 1, w: "Normally Shiny ignores unchanged values. But a click on the same code should work every time." },
    { q: "How does the R server send a message to JavaScript?", o: ["input$send()", "session$sendCustomMessage(type, msg)", "Shiny.setInputValue", "print()"], a: 1, w: "JS receives it with Shiny.addCustomMessageHandler(type, fn)." },
    { t: "order", q: "Put the way of a click on a code in order.", items: ["JS: Shiny.setInputValue('assign_code', id)", "R: observeEvent(input$assign_code, …)", "R: qda_code() writes into SQLite", "R: bump() increases rv$tick", "R: renderUI redraws the document"] }
  ]
});
