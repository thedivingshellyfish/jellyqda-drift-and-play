/* ==========================================================================
   jellyqda drift & play  ·  js/extras/expedition.js
   --------------------------------------------------------------------------
   Expedition (Idee 9): Ein kleines Interview von Anfang bis Ende mit jellyqda
   auswerten, in 9 Stationen. Jede Station zeigt den R-Befehl, den du
   zusammenbaust, und eine nachgebaute R-Ausgabe. Dahinter läuft ein kleines
   „Mini-jellyqda“ in JavaScript (Dokument, Codes, Codings, Segmente, Memos).

   Stationen: Projekt öffnen → importieren → Segmente → Codes → kodieren →
              Memo → Abfrage → Statistik → Bericht

   Stellt bereit: EXP_TEXT, vExpedition
   Braucht:       core/* (view, esc, inline, codeBlock), labs/00-gemeinsam.js (cpLen)
   ========================================================================== */
"use strict";

var EXP_TEXT = T("[00:00:05] I: Wie bist du zur Pflege gekommen?\n[00:00:09] B: Ich wollte immer mit Menschen arbeiten. Meine Oma war Krankenschwester.\n[00:00:31] I: Was gefällt dir an deiner Station?\n[00:00:35] B: Das Team. Wir helfen uns gegenseitig, auch wenn es hektisch wird.\n[00:01:02] I: Und was ist schwer?\n[00:01:06] B: Die Nachtschichten. Manchmal bin ich so müde, dass ich nur noch funktioniere.\n[00:01:40] I: Würdest du den Beruf wieder wählen?\n[00:01:44] B: Ja. Trotz allem macht mir die Arbeit Sinn.");
var EXP_CODES = [["Motivation", "#E69F00"], ["Team", "#56B4E9"], [T("Belastung"), "#009E73"], [T("Sinn"), "#CC79A7"], [T("Familie"), "#D55E00"]];

// The expedition is stored per language: its codings are character positions
// in the interview text, which differs between German and English.
var EXP_KEY = LANG === "en" ? "expeditionEn" : "expedition";
function expState() {
  S[EXP_KEY] = S[EXP_KEY] || { step: 0 };
  var E = S[EXP_KEY];
  E.codes = E.codes || []; E.codings = E.codings || []; E.memos = E.memos || [];
  return E;
}
// Mini-jellyqda: Sprecher-Segmente wie .auto_segments(rule = "speaker")
function expSegments(rule) {
  var cps = Array.from(EXP_TEXT), lines = EXP_TEXT.split("\n"), out = [], pos = 1;
  lines.forEach(function (l) {
    var len = cpLen(l), s = pos, e = pos + len - 1;
    if (rule === "line" || /^\[\d\d:\d\d:\d\d\] [IB]: /.test(l)) out.push({ start: s, end: e });
    else if (out.length) out[out.length - 1].end = e;
    pos = e + 2;
  });
  if (rule === "blankline") return [{ start: 1, end: cps.length }];
  return out;
}
function expSub(s, e) { return Array.from(EXP_TEXT).slice(s - 1, e).join(""); }
function unionLen(list) {
  var iv = list.map(function (c) { return [c.start, c.end]; }).sort(function (a, b) { return a[0] - b[0]; }), n = 0, cs = -1, ce = -2;
  iv.forEach(function (x) { if (x[0] > ce + 1) { if (ce >= cs && cs > 0) n += ce - cs + 1; cs = x[0]; ce = x[1]; } else ce = Math.max(ce, x[1]); });
  if (cs > 0) n += ce - cs + 1;
  return n;
}
function rcall(code, output) {
  return '<div class="rcon"><div class="rcon-in">' + highlightLines(code, "r", false).map(function (l) { return "<div><span class='pr'>&gt;</span> " + l + "</div>"; }).join("") + "</div>" + (output ? '<pre class="rcon-out">' + esc(output) + "</pre>" : "") + "</div>";
}
function pad(s, n) { s = String(s); return s.length >= n ? s.slice(0, n) : s + Array(n - s.length + 1).join(" "); }
function lpad(s, n) { s = String(s); return s.length >= n ? s : Array(n - s.length + 1).join(" ") + s; }

var EXP_STEPS = [
  { t: T("Projekt öffnen"), skill: "k-open", fn: "qda_open" },
  { t: T("Interview importieren"), skill: "k-import", fn: "qda_import" },
  { t: T("In Abschnitte teilen"), skill: "k-seg", fn: "qda_segments_set" },
  { t: T("Codes anlegen"), skill: "k-codes", fn: "qda_code_add" },
  { t: T("Kodieren"), skill: "k-coding", fn: "qda_code" },
  { t: T("Memo schreiben"), skill: "k-memo", fn: "qda_memo_add" },
  { t: T("Abfragen"), skill: "a-query", fn: "qda_query" },
  { t: T("Fortschritt"), skill: "a-stats", fn: "qda_stats" },
  { t: T("Bericht"), skill: "t-report", fn: "qda_export" }
];

function vExpedition() {
  var E = expState();
  var el = view(T('<div class="stack"><div><h1 style="margin:0;font-size:28px">Expedition: ein Interview auswerten</h1><p class="muted" style="margin:2px 0 0">Ein kurzes Interview mit einer Pflegekraft. Du wertest es Schritt für Schritt so aus, wie du es mit jellyqda in RStudio machen würdest. Links der R-Befehl, rechts die Erklärung.</p></div>') +
    '<ol class="expmap">' + EXP_STEPS.map(function (s, i) { return '<li class="' + (i < E.step ? "done" : i === E.step ? "cur" : "") + '"><button type="button" data-i="' + i + '"' + (i > E.step ? " disabled" : "") + '><span>' + (i + 1) + "</span>" + esc(s.t) + "</button></li>"; }).join("") + "</ol>" +
    '<section class="panel" id="ex"></section></div>', "spiele");
  el.querySelectorAll(".expmap button").forEach(function (b) { b.onclick = function () { E.step = +b.dataset.i; save(); vExpedition(); }; });
  var box = el.querySelector("#ex"), st = EXP_STEPS[E.step];
  function next() { if (E.step < EXP_STEPS.length - 1) E.step++; save(); vExpedition(); window.scrollTo(0, 0); }
  function frame(task, body, why) {
    box.innerHTML = '<div class="row" style="justify-content:space-between"><div><div class="eyebrow">Station ' + (E.step + 1) + T(" von ") + EXP_STEPS.length + '</div><h2 style="margin:2px 0 4px;font-size:22px">' + esc(st.t) + '</h2></div><a class="small" href="#skill-' + st.skill + T('">Lektion: ') + esc(SK[st.skill].title) + '</a></div><p style="margin:0 0 12px;font-size:16.5px">' + inline(task) + '</p><div class="expgrid"><div id="exw">' + body + T('</div><div class="expwhy"><div class="eyebrow">Was passiert in jellyqda?</div><p class="small" style="margin:4px 0 0">') + inline(why) + "</p></div></div>";
    return box.querySelector("#exw");
  }
  function doneBtn(w, label) { w.insertAdjacentHTML("beforeend", '<div class="row" style="margin-top:12px"><button class="btn primary" type="button" id="exn">' + (label || T("Weiter zur nächsten Station")) + "</button></div>"); w.querySelector("#exn").onclick = next; }

  if (E.step === 0) {
    var w = frame(T("Jede Auswertung beginnt mit einer Projektdatei. Gib ihr einen Namen."),
      T('<label class="small" for="pn">Dateiname</label><div class="row"><code>qda_open("</code><input id="pn" type="text" value="') + esc(E.file || "pflege") + T('" style="max-width:200px"><code>")</code><button class="btn small" type="button" id="go">Ausführen</button></div><div id="o"></div>'),
      T("[[qda_open]] legt eine SQLite-Datei an (oder öffnet sie). Die Endung `.jellyqda` hängt sie selbst an. Ab jetzt wissen alle anderen Funktionen, wohin sie speichern."));
    w.querySelector("#go").onclick = function () {
      var n = (w.querySelector("#pn").value.trim() || "pflege").replace(/\.jellyqda$/, ""); E.file = n + ".jellyqda"; save();
      w.querySelector("#o").innerHTML = rcall('qda_open("' + n + '")', "# A tibble: 1 × 8\n  project          sources codes codings memos events\n  " + pad(E.file, 17) + "      0     0       0     0      1");
      doneBtn(w);
    };
  } else if (E.step === 1) {
    var w1 = frame(T("Welche Datei ist das Interview? Wähle sie aus."),
      T('<div class="chips"><button type="button" class="chip" data-f="interview_pflege.txt">interview_pflege.txt</button><button type="button" class="chip" data-f="urlaub.jpg">urlaub.jpg</button><button type="button" class="chip" data-f="notizen.docx">notizen.docx (leer)</button></div><div id="o"></div>'),
      T("[[qda_import]] liest die Datei **einmal**, wandelt sie in UTF-8 und **friert den Text ein**. Alle Markierungen beziehen sich später auf diesen Text, darum darf er sich nie mehr ändern."));
    w1.querySelectorAll("[data-f]").forEach(function (b) {
      b.onclick = function () {
        var f = b.dataset.f;
        if (f !== "interview_pflege.txt") { w1.querySelector("#o").innerHTML = rcall('qda_import("' + f + '")', f.indexOf(".jpg") > 0 ? "Error: Unsupported file type '.jpg'. Use .txt, .md, .docx or .pdf." : "Warning: 'notizen.docx' contains no text.") + T('<p class="small check no">Das war nicht das Interview. Probier eine andere Datei.</p>'); return; }
        w1.querySelector("#o").innerHTML = rcall('qda_import("interview_pflege.txt")', "# A tibble: 1 × 5\n     id name                  format chars status  \n  <int> <chr>                 <chr>  <int> <chr>   \n1     1 interview_pflege.txt  txt      " + Array.from(EXP_TEXT).length + " imported") +
          '<div class="expdoc">' + esc(EXP_TEXT) + "</div>";
        doneBtn(w1);
      };
    });
  } else if (E.step === 2) {
    var w2 = frame(T("Teile das Interview in Abschnitte. Welche Regel passt zu einem Transkript mit Sprechern?"),
      T('<div class="chips"><button type="button" class="chip" data-r="blankline">"blankline" (Leerzeilen)</button><button type="button" class="chip" data-r="speaker">"speaker" (Sprecherwechsel)</button><button type="button" class="chip" data-r="line">"line" (jede Zeile)</button></div><div id="o"></div>'),
      T("[[qda_segments_set]] teilt das Dokument nach einer Regel. Bei `\"speaker\"` beginnt jeder Abschnitt dort, wo jemand Neues spricht (erkannt per Regex). Segmente sind die **Einheiten** für Abfragen und Statistik."));
    w2.querySelectorAll("[data-r]").forEach(function (b) {
      b.onclick = function () {
        var r = b.dataset.r, segs = expSegments(r);
        var tbl = "# A tibble: " + segs.length + " × 3\n  segment start   end\n" + segs.map(function (s, i) { return lpad(i + 1, 9) + lpad(s.start, 6) + lpad(s.end, 6); }).join("\n");
        w2.querySelector("#o").innerHTML = rcall('qda_segments_set(1, "' + r + '")', tbl) + (r === "speaker" ? "" : '<p class="small check no">' + (r === "blankline" ? T("Das Interview hat keine Leerzeilen, also wird alles ein einziger Abschnitt.") : T("Das ginge auch, aber hier ist jede Zeile ein Sprecherwechsel. Mit „speaker“ wäre es auch bei mehrzeiligen Antworten richtig.")) + T(" Probier „speaker“.</p>"));
        if (r === "speaker") { E.rule = r; save(); doneBtn(w2); }
      };
    });
  } else if (E.step === 3) {
    var w3 = frame(T("Lege mindestens drei Codes (Themen) an. Tippe auf einen Vorschlag."),
      '<div class="chips" id="cs"></div><div id="o"></div>',
      T("[[qda_code_add]] schreibt eine neue Zeile in die Tabelle `codes`. Ein Code hat einen Namen, eine Farbe und optional einen Eltern-Code (für Subcodes)."));
    var drawC = function () {
      w3.querySelector("#cs").innerHTML = EXP_CODES.map(function (c) { var on = E.codes.indexOf(c[0]) >= 0; return '<button type="button" class="chip' + (on ? " on" : "") + '" data-c="' + c[0] + '"' + (on ? " disabled" : "") + '><span class="dot" style="background:' + c[1] + '"></span>' + esc(c[0]) + "</button>"; }).join("");
      w3.querySelector("#o").innerHTML = E.codes.map(function (c, i) { return rcall('qda_code_add("' + c + '")', "Code " + (i + 1) + " angelegt: " + c); }).join("");
      w3.querySelectorAll("[data-c]").forEach(function (b) { b.onclick = function () { E.codes.push(b.dataset.c); save(); drawC(); }; });
      if (E.codes.length >= 3 && !w3.querySelector("#exn")) doneBtn(w3);
    };
    drawC();
  } else if (E.step === 4) {
    var w4 = frame(T("Markiere mit der Maus (oder dem Finger) eine Stelle und tippe einen Code an. Kodiere mindestens 3 Stellen."),
      T('<div class="labdoc" id="d"></div><div class="small" id="sel" style="margin:8px 0">Noch nichts markiert.</div><div class="chips" id="cb"></div><div id="o"></div>'),
      T("[[qda_code]] speichert nur vier Zahlen: Dokument, Code, Start, Ende. Der Browser misst die Markierung in Zeichen, 1-basiert und inklusive. Den Text selbst speichert jellyqda nicht noch einmal."));
    var doc = w4.querySelector("#d"), cur = null;
    var col = function (name) { return (EXP_CODES.filter(function (c) { return c[0] === name; })[0] || ["", "#999"])[1]; };
    var render = function () {
      var cps = Array.from(EXP_TEXT), N = cps.length, pts = {}; pts[1] = 1; pts[N + 1] = 1;
      E.codings.forEach(function (c) { pts[c.start] = 1; pts[c.end + 1] = 1; });
      var p = Object.keys(pts).map(Number).sort(function (a, b) { return a - b; }), h = "";
      for (var i = 0; i < p.length - 1; i++) {
        var s = p[i], e = p[i + 1] - 1, cov = E.codings.filter(function (c) { return c.start <= s && c.end >= e; }), t = esc(cps.slice(s - 1, e).join(""));
        h += !cov.length ? t : '<mark style="background:' + col(cov[0].code) + "55" + (cov.length > 1 ? ";box-shadow:inset 0 -3px 0 " + col(cov[1].code) : "") + '">' + t + "</mark>";
      }
      doc.innerHTML = h;
      w4.querySelector("#o").innerHTML = E.codings.map(function (c) { return rcall('qda_code(1, "' + c.code + '", start = ' + c.start + ", end = " + c.end + ")", T("Coding gespeichert: „") + expSub(c.start, c.end).slice(0, 60) + "“"); }).join("");
      w4.querySelector("#cb").innerHTML = E.codes.map(function (c) { return '<button type="button" class="chip" data-c="' + c + '"' + (cur ? "" : " disabled") + '><span class="dot" style="background:' + col(c) + '"></span>' + esc(c) + "</button>"; }).join("") + (E.codings.length ? T('<button type="button" class="chip" id="undo">↶ letzte Markierung löschen</button>') : "");
      w4.querySelectorAll("[data-c]").forEach(function (b) { b.onclick = function () { if (!cur) return; E.codings.push({ code: b.dataset.c, start: cur.start, end: cur.end }); cur = null; save(); window.getSelection().removeAllRanges(); w4.querySelector("#sel").textContent = T("Gespeichert."); render(); }; });
      var u = w4.querySelector("#undo"); if (u) u.onclick = function () { E.codings.pop(); save(); render(); };
      if (E.codings.length >= 3 && !w4.querySelector("#exn")) doneBtn(w4);
    };
    var measure = function () {
      var s = window.getSelection(); if (!s || s.isCollapsed || !doc.contains(s.anchorNode) || !doc.contains(s.focusNode)) return;
      var off = function (n, o) { var r = document.createRange(); r.selectNodeContents(doc); r.setEnd(n, o); return cpLen(r.toString()); };
      var a = off(s.anchorNode, s.anchorOffset), f = off(s.focusNode, s.focusOffset), s0 = Math.min(a, f), e0 = Math.max(a, f);
      if (e0 <= s0) return;
      cur = { start: s0 + 1, end: e0 };
      w4.querySelector("#sel").innerHTML = T("<b>Markiert: Zeichen ") + cur.start + "–" + cur.end + "</b> · „" + esc(expSub(cur.start, cur.end)) + T("“ · jetzt einen Code antippen");
      w4.querySelectorAll("[data-c]").forEach(function (b) { b.disabled = false; });
    };
    doc.addEventListener("mouseup", function () { setTimeout(measure, 0); });
    doc.addEventListener("touchend", function () { setTimeout(measure, 60); });
    render();
  } else if (E.step === 5) {
    var w5 = frame(T("Halte einen Gedanken fest: Was fällt dir an diesem Interview auf?"),
      T('<textarea id="m" rows="3" style="font-family:var(--f-body);font-size:15px" placeholder="z. B. Das Team scheint die Belastung abzufedern.">') + esc(E.memos[0] || "") + T('</textarea><div class="row" style="margin-top:8px"><button class="btn small" type="button" id="go">Memo speichern</button></div><div id="o"></div>'),
      T("[[qda_memo_add]] schreibt in die Tabelle `memos`. Ohne weitere Angaben ist es ein **Projekt-Memo**. Mit `source = 1` wäre es ein Dokument-Memo, mit `code = \"Team\"` ein Code-Memo."));
    w5.querySelector("#go").onclick = function () {
      var t = w5.querySelector("#m").value.trim(); if (t.length < 5) return;
      E.memos = [t]; save();
      w5.querySelector("#o").innerHTML = rcall('qda_memo_add("' + t.replace(/"/g, '\\"').slice(0, 80) + (t.length > 80 ? "…" : "") + '")', "Memo 1 gespeichert (project)");
      if (!w5.querySelector("#exn")) doneBtn(w5);
    };
  } else if (E.step === 6) {
    var segs = expSegments("speaker");
    var w6 = frame(T("Stell eine Frage an deine Codes: In welchen Abschnitten kommen bestimmte Themen vor? Tippe Codes an (einmal = UND, zweimal = ODER, dreimal = NICHT)."),
      '<div class="chips" id="qc"></div><div id="o"></div>',
      T("[[qda_query]] baut eine Ja/Nein-Tabelle: Kommt Code X in Abschnitt Y vor? Dann sucht sie die Zeilen, die zu UND / ODER / NICHT passen. So beantwortest du Forschungsfragen wie „Wo geht es um Team, aber nicht um Belastung?“"));
    var qs = {}, CYC = ["", "all", "any", "none"], LBL = { all: T("UND"), any: T("ODER"), none: T("NICHT") };
    var drawQ = function () {
      w6.querySelector("#qc").innerHTML = E.codes.map(function (c) { return '<button type="button" class="chip' + (qs[c] ? " on" : "") + '" data-c="' + c + '">' + esc(c) + (qs[c] ? ' <span class="qstate ' + qs[c] + '">' + LBL[qs[c]] + "</span>" : "") + "</button>"; }).join("");
      w6.querySelectorAll("[data-c]").forEach(function (b) { b.onclick = function () { var c = b.dataset.c; qs[c] = CYC[(CYC.indexOf(qs[c] || "") + 1) % 4]; drawQ(); }; });
      var sets = { all: [], any: [], none: [] }; Object.keys(qs).forEach(function (c) { if (qs[c]) sets[qs[c]].push(c); });
      if (!sets.all.length && !sets.any.length) { w6.querySelector("#o").innerHTML = T('<p class="small muted">Wähle mindestens einen Code für UND oder ODER.</p>'); return; }
      var has = function (seg, code) { return E.codings.some(function (c) { return c.code === code && c.start <= seg.end && c.end >= seg.start; }); };
      var hits = segs.map(function (s, i) { return { i: i + 1, s: s } }).filter(function (x) {
        return sets.all.every(function (c) { return has(x.s, c); }) && (!sets.any.length || sets.any.some(function (c) { return has(x.s, c); })) && sets.none.every(function (c) { return !has(x.s, c); });
      });
      var args = ["all", "any", "none"].filter(function (k) { return sets[k].length; }).map(function (k) { return k + " = c(" + sets[k].map(function (c) { return '"' + c + '"'; }).join(", ") + ")"; }).join(", ");
      w6.querySelector("#o").innerHTML = rcall("qda_query(" + args + ")", "# A tibble: " + hits.length + " × 3\n  segment start   end  text\n" + hits.map(function (x) { return lpad(x.i, 9) + lpad(x.s.start, 6) + lpad(x.s.end, 6) + "  " + expSub(x.s.start, x.s.end).slice(11, 55) + "…"; }).join("\n"));
      if (!w6.querySelector("#exn")) doneBtn(w6);
    };
    drawQ();
  } else if (E.step === 7) {
    var N = Array.from(EXP_TEXT).length, cov = unionLen(E.codings), pc = Math.round(cov / N * 1000) / 10;
    var per = E.codes.map(function (c) { return [c, E.codings.filter(function (x) { return x.code === c; }).length]; });
    var w7 = frame(T("Wie weit bist du? Frag jellyqda nach dem Fortschritt."),
      rcall("qda_stats()", "$overall\n  chars coded_chars percent\n  " + lpad(N, 5) + lpad(cov, 12) + lpad(pc, 8) + "\n\n$per_code\n" + per.map(function (p) { return "  " + pad(p[0], 12) + lpad(p[1], 3) + " Codings"; }).join("\n")) +
      '<div class="meter" style="margin-top:8px"><i style="width:' + pc + '%;background:var(--accent)"></i></div><p class="small">' + pc + T(" % des Interviews sind markiert. Überlappungen zählen nur einmal.</p>"),
      T("[[qda_stats]] zählt markierte Zeichen mit [[.union_len]]: Überlappende Markierungen werden zuerst zusammengelegt, damit kein Zeichen doppelt zählt."));
    doneBtn(w7, T("Weiter zum Bericht"));
  } else {
    var colOf = function (name) { return (EXP_CODES.filter(function (c) { return c[0] === name; })[0] || ["", "#999"])[1]; };
    var cps = Array.from(EXP_TEXT), N2 = cps.length, pts = {}; pts[1] = 1; pts[N2 + 1] = 1;
    E.codings.forEach(function (c) { pts[c.start] = 1; pts[c.end + 1] = 1; });
    var p = Object.keys(pts).map(Number).sort(function (a, b) { return a - b; }), h = "";
    for (var i = 0; i < p.length - 1; i++) { var s = p[i], e = p[i + 1] - 1, cv = E.codings.filter(function (c) { return c.start <= s && c.end >= e; }), t = esc(cps.slice(s - 1, e).join("")); h += cv.length ? '<mark style="background:' + colOf(cv[0].code) + '55">' + t + "</mark>" : t; }
    var w8 = frame(T("Geschafft! So sähe dein Bericht aus. In jellyqda macht das `qda_export(\"report\")` als HTML-Datei, druckbar auf A4."),
      rcall('qda_export("report")', T('Bericht geschrieben: exports/') + (E.file || "pflege.jellyqda").replace(".jellyqda", "") + "_bericht.html") +
      T('<div class="report"><h3>Bericht: ') + esc(E.file || "pflege.jellyqda") + "</h3><table class='t'><thead><tr><th>Code</th><th>Codings</th></tr></thead><tbody>" + E.codes.map(function (c) { return "<tr><td><span class='dot' style='display:inline-block;width:10px;height:10px;border-radius:50%;background:" + colOf(c) + "'></span> " + esc(c) + "</td><td>" + E.codings.filter(function (x) { return x.code === c; }).length + "</td></tr>"; }).join("") + "</tbody></table>" +
      '<h4>Interview</h4><div class="labdoc">' + h + "</div>" + (E.memos[0] ? "<h4>Memo</h4><p>" + esc(E.memos[0]) + "</p>" : "") + "</div>",
      T("Der Bericht nutzt dasselbe Schnitt-Verfahren wie die App ([[.render_doc_html]]), damit jede Markierung genau an ihrer Stelle steht."));
    if (!E.done) { E.done = Date.now(); S.train = (S.train || 0) + 50; save(); toast(T("+50 XP · Expedition beendet!")); }
    w8.insertAdjacentHTML("beforeend", T('<div class="row" style="margin-top:12px"><button class="btn" type="button" id="reset">Neue Expedition starten</button><a class="btn primary" href="#spiele">Zurück zu den Spielen</a></div>'));
    w8.querySelector("#reset").onclick = function () { var d = E.done; S[EXP_KEY] = { step: 0, done: d }; save(); vExpedition(); };
  }
}
