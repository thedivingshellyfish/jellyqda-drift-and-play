/* jellyqda drift & play – English lessons, package 3: analysis
   (statistics, rendering, tools, units, queries, co-occurrence, graphics,
   cases, surveys & pseudonyms).
   Same ids, same structure and same answer positions as content/jellyqda.js;
   tools/i18n_check.js compares both. Only used on the English page. */
"use strict";

JQC_EN_LESSON("a-stats", {
  lesson: `
[[qda_stats]] answers: **What percentage of my material have I coded already?** The result comes in total, per document and per code.

The difficulty: codings **overlap**. Characters 100–200 with code A and 150–250 with code B are not 202 characters together, but 151. That is why jellyqda calculates with the **union of intervals** [[.union_len]]:

{{fn:.union_len|12}}

This is how it works, without a loop:

- Sort the intervals by start.
- \`cummax(e)\`: the furthest-reaching end so far.
- A new block starts where the start lies **behind** this end (\`+ 1\`: intervals that touch merge).
- Per block: end minus start plus 1. Add everything up.

Example: [100, 200], [150, 250], [300, 310] → blocks [100, 250] and [300, 310] → 151 + 11 = **162** characters.

[[qda_matrix]] is the **code × document matrix**: how often does every code occur in every document? In the app this is the code matrix, whose cells you can click to read the passages ([[inst/app/www/js/09-tables.js]]).

**Counting rule:** without an argument, [[qda_matrix]] counts only a code's **own** codings, like the summary grid and \`qda_codes()$n_codings\`. The app's code matrix counts the subcodes of a code too (Σ); on hover it shows both numbers, "own 2 · with subcodes 7", like the code system. \`qda_matrix(subcodes = TRUE)\` gives the same numbers as the app.`,
  quiz: [
    { q: "Codings [1, 10] and [5, 20]. How many characters are coded?", o: ["30", "20", "25", "15"], a: 1, w: "Union [1, 20] = 20 characters." },
    { q: "Codings [1, 10] and [11, 20]. What does .union_len() do?", o: ["Two blocks, 20 characters", "One block (touching), 20 characters", "19 characters", "21 characters"], a: 1, w: "Because of + 1 they merge. The sum is the same anyway." },
    { q: "Codings [1, 5], [3, 4], [10, 12]. Result?", o: ["8", "10", "12", "7"], a: 0, w: "[1, 5] = 5 characters (the inner interval does not count extra) + [10, 12] = 3 → 8." },
    { q: "What is cummax(c(5, 3, 9, 4))?", o: ["5 3 9 4", "5 5 9 9", "9 9 9 9", "5 8 17 21"], a: 1 },
    { q: "Code A has 2 own codings, its subcode B has 5. What does qda_matrix(subcodes = TRUE) show for A?", o: ["2", "5", "7", "10"], a: 2, w: "With subcodes: 2 + 5 = 7, like the app's code matrix (Σ). Without an argument: 2." }
  ]
});

JQC_EN_LESSON("a-render", {
  lesson: `
[[R/render.R]] turns the frozen text and the codings into HTML. The app, the report and [[qda_view]] all use the same function.

**The invariant** (in the header of the file):

{{src:R/render.R|THE invariant|5}}

The browser measures the mouse selection on the visible text of \`#doc\`. If there were even one character too many or too few in the HTML, all following codings would be saved in the wrong places. That is why everything that is just decoration (segment numbers, overlap numbers) is CSS \`::before\` content or sits outside \`#doc\`.

**The cutting method** in [[.marked_html]]:

- The text is cut at **every** start and end of a coding.
- Every piece is output **exactly once**.
- Depending on how many codings cover the piece:
  - **one** → \`<mark data-cid="…">\` in the code colour,
  - **two or more** → \`<mark class="ovl" data-cids="…">\` light grey with colour stripes and a number,
  - **passage memo** → \`<mark class="memomark">\` (underlined).

Example: A = [5, 15], B = [10, 20]. Cuts at 5, 10, 15, 20 give the pieces [5–9] only A, [10–15] A and B, [16–20] only B.

{{src:R/render.R|Regression: the old version|2}}

The old version wrote every coding with its whole text. Overlapping text then appeared **twice**, and later offsets slipped. Since then the test \`test-render-offsets.R\` creates random, nested and identical codings and checks that the text stays the same.

[[.dup_ids]] finds codings with an identical range (dashed frame). [[.codings_of]] returns the codings of a document with the colour of the code family.

In the **offset lab** you see the cutting method live.`,
  quiz: [
    { q: "Codings A = [1, 10], B = [6, 15]. How many <mark> pieces come out?", o: ["2", "3", "4", "1"], a: 1, w: "[1–5] A, [6–10] A+B (ovl), [11–15] B." },
    { q: "What is the central invariant of render.R?", o: ["The HTML is valid", "The visible text of the HTML is the frozen text, character by character", "Every coding has a colour", "There are no overlaps"], a: 1 },
    { q: "Which bug did the cutting method fix?", o: ["Colours were wrong", "Overlapping text appeared twice and later offsets shifted", "Dark mode was missing", "Long documents were slow"], a: 1 },
    { q: "How does JS know which coding was clicked?", o: ["From the text", "From the attribute data-cid (or data-cids for overlaps)", "From the colour", "From the position"], a: 1 }
  ]
});

JQC_EN_LESSON("a-tools", {
  lesson: `
[[R/analysis.R]] collects tools for **deductive** (categories from theory) and **inductive** (categories from the material) work.

**Deductive**

- [[qda_code_guide]]: the **coding guideline** per code: definition, anchor example, coding rule (after Mayring/Kuckartz). Saved in \`codes.description\`, \`anchor\`, \`coding_rule\`.
- [[qda_autocode]]: codes **every occurrence** of a search term, either just the match or the whole segment (\`scope = "segment"\`).

**Inductive**

- **In vivo codes**: the marked text becomes the code name ([[.invivo_label]] in app_helpers.R).
- [[qda_code_merge]]: merge two codes; all codings move to the target code.
- [[qda_words]]: **word frequencies**, without stop words from [[R/stopwords.R]] (e.g. “und”, “äh”, “you know”).
- [[qda_kwic]]: **keyword in context**: every occurrence of a word with the text to its left and right.

\`\`\`r
qda_kwic("stress", width = 40)
qda_words(code = "Strain", n = 20)
qda_autocode("shift work", code = "Working hours", scope = "segment")
\`\`\`

**Comparison**

- [[qda_case_matrix]]: **case comparison**: codes × values of a variable (e.g. nurses vs. doctors), optionally in percent, by documents or cases.
- [[qda_coding_set_summary]]: paraphrase and generalisation per coding (Mayring).

All tools that change something write snapshots and can be undone. \`qda_autocode\` creates many codings at once, as **one** undo step.`,
  quiz: [
    { q: "Which function shows every occurrence of a word with its context?", o: ["qda_words", "qda_kwic", "qda_autocode", "qda_query"], a: 1 },
    { q: "What belongs to the coding guideline of a code?", o: ["Colour, path, id", "Definition, anchor example, coding rule", "Paraphrase, generalisation", "Start, end"], a: 1 },
    { q: "What is an in vivo code?", o: ["A code from theory", "A code whose name is a quote from the material", "An automatic code", "A deleted code"], a: 1 },
    { q: "qda_autocode creates 40 codings. How many Ctrl+Z do you need to remove them all?", o: ["40", "1", "Not possible", "2"], a: 1 }
  ]
});

JQC_EN_LESSON("a-units", {
  lesson: `
Many analyses ask: **does code X occur in this unit?** Intercoder agreement, code co-occurrence, queries, document portraits. [[R/units.R]] provides one common basis for all of them.

**Unit** = a range of a document: a **segment** or the whole **document**. [[.units_for]] returns them as a table (\`source_id, segment, start, end\`). Saved segments of all documents come in **one** query.

**Category** = a code path (\`"Motivation / intrinsic"\`) or, with \`level = "top"\`, the whole code family (\`"Motivation"\`). [[.code_categories]] and [[.category_of]] calculate that.

[[.mark_units]] builds a **logical matrix** from it: rows = units, columns = categories, \`TRUE\` where a coding of the category overlaps the unit by at least \`min_overlap\` characters.

\`\`\`
              Motivation  Team  Strain
Int1 Seg 1    TRUE        FALSE FALSE
Int1 Seg 2    TRUE        TRUE  FALSE
Int1 Seg 3    FALSE       FALSE TRUE
\`\`\`

Almost everything follows from this matrix:

- **Query**: rows in which all columns of the AND list are TRUE.
- **Co-occurrence**: rows in which two columns are TRUE at the same time.
- **Intercoder**: two such matrices, one per person, compared cell by cell.

A good example of **reuse**: one function, four analyses.`,
  quiz: [
    { q: "What is a unit of analysis in jellyqda?", o: ["A code", "A segment or a whole document", "A word", "A memo"], a: 1 },
    { q: "What does the matrix of .mark_units() contain?", o: ["Numbers of characters", "TRUE/FALSE: the category occurs in the unit", "Code colours", "Texts"], a: 1 },
    { q: "Which analysis does NOT use units.R?", o: ["Intercoder", "Code co-occurrence", "Code query", "Import"], a: 3 },
    { q: "What does level = \"top\" mean?", o: ["Only the top segments", "The whole code family counts as one category", "Only exported codes", "The most frequent codes"], a: 1 }
  ]
});

JQC_EN_LESSON("a-query", {
  lesson: `
[[qda_query]] finds passages via a **combination** of codes:

\`\`\`r
qda_query(all  = c("Motivation", "Team"))          # both (AND)
qda_query(any  = c("Stress", "Strain"))            # at least one (OR)
qda_query(any  = "Motivation", none = "Career")    # but not (NOT)
qda_query(any  = "Motivation", vars = list(role = "nursing"))  # only one group
qda_query(any  = "Motivation", case = "Person A")  # only one case
\`\`\`

This is how the function calculates:

- Filter documents by \`source\`, \`vars\` (variables) and \`case\`.
- Translate every search term into code ids with [[.query_ids]], by default **with subcodes** (\`subcodes = TRUE\`).
- Form units ([[.units_for]]) and build the logical matrix ([[.mark_units]]).
- Select rows:

{{src:R/query.R|hit <- rep(TRUE, nrow(units))|4}}

- \`all\`: row sum = number of terms (all TRUE),
- \`any\`: row sum > 0,
- \`none\`: row sum = 0.

[[qda_query_to_code]] saves the matches as a new code. That way a query becomes a category you can keep working with.

In the app this is the tab “Query” in the analysis window ([[R/app_server_query.R]]).

Try out the logic in the **query lab**.`,
  quiz: [
    { q: "What does qda_query(all = c(\"A\", \"B\")) return?", o: ["Units with A or B", "Units with A and B", "Units without A and B", "All units"], a: 1 },
    { q: "What does qda_query(any = \"A\", none = \"B\") return?", o: ["Units with A in which B does not occur", "Units with A and B", "Units without A", "Error"], a: 0 },
    { q: "The code “Motivation” has the subcode “intrinsic”. Does a coding with “intrinsic” count for qda_query(any = \"Motivation\")?", o: ["Yes, by default (subcodes = TRUE)", "No, never", "Only with unit = \"document\"", "Only in the app"], a: 0 },
    { q: "Which condition does `rowSums(M[, col(any)]) > 0` check?", o: ["All terms present", "At least one term present", "No term present", "Exactly one term"], a: 1 }
  ]
});

JQC_EN_LESSON("a-cooc", {
  lesson: `
**Code co-occurrence**: which codes occur **together**, and how often? [[qda_cooccurrence]] knows two measures:

- **in the same unit** (segment or document): from the logical matrix of units.R. Two columns TRUE at the same time → +1.
- **overlapping codings** ([[.cooc_overlap_pairs]]): pairs of codings in the same document that overlap by at least \`min_overlap\` characters.

The result is a symmetric **code × code matrix**. [[qda_cooccurrence_passages]] returns the actual passages for it, so that you can click a cell in the app and read them.

[[.cooc_build]] prepares everything: documents, units, categories, matrix.

**Document portrait** ([[qda_portrait]]): which codes are **where** in a document, in text order? Per segment the list of codes. It is drawn as a coloured strip (skill “SVG graphics”).`,
  quiz: [
    { q: "How many values does a co-occurrence matrix of 5 codes have that really differ (without the diagonal)?", o: ["25", "10", "20", "5"], a: 1, w: "Symmetric: 5 × 4 / 2 = 10 pairs." },
    { q: "What does qda_cooccurrence_passages() return?", o: ["The matrix", "The passages in which two codes occur together", "A graphic", "The codes without co-occurrence"], a: 1 },
    { q: "What does a document portrait show?", o: ["A photo of the person interviewed", "Which codes are in which segment, in text order", "The word cloud", "The table of contents"], a: 1 }
  ]
});

JQC_EN_LESSON("a-plot", {
  lesson: `
The three graphics of jellyqda are **pure SVG** that R writes as text. No ggplot2, no JS library. The advantage: it works offline, in the app, in the RStudio Viewer, in the report and as a file for your thesis.

**Shared helpers** in [[R/plot_svg.R]]:

- [[.svg_esc]]: escape text for SVG (\`<\` → \`&lt;\`).
- [[.svg_short]], [[.svg_text_w]]: shorten labels, estimate text width.
- [[.viz_step]]: assigns a value to one of 7 steps of a colour scale.
- [[.viz_css]]: the stylesheet of the graphic, for light and dark mode.
- [[.svg_doc]]: puts together the complete \`<svg>\` element.
- [[.svg_out]]: the return value: the SVG that appears in the Viewer and can be saved with \`file =\`.

**The three graphics**

- [[qda_plot_cooccurrence]]: **heatmap**, the lower triangle of the code × code matrix. Darker = more often together.
- [[qda_plot_network]]: **network**: codes as circles, lines for co-occurrences. Layout \`"circle"\` (codes in tree order in a circle, deterministic, good for printing) or \`"force"\` ([[.net_layout]]).
- [[qda_plot_portrait]]: **portraits**: one strip per document; every segment is a block as wide as its share, several codes become stacked bands, uncoded segments grey.

An SVG rectangle looks like this: \`<rect x="10" y="20" width="30" height="30" class="s4"/>\`. The class \`s4\` (step 4) gets its colour from the stylesheet. That way the graphic changes its colours in dark mode without being recalculated.

In the app the toolbar opens the window “Graphics” ([[R/app_server_visuals.R]]). If you click a cell, line or block, you see the passages.`,
  quiz: [
    { q: "Which package does jellyqda use to draw the graphics?", o: ["ggplot2", "plotly", "None: R writes SVG as text", "D3.js"], a: 2 },
    { q: "Why do heatmap cells get a CSS class (s1 … s7) instead of a fixed colour?", o: ["Less text", "The colours come from the stylesheet and adapt to light/dark", "SVG cannot do colours", "By chance"], a: 1 },
    { q: "Why is the layout \"circle\" the default in the network?", o: ["It is the fastest", "Deterministic, code families next to each other, good for printing", "It looks the most colourful", "Force does not work offline"], a: 1 },
    { q: "What does .svg_esc(\"A < B\") do?", o: ["\"A < B\"", "\"A &lt; B\"", "\"A B\"", "Error"], a: 1 }
  ]
});

JQC_EN_LESSON("a-cases", {
  lesson: `
Since 0.10.0 there are **cases**, independent of documents. A case is a person, a group or an organisation.

Why? Because document and person are not always the same:

- **one person, several interviews** (e.g. before and after an intervention),
- **one document, several people** (group interview).

Tables: \`cases\` (name, description, variables in \`meta_json\`) and \`case_members\`. A member is a **whole document** (\`start\`/\`end\` = NULL) or a **passage** (\`start\`/\`end\` set). The CHECK in the schema allows exactly these two forms and nothing else.

The files:

- [[R/cases.R]]: [[qda_cases]], [[qda_case_add]], [[qda_case_assign]], [[qda_case_unassign]], [[qda_case_members]], [[qda_case_update]], [[qda_case_delete]]
- [[R/cases_build.R]]: many cases at once: [[qda_cases_from_speakers]] (one case per speaker in a group interview, with all their turns) and [[qda_cases_from_variable]] (one case per value of a variable)
- [[R/cases_vars.R]]: variables of cases
- [[R/cases_data.R]]: which coding belongs to which case ([[.case_ranges]], [[.in_cases]]) for matrix, query, export and report

\`\`\`r
qda_case_add("Person A")
qda_case_assign("Person A", 1, segment = 5:7)   # segments 5–7 of document 1
qda_cases_from_speakers(3)                       # group interview: B1, B2, B3 …
qda_case_matrix(unit = "case")                   # codes × cases
\`\`\`

[[.cases_build]] writes many new members as **one** undo step. [[.speaker_of]] reads the speaker tag at the start of a segment (“[00:01:12] B2: …” → “B2”).`,
  quiz: [
    { q: "When do you need a case instead of just document variables?", o: ["Never", "When a person has several documents or a document has several people", "Only for export", "For PDF files"], a: 1 },
    { q: "A case_members entry with start = NULL and end = NULL means …", o: ["An error", "The whole document belongs to the case", "An empty case", "Deleted"], a: 1 },
    { q: "What does qda_cases_from_speakers() do?", o: ["Reads speakers from the variables", "Creates one case per speaker tag of a group interview, with their turns", "Deletes speakers", "Splits the document into files"], a: 1 }
  ]
});

JQC_EN_LESSON("a-survey", {
  lesson: `
**Survey import** ([[R/import_survey.R]]): open answers from online surveys (SoSci Survey, LimeSurvey, Qualtrics …) as CSV or Excel.

- [[qda_survey_columns]]: a look into the file. [[.survey_roles]] **guesses the role** of every column: \`id\` (respondent number), \`text\` (open answer) or \`variable\` (e.g. age).
- [[qda_import_survey]]: **one document per respondent**. [[.survey_doc]] builds the text from blocks “question\\nanswer”, separated by blank lines. That way every answer automatically becomes a segment of its own. The other columns become variables.
- [[.survey_clean]] unifies line breaks and removes blank lines **within** an answer, so that an answer does not fall apart into two segments.

**Pseudonymising** ([[R/pseudonymise.R]]): names are replaced **before** freezing. The original text with real names never gets into the project file.

- [[qda_pseudonyms]] reads a key list: CSV, Excel, lines “Anna Meier = Person A” or a named vector.
- [[qda_pseudonyms]] sorts the list so that **longer names come first**: “Anna Meier” is replaced before “Anna”.
- [[.pseudo_apply]] replaces in **two passes**: first every original by a placeholder, then the placeholders by the pseudonyms. That way a replacement is never replaced a second time (e.g. when a pseudonym is itself another name).
- [[qda_pseudonymise_preview]] shows beforehand what would be replaced.

Important: with a pseudonymised import the original files are **not** copied to \`originals/\`, because they contain the real names.`,
  quiz: [
    { q: "How many documents does a survey import with 120 respondents create?", o: ["1", "120", "One per question", "One per column"], a: 1 },
    { q: "Why are names replaced before freezing when pseudonymising?", o: ["Because it is faster", "So that real names never end up in the project file", "Because of the offsets", "It doesn’t matter"], a: 1 },
    { q: "Why should longer names be replaced first?", o: ["Alphabetical order", "Otherwise “Anna” in “Anna Meier” would be replaced first and “Meier” would be left over", "Because of SQL", "Because of Unicode"], a: 1 }
  ]
});
