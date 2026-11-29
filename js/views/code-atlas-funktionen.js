/* ==========================================================================
   jellyqda drift & play  ·  js/views/code-atlas-funktionen.js
   --------------------------------------------------------------------------
   Code-Atlas → Funktionen: Suche, Liste und Detailseite mit Aufruf-Grafik.

   Stellt bereit: vFns, vFn, egoSvg
   Braucht:       core/*
   ========================================================================== */
"use strict";

var fnFilter = "alle", fnQuery = "";
function vFns() {
  var el = view(
    T('<div class="stack"><div><h1 style="margin:0;font-size:28px">Funktions-Atlas</h1><p class="muted" style="margin:2px 0 0">') + FNS.filter(function (f) { return f.kind === "R"; }).length + T(" R-Funktionen (") + FNS.filter(function (f) { return f.exp; }).length + T(" exportiert) und ") + FNS.filter(function (f) { return f.kind === "js"; }).length + T(" JavaScript-Funktionen, automatisch aus dem Code gelesen.</p></div>") +
    T('<div class="panel stack"><input type="search" id="fnq" placeholder="Name oder Beschreibung, z. B. undo, offset, segment …" aria-label="Funktion suchen" value="') + esc(fnQuery) + '">' +
    '<div class="chips" id="fnf">' + [["alle", T("Alle")], ["exp", T("Exportiert (qda_*)")], ["int", T("Intern")], ["js", "JavaScript"]].map(function (x) { return '<button type="button" class="chip' + (fnFilter === x[0] ? " on" : "") + '" data-f="' + x[0] + '">' + x[1] + "</button>"; }).join("") + "</div></div>" +
    '<div id="fnres" class="stack"></div></div>', "funktionen");
  var res = el.querySelector("#fnres"), q = el.querySelector("#fnq");
  function draw() {
    var t = fnQuery.toLowerCase();
    var list = FNS.filter(function (f) {
      if (fnFilter === "exp" && !f.exp) return false;
      if (fnFilter === "int" && (f.exp || f.kind !== "R")) return false;
      if (fnFilter === "js" && f.kind !== "js") return false;
      return !t || f.name.toLowerCase().indexOf(t) >= 0 || (f.title || "").toLowerCase().indexOf(t) >= 0 || f.file.toLowerCase().indexOf(t) >= 0;
    });
    var by = {}; list.forEach(function (f) { (by[f.file] = by[f.file] || []).push(f); });
    res.innerHTML = '<p class="muted small" style="margin:0">' + list.length + T(" Treffer</p>") + Object.keys(by).sort().map(function (p) {
      return '<section class="panel"><div class="row" style="justify-content:space-between"><a href="#datei-' + FILE_SLUG[p] + '" style="font-weight:700">' + esc(p) + '</a><span class="small muted">' + esc((D.info[p] && D.info[p].head || "").replace(/^\S+\s*--\s*/, "").slice(0, 90)) + '</span></div><div class="fnlist" style="margin-top:6px">' +
        by[p].map(function (f) { return '<a class="fnrow" href="#fn-' + f.id + '"><code>' + esc(f.name) + "</code><span>" + (f.exp ? '<span class="pill exp">export</span> ' : f.kind === "js" ? '<span class="pill js">JS</span> ' : "") + esc(f.title || "–") + "</span></a>"; }).join("") + "</div></section>";
    }).join("");
  }
  q.oninput = function () { fnQuery = q.value; draw(); };
  el.querySelectorAll("#fnf .chip").forEach(function (b) { b.onclick = function () { fnFilter = b.dataset.f; el.querySelectorAll("#fnf .chip").forEach(function (x) { x.classList.toggle("on", x === b); }); draw(); }; });
  draw();
}
function egoSvg(f) {
  var map = f.kind === "js" ? FN_JS : FN_R;
  var L = f.by.slice(0, 14), R = f.calls.slice(0, 14), n = Math.max(L.length, R.length, 1);
  var W = 760, RH = 26, H = 40 + n * RH, cx = W / 2, cy = 30 + (n * RH) / 2, bw = 210;
  var out = '<svg class="ego" viewBox="0 0 ' + W + " " + H + '" width="100%" style="max-width:' + W + T('px" role="img" aria-label="Aufrufer und Aufgerufene von ') + esc(f.name) + '">';
  out += T('<text class="h" x="10" y="16">ruft ') + esc(f.name) + T(" auf (") + f.by.length + ")</text>";
  out += '<text class="h" x="' + (W - 10) + '" y="16" text-anchor="end">' + esc(f.name) + T(" ruft auf (") + f.calls.length + ")</text>";
  function node(name, x, y, cls) {
    var g = map[name], t = name.length > 26 ? name.slice(0, 25) + "…" : name;
    return '<g class="n ' + cls + '"' + (g ? ' data-id="' + g.id + '"' : "") + ' transform="translate(' + x + "," + (y - 11) + ')"><rect width="' + bw + '" height="22" rx="6"/><text x="10" y="15">' + esc(t) + "</text></g>";
  }
  L.forEach(function (nm, i) { var y = 30 + i * RH + RH / 2 + ((n - L.length) * RH) / 2; out += '<path d="M' + (10 + bw) + "," + y + " C" + (cx - 60) + "," + y + " " + (cx - 160) + "," + cy + " " + (cx - bw / 2) + "," + cy + '"/>' + node(nm, 10, y, ""); });
  R.forEach(function (nm, i) { var y = 30 + i * RH + RH / 2 + ((n - R.length) * RH) / 2; out += '<path d="M' + (cx + bw / 2) + "," + cy + " C" + (cx + 160) + "," + cy + " " + (cx + 60) + "," + y + " " + (W - 10 - bw) + "," + y + '"/>' + node(nm, W - 10 - bw, y, ""); });
  out += node(f.name, cx - bw / 2, cy, "c") + "</svg>";
  return out;
}
function vFn(id) {
  var f = ID_FN[id]; if (!f) return vFns();
  var L = srcLines(f.file), sks = FN_SKILLS[f.name] || [];
  var el = view(
    T('<div class="stack narrow" style="max-width:980px"><div><a href="#funktionen" class="small">← Funktions-Atlas</a><div class="row" style="margin-top:6px"><h1 style="margin:0;font-size:28px;font-family:var(--f-mono);overflow-wrap:anywhere">') + esc(f.name) + "</h1>" + (f.exp ? T('<span class="pill exp">exportiert</span>') : f.kind === "js" ? '<span class="pill js">JavaScript</span>' : T('<span class="pill int">intern</span>')) + "</div>" +
    '<p style="margin:6px 0 0">' + esc(f.title || T("Ohne Beschreibung im Code.")) + "</p>" + (f.desc ? '<p class="muted small" style="margin:6px 0 0">' + esc(f.desc) + "</p>" : "") + "</div>" +
    T('<div class="panel stack"><dl class="kv"><dt>Datei</dt><dd>') + fileLink(f.file, f.line, f.file + ":" + f.line) + " (" + (f.end - f.line + 1) + T(" Zeilen)</dd>") +
      (f.params.length ? T("<dt>Argumente</dt><dd>") + f.params.map(function (x) { return "<code>" + esc(x) + "</code>"; }).join(" ") + "</dd>" : "") +
      (f.ret ? T("<dt>Rückgabe</dt><dd>") + esc(f.ret) + "</dd>" : "") +
      (sks.length ? "<dt>Skills</dt><dd><div class='chips'>" + sks.map(function (s) { return '<a class="chip" href="#skill-' + s + '">' + esc(SK[s].title) + "</a>"; }).join("") + "</div></dd>" : "") + "</dl>" +
      codeBlock({ code: f.sig, lang: f.kind === "js" ? "js" : "r", nums: false, link: false }) + "</div>" +
    T('<section class="panel"><h2 style="margin:0 0 8px;font-size:18px">Wer ruft wen?</h2><div class="scroll-x">') + egoSvg(f) + T('</div><p class="small muted" style="margin:8px 0 0">Gefunden durch Textsuche im Funktionskörper. Aufrufe über Strings oder do.call fehlen.</p></section>') +
    (L ? codeBlock({ code: L.slice(f.line - 1, f.end).join("\n"), lang: langOf(f.file), start: f.line, cap: T("<span>Quelltext</span><a href='#datei-") + FILE_SLUG[f.file] + "-L" + f.line + T("'>in der Datei öffnen</a>") }) : "") +
    "</div>", "funktionen");
  el.querySelectorAll(".ego .n[data-id]").forEach(function (n) { n.onclick = function () { location.hash = "fn-" + n.dataset.id; }; });
}
