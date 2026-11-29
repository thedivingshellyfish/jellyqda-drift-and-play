/* ==========================================================================
   jellyqda drift & play  ·  js/core/05-markdown.js
   --------------------------------------------------------------------------
   Ein kleiner Markdown-Leser für die Lektionen: **fett**, `code`, ==Markierung==,
   Listen, Code-Blöcke, [[Verweise]] und {{fn:…}} / {{src:…}} mit echtem Quelltext.

   Stellt bereit: md, inline, refLink, fileLink, embedFn, embedSrc, srcLines
   Braucht:       04-syntax.js
   ========================================================================== */
"use strict";

function fileLink(p, line, label) { return '<a class="ref file" href="#datei-' + FILE_SLUG[p] + (line ? "-L" + line : "") + '">' + esc(label || p) + "</a>"; }
function refLink(x) {
  if (FILESET[x]) return fileLink(x);
  var f = fnByName(x);
  if (f) return '<a class="ref" href="#fn-' + f.id + '" title="' + esc(f.title || "") + '">' + esc(x) + "</a>";
  return "<code>" + esc(x) + "</code>";
}
function inline(s) {
  var codes = [];
  s = s.replace(/`([^`]+)`/g, function (_, c) { codes.push(c); return "\u0000" + (codes.length - 1) + "\u0000"; });
  s = esc(s);
  s = s.replace(/\[\[([^\]]+)\]\]/g, function (_, x) { return refLink(x.replace(/&amp;/g, "&")); });
  s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>").replace(/==([^=]+)==/g, "<mark>$1</mark>");
  s = s.replace(/\u0000(\d+)\u0000/g, function (_, i) { return "<code>" + esc(codes[+i]) + "</code>"; });
  return s;
}
function srcLines(p) { var s = D.src[p]; return s == null ? null : s.split("\n"); }
function embedFn(name, max) {
  var f = fnByName(name); if (!f) return "";
  var L = srcLines(f.file); if (!L) return "";
  var end = Math.min(f.end, f.line + (max || 40) - 1);
  var more = f.end - end;
  var cap = '<a href="#fn-' + f.id + '">' + esc(f.name) + '</a><span><a href="#datei-' + FILE_SLUG[f.file] + "-L" + f.line + '">' + esc(f.file) + ":" + f.line + "</a>" + (more > 0 ? " · " + more + T(" Zeilen mehr") : "") + "</span>";
  return codeBlock({ code: L.slice(f.line - 1, end).join("\n"), lang: langOf(f.file), start: f.line, cap: cap });
}
function embedSrc(p, anchor, n) {
  var L = srcLines(p); if (!L) return T('<p class="muted small">(Quelltext von ') + esc(p) + T(" nicht eingebettet)</p>");
  var i = 0; while (i < L.length && L[i].indexOf(anchor) < 0) i++;
  if (i >= L.length) return T('<p class="muted small">(Stelle „') + esc(anchor) + T("“ in ") + esc(p) + T(" nicht gefunden – der Code hat sich vermutlich geändert)</p>");
  var cap = '<span>' + esc(base(p)) + '</span><a href="#datei-' + FILE_SLUG[p] + "-L" + (i + 1) + '">' + esc(p) + ":" + (i + 1) + "</a>";
  return codeBlock({ code: L.slice(i, i + (n || 8)).join("\n"), lang: langOf(p), start: i + 1, cap: cap });
}
function md(src, asArray) {
  var L = src.replace(/^\n+|\s+$/g, "").split("\n"), out = [], para = [], list = null;
  function flushP() { if (para.length) { out.push("<p>" + inline(para.join(" ")) + "</p>"); para = []; } }
  function flushL() {
    if (!list) return;
    var html = "", stack = [];
    list.forEach(function (it) {
      while (stack.length && stack[stack.length - 1] > it.lvl) { html += "</li></ul>"; stack.pop(); }
      if (stack.length && stack[stack.length - 1] === it.lvl) html += "</li><li>";
      else { html += "<ul><li>"; stack.push(it.lvl); }
      html += inline(it.t);
    });
    while (stack.length) { html += "</li></ul>"; stack.pop(); }
    out.push(html); list = null;
  }
  for (var i = 0; i < L.length; i++) {
    var l = L[i], m;
    if ((m = l.match(/^```(\w*)/))) {
      flushP(); flushL(); var buf = []; i++;
      while (i < L.length && !/^```/.test(L[i])) buf.push(L[i++]);
      out.push(codeBlock({ code: buf.join("\n"), lang: m[1] === "r" ? "r" : (m[1] || "text"), nums: false }));
      continue;
    }
    if ((m = l.match(/^\{\{fn:([^|}]+)(?:\|(\d+))?\}\}$/))) { flushP(); flushL(); out.push(embedFn(m[1], +m[2] || 40)); continue; }
    if ((m = l.match(/^\{\{src:([^|]+)\|(.+?)(?:\|(\d+))?\}\}$/))) { flushP(); flushL(); out.push(embedSrc(m[1], m[2], +m[3] || 8)); continue; }
    if ((m = l.match(/^(\s*)- (.*)$/))) { flushP(); list = list || []; list.push({ lvl: m[1].length, t: m[2] }); continue; }
    if (/^\s*$/.test(l)) { flushP(); flushL(); continue; }
    if (list && /^\s{2,}\S/.test(l)) { list[list.length - 1].t += " " + l.trim(); continue; }
    flushL(); para.push(l.trim());
  }
  flushP(); flushL();
  return asArray ? out : out.join("\n");
}
