/* ==========================================================================
   jellyqda drift & play  ·  js/views/code-atlas-dateien.js
   --------------------------------------------------------------------------
   Code-Atlas → Dateien: Dateibaum, Erklärung, Quelltext, „verstanden“-Haken und Datei-Quiz.

   Stellt bereit: vFiles, buildTree, treeHtml
   Braucht:       core/*
   ========================================================================== */
"use strict";

var openDirs = { "R": 1, "inst": 1, "inst/app": 1, "inst/app/www": 1, "inst/app/www/js": 1, "inst/app/www/css": 1 };
try { var od = JSON.parse(localStorage.getItem(KEY + "-dirs")); if (od) openDirs = od; } catch (e) {}
var IC_DIR = '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>';
var IC_FILE = '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6"/></svg>';
function buildTree() {
  var root = { name: "", kids: {}, files: [] };
  FILES.forEach(function (f) {
    var parts = f.path.split("/"), n = root;
    for (var i = 0; i < parts.length - 1; i++) { var k = parts[i]; n.kids[k] = n.kids[k] || { name: k, path: parts.slice(0, i + 1).join("/"), kids: {}, files: [] }; n = n.kids[k]; }
    n.files.push(f);
  });
  return root;
}
var TREE = buildTree();
function treeHtml(n, cur) {
  var html = "";
  Object.keys(n.kids).sort().forEach(function (k) {
    var d = n.kids[k], open = !!openDirs[d.path];
    var cnt = FILES.filter(function (f) { return f.path.indexOf(d.path + "/") === 0; }).length;
    html += '<div class="d" data-dir="' + esc(d.path) + '">' + (open ? "▾" : "▸") + " " + IC_DIR + "<span>" + esc(k) + '</span><span class="sz">' + cnt + "</span></div>" + (open ? '<div class="kids">' + treeHtml(d, cur) + "</div>" : "");
  });
  n.files.forEach(function (f) {
    var info = D.info[f.path], ln = info ? info.lines + " Z." : fmtSize(f.size);
    html += '<a class="f' + (f.path === cur ? " on" : "") + '" href="#datei-' + FILE_SLUG[f.path] + '">' + IC_FILE + "<span>" + esc(base(f.path)) + "</span>" + (S.files[f.path] ? T('<span class="ok" title="verstanden">✓</span>') : "") + '<span class="sz">' + ln + "</span></a>";
  });
  return html;
}
function vFiles(p, line) {
  if (p && !FILESET[p]) p = null;
  var el = view(
    T('<div class="stack"><div><h1 style="margin:0;font-size:28px">Dateien</h1><p class="muted" style="margin:2px 0 0">') + FILES.length + T(" Dateien im Repository. Verstanden: ") + filesDone(R_FILES) + T(" von ") + R_FILES.length + T(" R-Dateien, ") + filesDone(CODE_FILES) + T(" von ") + CODE_FILES.length + T(' Code-Dateien insgesamt.</p><div class="meter" style="margin-top:8px;max-width:420px"><i style="width:') + (filesDone(R_FILES) / R_FILES.length * 100) + '%;background:var(--b-kern)"></i></div></div>' +
    T('<div class="explorer"><div class="panel ftree"><input type="search" id="fsearch" placeholder="Datei suchen …" aria-label="Datei suchen" style="margin-bottom:8px"><div id="ftree"></div></div><div id="fdetail" style="min-width:0"></div></div></div>'), "dateien");
  var tbox = el.querySelector("#ftree"), search = el.querySelector("#fsearch");
  function drawTree() {
    var q = search.value.trim().toLowerCase();
    if (q) {
      tbox.innerHTML = FILES.filter(function (f) { return f.path.toLowerCase().indexOf(q) >= 0 || (D.info[f.path] && D.info[f.path].head.toLowerCase().indexOf(q) >= 0); }).map(function (f) {
        return '<a class="f' + (f.path === p ? " on" : "") + '" href="#datei-' + FILE_SLUG[f.path] + '">' + IC_FILE + "<span>" + esc(f.path) + "</span>" + (S.files[f.path] ? '<span class="ok">✓</span>' : "") + "</a>";
      }).join("") || T('<p class="muted small">Keine Treffer.</p>');
    } else tbox.innerHTML = treeHtml(TREE, p);
    tbox.querySelectorAll("[data-dir]").forEach(function (d) {
      d.onclick = function () { var k = d.dataset.dir; openDirs[k] = !openDirs[k]; try { localStorage.setItem(KEY + "-dirs", JSON.stringify(openDirs)); } catch (e) {} drawTree(); };
    });
  }
  search.oninput = drawTree; drawTree();
  var det = el.querySelector("#fdetail");
  if (!p) {
    det.innerHTML = T('<div class="panel stack"><h2 style="margin:0">Wähle links eine Datei</h2><p class="muted" style="margin:0">Tipp: Fang mit diesen an, sie erklären den Rest.</p><div class="chips">') +
      ["R/jellyqda-package.R", "R/open.R", "R/utils.R", "R/schema.R", "R/app.R", "inst/app/www/README.md", "DESCRIPTION", "NAMESPACE"].filter(function (x) { return FILESET[x]; }).map(function (x) { return '<a class="chip" href="#datei-' + FILE_SLUG[x] + '">' + esc(x) + "</a>"; }).join("") +
      T("</div><h3 style='margin:8px 0 0;font-size:16px'>R-Dateien nach Größe</h3><div class='scroll-x'><table class='t'><thead><tr><th>Datei</th><th>Zeilen</th><th>Funktionen</th><th>Zweck</th></tr></thead><tbody>") +
      R_FILES.slice().sort(function (a, b) { return D.info[b.path].lines - D.info[a.path].lines; }).map(function (f) { var i = D.info[f.path]; return "<tr><td><a href='#datei-" + FILE_SLUG[f.path] + "'>" + (S.files[f.path] ? "✓ " : "") + esc(base(f.path)) + "</a></td><td>" + i.lines + "</td><td>" + i.fns.length + "</td><td class='small'>" + esc(i.head.replace(/^\S+\s*--\s*/, "").slice(0, 110)) + "</td></tr>"; }).join("") +
      "</tbody></table></div></div>";
    return;
  }
  var info = D.info[p], src = D.src[p], sks = FILE_SKILLS[p] || [];
  var fnsHere = FNS.filter(function (f) { return f.file === p; });
  var isCode = !!info;
  det.innerHTML =
    '<div class="stack"><div class="panel stack">' +
      '<div class="row" style="justify-content:space-between;align-items:flex-start"><div style="min-width:0"><div class="eyebrow">' + esc(p.split("/").slice(0, -1).join("/") || T("Wurzel")) + '</div><h2 style="margin:2px 0 0;font-size:24px;overflow-wrap:anywhere">' + esc(base(p)) + "</h2></div>" +
      (isCode || src != null ? '<button class="btn ' + (S.files[p] ? "" : "primary") + '" type="button" id="fdone">' + (S.files[p] ? T("✓ Verstanden") : T("Als verstanden markieren")) + "</button>" : "") + "</div>" +
      (info && info.head ? '<p style="margin:0">' + inline(info.head) + "</p>" : "") +
      T('<dl class="kv"><dt>Größe</dt><dd>') + fmtSize(FILESET[p].size) + (info ? " · " + info.lines + T(" Zeilen") : "") + "</dd>" +
        (fnsHere.length ? T("<dt>Funktionen</dt><dd>") + fnsHere.length + " (" + fnsHere.filter(function (f) { return f.exp; }).length + T(" exportiert)</dd>") : "") +
        (info && info.rules ? T("<dt>CSS-Regeln</dt><dd>") + info.rules + "</dd>" : "") +
        "<dt>GitHub</dt><dd><a href='" + ghUrl(p) + T("' target='_blank' rel='noopener'>auf GitHub öffnen</a></dd></dl>") +
      (sks.length ? T('<div><div class="eyebrow">Wird erklärt in</div><div class="chips" style="margin-top:6px">') + sks.map(function (id) { return '<a class="chip" href="#skill-' + id + '"><span class="dot" style="background:' + brColor(SK[id].branch) + '"></span>' + esc(SK[id].title) + "</a>"; }).join("") + "</div></div>" : "") +
      (fnsHere.length ? T('<div><div class="eyebrow">Funktionen in dieser Datei</div><div class="fnlist" style="margin-top:6px">') + fnsHere.map(function (f) { return '<a class="fnrow" href="#fn-' + f.id + '"><code>' + esc(f.name) + "</code><span>" + (f.exp ? '<span class="pill exp">export</span> ' : "") + esc(f.title || "") + " <span class='muted small'>Z. " + f.line + "</span></span></a>"; }).join("") + "</div></div>" : "") +
      (fnsHere.length >= 2 || (info && info.head) ? T('<div id="fquiz"><button class="btn small" type="button" id="fquizbtn">Datei-Quiz: 3 Fragen</button></div>') : "") +
    "</div>" +
    (src != null ? codeBlock({ code: src, lang: langOf(p), cap: "<span>" + esc(p) + "</span><span>" + langOf(p).toUpperCase() + "</span>", hit: line ? [line, line] : null }) : T('<div class="panel muted">Der Quelltext dieser Datei ist nicht eingebettet (Dokumentation, Daten oder Binärdatei). Öffne sie auf GitHub.</div>')) +
    "</div>";
  var fd = det.querySelector("#fdone");
  if (fd) fd.onclick = function () { S.files[p] = !S.files[p]; if (!S.files[p]) delete S.files[p]; else toast("+5 XP · " + base(p)); touch(); save(); vFiles(p); };
  var fq = det.querySelector("#fquizbtn");
  if (fq) fq.onclick = function () {
    var mk = function () {
      var qs = [], hq = qHead(p); if (hq) qs.push(hq);
      shuffle(fnsHere).forEach(function (f) { if (qs.length < 3) { var c = [f.title && f.kind === "R" ? qWhat(f) : null, qCalls(f), qExp(f)].filter(Boolean); qs.push(pick(c, 1)[0]); } });
      return qs;
    };
    runQuiz(det.querySelector("#fquiz"), mk(), { regen: mk, passText: function (sc) { return sc === 1 ? T("Alles richtig: Die Datei ist als verstanden markiert.") : T("Für die Markierung brauchst du 3 von 3."); },
      onDone: function (sc) { if (sc === 1 && !S.files[p]) { S.files[p] = true; save(); toast("+5 XP · " + base(p)); } } });
  };
  if (line) { var t = det.querySelector("#L" + line); if (t) setTimeout(function () { t.scrollIntoView({ block: "center" }); }, 30); }
}
