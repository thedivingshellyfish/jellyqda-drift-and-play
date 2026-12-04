/* ==========================================================================
   jellyqda drift & play  ·  js/labs/sql.js
   --------------------------------------------------------------------------
   SQL-Labor: echte SQLite-Datenbank im Browser (sql.js) mit dem Schema aus
   R/schema.R. Mit JOIN-Spiel, Schritt-für-Schritt-Rundgängen und freiem Labor.

   Stellt bereit: JQLABS.sql, loadSqlJs, DEMO, WALKS, SQL_PRESETS
   Braucht:       core/* (zur Laufzeit über window.JQLW)
   ========================================================================== */
"use strict";

var SQLJS_VERSION = "1.8.0";
var SQLJS_URL = new URL("../../vendor/sql.js-" + SQLJS_VERSION + "/sql-asm.js", document.currentScript.src).href;
var sqlPromise = null;
function loadSqlJs() {
  if (sqlPromise) return sqlPromise;
  // sql.js liegt im Repository (vendor/, erzeugt von tools/vendor_libs.sh):
  // keine Anfrage an ein CDN, läuft offline und auch von file://
  var urls = [SQLJS_URL];
  sqlPromise = new Promise(function (resolve, reject) {
    var i = 0;
    (function next() {
      if (window.initSqlJs) return window.initSqlJs().then(resolve, reject);
      if (i >= urls.length) return reject(new Error(T("sql.js konnte nicht geladen werden (Ordner vendor/ fehlt?)")));
      var s = document.createElement("script"); s.src = urls[i++];
      s.onload = function () { window.initSqlJs ? window.initSqlJs().then(resolve, reject) : next(); };
      s.onerror = next; document.head.appendChild(s);
    })();
  });
  sqlPromise.catch(function () { sqlPromise = null; });
  return sqlPromise;
}
var DEMO = {
  sources: [
    ["Interview_01.txt", T("I: Wie kam es zu deiner Entscheidung für die Pflege?\nB: Ich wollte schon immer mit Menschen arbeiten. Das Team auf meiner ersten Station hat mich sehr unterstützt.\n\nI: Was belastet dich?\nB: Die Schichtdienste. Manchmal ist es einfach zu viel."), { rolle: T("Pflege"), alter: "34" }],
    ["Interview_02.txt", T("I: Was motiviert dich?\nB: Ehrlich gesagt das Geld und die sichere Stelle. Aber auch die Kolleginnen.\n\nI: Und der Stress?\nB: Der Stress ist hoch, vor allem nachts."), { rolle: T("Pflege"), alter: "51" }]
  ],
  codes: [[1, "Motivation", null, "#E69F00"], [2, T("intrinsisch"), 1, "#E69F00"], [3, T("extrinsisch"), 1, "#E69F00"], [4, "Team", null, "#56B4E9"], [5, T("Belastung"), null, "#009E73"]],
  codings: [[1, 2, T("Ich wollte schon immer mit Menschen arbeiten.")], [1, 4, T("Das Team auf meiner ersten Station hat mich sehr unterstützt.")], [1, 5, T("Die Schichtdienste. Manchmal ist es einfach zu viel.")], [2, 3, T("das Geld und die sichere Stelle")], [2, 4, T("Aber auch die Kolleginnen.")], [2, 5, T("Der Stress ist hoch, vor allem nachts.")]]
};
function demoSql() {
  var q = function (s) { return "'" + String(s).replace(/'/g, "''") + "'"; }, out = [], t = "2026-11-28 10:00:00";
  DEMO.sources.forEach(function (s, i) { out.push("INSERT INTO sources (name, format, frozen_text, meta_json) VALUES (" + q(s[0]) + ", 'txt', " + q(s[1]) + ", " + q(JSON.stringify({ file: s[0], variables: s[2] })) + ");"); });
  DEMO.codes.forEach(function (c) { out.push("INSERT INTO codes (id, label, parent_id, color) VALUES (" + c[0] + ", " + q(c[1]) + ", " + (c[2] == null ? "NULL" : c[2]) + ", " + q(c[3]) + ");"); });
  out.push("INSERT INTO events (action, details, created_at) VALUES ('project_create', '{\"file\":\"demo.jellyqda\"}', " + q(t) + ");");
  DEMO.codings.forEach(function (c) {
    var txt = DEMO.sources[c[0] - 1][1], st = txt.indexOf(c[2]) + 1, en = st + c[2].length - 1;
    out.push("INSERT INTO codings (source_id, code_id, start, end) VALUES (" + c[0] + ", " + c[1] + ", " + st + ", " + en + ");");
    out.push("INSERT INTO events (action, details, created_at) VALUES ('coding_add', " + q(JSON.stringify({ source_id: c[0], code_id: c[1], start: st, end: en, desc: T("Coding hinzugefügt") })) + ", " + q(t) + ");");
  });
  out.push(T("INSERT INTO memos (text_, created_at, kind) VALUES ('Idee: Motivation nach Alter vergleichen', ") + q(t) + ", 'project');");
  out.push(T("INSERT INTO memos (text_, created_at, kind, code_id) VALUES ('Definition: alles, was als Last erlebt wird', ") + q(t) + ", 'code', 5);");
  out.push(T("INSERT INTO summaries (code_id, source_id, text_, updated_at) VALUES (5, 1, 'Schichtdienst als Hauptlast', ") + q(t) + ");");
  return out.join("\n");
}
var SQL_PRESETS = [
  [T("Tabellen"), "SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name;"],
  [T("Codings mit Text"), "SELECT c.id, s.name AS dokument, k.label AS code, c.start, c.end,\n       substr(s.frozen_text, c.start, c.end - c.start + 1) AS text\nFROM codings c\nJOIN sources s ON s.id = c.source_id\nJOIN codes k ON k.id = c.code_id\nORDER BY s.id, c.start;"],
  [T("Codebaum (rekursiv)"), "WITH RECURSIVE tree(id, path, depth) AS (\n  SELECT id, label, 1 FROM codes WHERE parent_id IS NULL\n  UNION ALL\n  SELECT c.id, tree.path || ' / ' || c.label, tree.depth + 1\n  FROM codes c JOIN tree ON c.parent_id = tree.id\n)\nSELECT * FROM tree ORDER BY path;"],
  [T("Codings pro Code"), "SELECT k.label, COUNT(c.id) AS n\nFROM codes k LEFT JOIN codings c ON c.code_id = k.id\nGROUP BY k.id\nORDER BY n DESC;"],
  [T("CASCADE testen"), "PRAGMA foreign_keys = ON;\nDELETE FROM codes WHERE id = 1;   -- Motivation samt Subcodes\nSELECT (SELECT COUNT(*) FROM codes) AS codes,\n       (SELECT COUNT(*) FROM codings) AS codings;"],
  [T("Doppelter Hauptcode"), "-- scheitert am Index idx_codes_label_parent\nINSERT INTO codes (label) VALUES ('Team');"],
  [T("Ungültige Offsets"), "-- scheitert am CHECK (start >= 1 AND end >= start)\nINSERT INTO codings (source_id, code_id, start, end) VALUES (1, 4, 50, 40);"],
  [T("Variablen (JSON)"), "SELECT name,\n       json_extract(meta_json, '$.variables.rolle') AS rolle,\n       json_extract(meta_json, '$.variables.alter') AS alter_jahre\nFROM sources;"],
  [T("Audit-Trail"), "SELECT id, action, created_at, details FROM events ORDER BY id;"],
  [T("Schema von codings"), "PRAGMA table_info(codings);"]
];
var WALKS = [
  { name: T("Markierungen mit Dokumentnamen (JOIN)"), steps: [
    ["SELECT * FROM codings;", T("Wir fangen klein an: **alle Zeilen der Tabelle codings**. Jede Zeile ist eine Markierung. Schau auf die Spalte `source_id`: Da steht nur eine Nummer, kein Dokumentname. Und `code_id` ist auch nur eine Nummer.")],
    ["SELECT * FROM sources;", T("Die Namen stehen in einer **anderen Tabelle**: sources. Jede Zeile ist ein Dokument mit Hausnummer `id`. Merke dir: Interview_01.txt hat die id 1.")],
    ["SELECT c.id, c.source_id\nFROM codings c;", T("Wir geben codings einen **Spitznamen**: `c`. Jetzt schreiben wir `c.id` statt `codings.id`. Das spart Tipparbeit und wird gleich wichtig, weil zwei Tabellen eine Spalte `id` haben.")],
    ["SELECT c.id, c.source_id, s.id, s.name\nFROM codings c\nJOIN sources s ON s.id = c.source_id;", T("Jetzt kommt der **JOIN**: Neben jede Markierung wird die Zeile aus sources gelegt, **deren id gleich der source_id** ist. Prüf es selbst: In jeder Zeile sind die zweite und dritte Spalte gleich. Das bewirkt `ON s.id = c.source_id`.")],
    ["SELECT c.id, s.name AS dokument, k.label AS code\nFROM codings c\nJOIN sources s ON s.id = c.source_id\nJOIN codes k ON k.id = c.code_id;", T("Dasselbe noch einmal für die Codes: `JOIN codes k ON k.id = c.code_id` holt zu jeder Markierung den Namen ihres Codes. `AS dokument` und `AS code` geben den Spalten lesbare Namen.")],
    ["SELECT c.id, s.name AS dokument, k.label AS code, c.start, c.end,\n       substr(s.frozen_text, c.start, c.end - c.start + 1) AS text\nFROM codings c\nJOIN sources s ON s.id = c.source_id\nJOIN codes k ON k.id = c.code_id;", T("Jetzt holen wir den **markierten Text**: `substr` schneidet aus dem eingefrorenen Text (`s.frozen_text`) ab Zeichen `c.start` genau `c.end - c.start + 1` Zeichen aus. Plus 1, weil Start und Ende beide dazugehören.")],
    ["SELECT c.id, s.name AS dokument, k.label AS code, c.start, c.end,\n       substr(s.frozen_text, c.start, c.end - c.start + 1) AS text\nFROM codings c\nJOIN sources s ON s.id = c.source_id\nJOIN codes k ON k.id = c.code_id\nORDER BY s.id, c.start;", T("Zum Schluss **sortieren**: erst nach Dokument, dann nach Position im Text. Fertig! Genau so eine Abfrage steht in `.codings_of()` in R/render.R.")]
  ] },
  { name: T("Zählen: Markierungen pro Code (GROUP BY)"), steps: [
    ["SELECT code_id FROM codings;", T("Jede Markierung hat eine `code_id`. Manche Nummern kommen mehrfach vor.")],
    ["SELECT code_id, COUNT(*) AS anzahl\nFROM codings\nGROUP BY code_id;", T("`GROUP BY code_id` legt alle Zeilen mit derselben code_id auf einen Stapel. `COUNT(*)` zählt, wie hoch jeder Stapel ist.")],
    ["SELECT k.label, COUNT(c.id) AS anzahl\nFROM codes k\nLEFT JOIN codings c ON c.code_id = k.id\nGROUP BY k.id\nORDER BY anzahl DESC;", T("Jetzt mit Namen. Wir starten bei **codes** und nehmen `LEFT JOIN`: So bleiben auch Codes **ohne** Markierung in der Liste (Motivation hat 0, weil nur seine Subcodes benutzt wurden).")]
  ] },
  { name: T("Löschen mit CASCADE"), steps: [
    ["SELECT id, label, parent_id FROM codes;", T("Motivation (id 1) hat zwei Kinder: intrinsisch und extrinsisch (parent_id = 1).")],
    ["SELECT COUNT(*) AS markierungen FROM codings;", T("Im Moment gibt es 6 Markierungen.")],
    ["PRAGMA foreign_keys = ON;\nDELETE FROM codes WHERE id = 1;\nSELECT id, label FROM codes;", T("Wir löschen **nur** Motivation. Wegen `ON DELETE CASCADE` an `codes.parent_id` verschwinden die Kinder automatisch mit.")],
    ["SELECT COUNT(*) AS markierungen FROM codings;", T("Und weil auch `codings.code_id` CASCADE hat, sind die Markierungen der Kinder weg: nur noch 4. (Mit „Datenbank zurücksetzen“ ist alles wieder da.)")]
  ] }
];
LABS.sql = function (host) {
  host.innerHTML = '<div class="stack"><section class="lab" id="joingame"></section>' +
    T('<section class="lab"><h3>Schritt für Schritt: eine Abfrage wächst</h3><p class="hint">Wir bauen eine Abfrage Zeile für Zeile auf. Nach jedem Schritt siehst du das echte Ergebnis. <b>Tippe auf jedes Wort im Code</b>, um es erklärt zu bekommen.</p><div class="chips" id="ww">') + WALKS.map(function (w, i) { return '<button type="button" class="chip' + (i ? "" : " on") + '" data-w="' + i + '">' + esc(w.name) + "</button>"; }).join("") + T('</div><div id="wbox" style="margin-top:12px"><p class="small muted">Lade SQLite …</p></div></section>') +
    T('<div class="lab"><h3>Freies SQL-Labor</h3><p class="hint">Eine echte SQLite-Datenbank (sql.js) mit dem Schema aus <code>R/schema.R</code> und zwei Beispiel-Interviews. Probiere die Vorlagen und schreib eigene Abfragen. Strg+Enter führt aus.</p>') +
    '<div class="chips" id="sp">' + SQL_PRESETS.map(function (p, i) { return '<button type="button" class="chip" data-i="' + i + '">' + esc(p[0]) + "</button>"; }).join("") + '</div>' +
    T('<textarea id="sq" rows="7" spellcheck="false" style="margin-top:10px" aria-label="SQL-Abfrage">') + esc(SQL_PRESETS[1][1]) + '</textarea>' +
    T('<div class="row" style="margin-top:8px"><button class="btn primary" type="button" id="sr">Ausführen</button><button class="btn" type="button" id="sx">Datenbank zurücksetzen</button><span class="small muted" id="ss">Lade SQLite …</span></div>') +
    T('<div id="so" style="margin-top:12px"></div><details style="margin-top:12px"><summary class="small">Schema anzeigen (aus R/schema.R gelesen)</summary><div id="sch"></div></details></div></div>');
  if (window.JQGAMES) JQGAMES.joinGame(host.querySelector("#joingame"));
  var wi = 0, ws = 0, wbox = host.querySelector("#wbox");
  function walk() {
    if (!db) return;
    var W = WALKS[wi], st = W.steps[ws], prev = ws ? W.steps[ws - 1][0] : "", res, err = null;
    try { res = db.exec(st[0].replace(/\\n/g, "\n")); } catch (e) { err = e.message; }
    var sql = st[0].replace(/\\n/g, "\n");
    wbox.innerHTML = T('<div class="row" style="justify-content:space-between"><div class="eyebrow">Schritt ') + (ws + 1) + T(" von ") + W.steps.length + '</div><div class="meter" style="flex:1;max-width:240px"><i style="width:' + ((ws + 1) / W.steps.length * 100) + '%;background:var(--accent)"></i></div></div>' +
      '<p style="margin:8px 0">' + L().api.inline(st[1]) + "</p>" + L().codeBlock({ code: sql, lang: "sql", nums: false }) +
      (prev ? T('<details class="small"><summary>Was ist neu im Vergleich zum letzten Schritt?</summary><div class="out" style="margin-top:6px">') + newLines(prev.replace(/\\n/g, "\n"), sql) + "</div></details>" : "") +
      T('<div class="eyebrow" style="margin-top:10px">Ergebnis</div>') + (err ? '<div class="out"><span class="err">' + esc(err) + "</span></div>" : res && res.length ? table(res[res.length - 1]) : T('<p class="small muted">Ausgeführt.</p>')) +
      '<div class="row"><button class="btn" type="button" id="wb"' + (ws ? "" : " disabled") + T('>Zurück</button><button class="btn primary" type="button" id="wn">') + (ws + 1 < W.steps.length ? T("Weiter") : T("Fertig – ins freie Labor")) + "</button></div>";
    wbox.querySelector("#wb").onclick = function () { ws--; walk(); };
    wbox.querySelector("#wn").onclick = function () { if (ws + 1 < W.steps.length) { ws++; walk(); } else { L().markLab("sql"); ta.value = sql; run(); host.querySelector("#sq").scrollIntoView({ behavior: "smooth", block: "center" }); } };
  }
  function newLines(a, b) { var A = a.split("\n").map(function (x) { return x.trim(); }); return b.split("\n").map(function (l) { var n = A.indexOf(l.trim()) < 0; return (n ? "<b style='color:var(--good)'>+ " : "  ") + esc(l) + (n ? "</b>" : ""); }).join("\n"); }
  host.querySelectorAll("#ww .chip").forEach(function (b) { b.onclick = function () { wi = +b.dataset.w; ws = 0; host.querySelectorAll("#ww .chip").forEach(function (x) { x.classList.toggle("on", x === b); }); if (host._SQL) init(host._SQL); walk(); }; });
  var D = window.JQ, db = null, runs = 0, out = host.querySelector("#so"), status = host.querySelector("#ss"), ta = host.querySelector("#sq");
  host.querySelector("#sch").innerHTML = L().codeBlock({ code: D.sql.join("\n\n"), lang: "sql", nums: false });
  function init(SQL) { db = new SQL.Database(); db.run("PRAGMA foreign_keys = ON;"); db.exec(D.sql.join("\n")); db.exec(demoSql()); status.textContent = T("Bereit: ") + DEMO.sources.length + T(" Dokumente, ") + DEMO.codes.length + T(" Codes, ") + DEMO.codings.length + T(" Codings."); }
  loadSqlJs().then(function (SQL) { init(SQL); host._SQL = SQL; run(true); walk(); }, function (e) { status.textContent = ""; out.innerHTML = T('<div class="panel small">Das SQL-Labor konnte die Bibliothek sql.js nicht laden (') + esc(e.message) + T('). Das Schema unten kannst du trotzdem lesen.</div>'); });
  function table(r) {
    return '<div class="scroll-x" style="margin-bottom:10px"><table class="t"><thead><tr>' + r.columns.map(function (c) { return "<th>" + esc(c) + "</th>"; }).join("") + "</tr></thead><tbody>" +
      r.values.slice(0, 200).map(function (row) { return "<tr>" + row.map(function (v) { return "<td class='small' style='white-space:pre-wrap;max-width:420px'>" + (v === null ? "<span class='muted'>NULL</span>" : esc(v)) + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody></table></div>";
  }
  function run(auto) {
    if (!db) return;
    try {
      var res = db.exec(ta.value), ch = db.getRowsModified();
      out.innerHTML = res.length ? res.map(table).join("") : T('<p class="check ok">Ausgeführt. ') + ch + T(" Zeile(n) geändert.</p>");
      if (!auto && ++runs >= 3) L().markLab("sql");
    } catch (e) { out.innerHTML = T('<div class="out"><span class="err">Fehler: ') + esc(e.message) + "</span></div>" + (/UNIQUE/.test(e.message) ? T('<p class="small">Genau das soll passieren: Der Index <code>idx_codes_label_parent</code> verbietet doppelte Codes unter demselben Eltern-Code.</p>') : /CHECK/.test(e.message) ? T('<p class="small">Genau das soll passieren: Die Datenbank selbst weist unmögliche Offsets zurück.</p>') : ""); }
  }
  host.querySelector("#sr").onclick = function () { run(); };
  ta.onkeydown = function (e) { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); run(); } };
  host.querySelector("#sx").onclick = function () { if (host._SQL) { init(host._SQL); out.innerHTML = T('<p class="check ok">Datenbank neu angelegt.</p>'); } };
  host.querySelectorAll("#sp .chip").forEach(function (b) { b.onclick = function () { ta.value = SQL_PRESETS[+b.dataset.i][1]; run(); }; });
};
