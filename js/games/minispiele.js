/* ==========================================================================
   jellyqda drift & play  ·  js/games/minispiele.js
   --------------------------------------------------------------------------
   Die Minispiele: Multiple Choice, Lückentext im echten Code, Code-Puzzle
   (Blöcke ordnen, abtippen, aus dem Kopf) und Memory.

   Stellt bereit: gameMC, makeGap, gameParsons, gameMemory, codeLines, snippet, normLine, simpleOf
   Braucht:       core/* (zur Laufzeit über window.JQLW.api)
   ========================================================================== */
"use strict";

function simpleOf(f) { var s = (window.JQC.fnSimple || {})[f.name]; return s || (f.title ? f.title + T(" (Beschreibung aus der englischen Doku)") : T("Interne Hilfsfunktion in ") + f.file + "."); }
G.simpleOf = simpleOf;
function codeLines(f) {
  var L = A().srcLines(f.file); if (!L) return [];
  return L.slice(f.line - 1, f.end).map(function (l) { return l.replace(/\s+$/, ""); })
    .filter(function (l) { var t = l.trim(); return t && t[0] !== "#"; })
    .map(function (l) { return l.replace(/\s+#[^"'\n]*$/, ""); });
}
function snippet(f, max) { var c = codeLines(f); max = max || 9; return { lines: c.slice(0, max), cut: c.length > max, total: c.length }; }
function normLine(l) { return l.replace(/\s+/g, " ").trim(); }
function cb(html, lang) { return A().codeBlock({ code: html, lang: lang || "r", nums: false }); }

// Multiple Choice: q = {q, o:[...], a, w}
function gameMC(host, q, done) {
  var idx = shuffle(q.o.map(function (_, k) { return k; }));
  host.innerHTML = '<p class="q">' + A().inline(q.q) + "</p>" + (q.code ? cb(q.code) : "") + '<div class="opts">' + idx.map(function (k) { return '<button type="button" class="opt" data-k="' + k + '">' + A().inline(q.o[k]) + "</button>"; }).join("") + '</div><div class="fb"></div>';
  host.querySelectorAll(".opt").forEach(function (b) {
    b.onclick = function () {
      var ok = +b.dataset.k === q.a;
      host.querySelectorAll(".opt").forEach(function (x) { x.disabled = true; if (+x.dataset.k === q.a) x.classList.add("right"); });
      if (!ok) b.classList.add("wrong");
      done(ok, q.w);
    };
  });
}
// Lückentext: eine Zeile mit fehlendem Funktionsnamen
function makeGap(f) {
  var lines = codeLines(f); if (lines.length < 2) return null;
  var pool = {}; rFns().forEach(function (g) { pool[g.name] = 1; }); Object.keys(window.JQC.words || {}).forEach(function (w) { if (/^[.a-zA-Z_][\w.]*$/.test(w) && w.length > 2) pool[w] = 1; });
  var cands = [];
  lines.forEach(function (l, i) { if (i === 0) return; var re = /(?:[A-Za-z]+::)?([.A-Za-z_][\w.]*)\s*\(/g, m; while ((m = re.exec(l))) { if (m[1].length > 2 && pool[m[1]] && ["c", "if", "for", "function"].indexOf(m[1]) < 0) cands.push({ i: i, tok: m[1], at: m.index + m[0].indexOf(m[1]) }); } });
  if (!cands.length) return null;
  var c = pick(cands, 1)[0], others = pick(Object.keys(pool).filter(function (x) { return x !== c.tok && x.length > 2; }), 30);
  // ähnliche Distraktoren bevorzugen (gleicher Anfang)
  others.sort(function (a, b) { return (b[0] === c.tok[0]) - (a[0] === c.tok[0]); });
  var from = Math.max(0, c.i - 3), to = Math.min(lines.length, c.i + 3);
  var ctx = lines.slice(from, to).map(function (l, k) { return from + k === c.i ? l.slice(0, c.at) + "____" + l.slice(c.at + c.tok.length) : l; }).join("\n");
  var expl = (window.JQC.words || {})[c.tok] || (A().fnByName(c.tok) ? "`" + c.tok + "`: " + simpleOf(A().fnByName(c.tok)) : "");
  return { q: T("Welches Wort fehlt in diesem Ausschnitt aus `") + f.name + "`?", code: ctx, o: [c.tok].concat(others.slice(0, 3)).map(function (x) { return "`" + x + "`"; }), a: 0, w: expl };
}
// Code-Puzzle (Parsons): Blöcke ordnen oder tippen
function gameParsons(host, f, done, opts) {
  opts = opts || {};
  var sn = snippet(f, opts.max || 9), target = sn.lines;
  if (target.length < 3) { done(null); return; }
  var order = shuffle(target.map(function (_, k) { return k; })), tries = 0;
  while (order.every(function (k, i) { return target[k] === target[i]; }) && tries++ < 10) order = shuffle(order);
  var mode = opts.mode || "blocks", picked = [];
  function header() {
    return T('<p class="q">Bring die Zeilen von <code>') + esc(f.name) + T("</code> in die richtige Reihenfolge.") + (sn.cut ? T(" <span class='muted small'>(die ersten ") + target.length + T(" von ") + sn.total + T(" Codezeilen, ohne Kommentare)</span>") : "") + "</p>" +
      T('<p class="small muted" style="margin:-4px 0 10px">Tipp: ') + esc(simpleOf(f)) + "</p>" +
      '<div class="chips" role="tablist" style="margin-bottom:10px">' +
      [["blocks", T("Blöcke ordnen")], ["type", T("Abtippen · Bonus")], ["head", T("Aus dem Kopf · Super-Bonus")]].map(function (m) { return '<button type="button" class="chip' + (mode === m[0] ? " on" : "") + '" data-mode="' + m[0] + '">' + m[1] + "</button>"; }).join("") + "</div>";
  }
  function blockHtml(k, cls) { return '<button type="button" class="pblock ' + (cls || "") + '" data-k="' + k + '"><code>' + A().highlightLines(target[k], "r", false)[0] + "</code></button>"; }
  function draw() {
    if (mode === "blocks") {
      host.innerHTML = header() + T('<div class="pans"><div class="eyebrow">Deine Reihenfolge</div><div class="pans-list">') + (picked.length ? picked.map(function (k) { return blockHtml(k, "in"); }).join("") : T('<p class="muted small" style="margin:6px">Tippe unten auf die Zeile, die als Erstes kommt.</p>')) + T('</div></div><div class="eyebrow" style="margin-top:10px">Verfügbare Zeilen</div><div class="ppool">') + order.filter(function (k) { return picked.indexOf(k) < 0; }).map(function (k) { return blockHtml(k); }).join("") + '</div><div class="row" style="margin-top:10px"><button class="btn primary" type="button" data-check ' + (picked.length === target.length ? "" : "disabled") + T('>Prüfen</button><button class="btn ghost small" type="button" data-reset>Von vorn</button></div><div class="fb"></div>');
      host.querySelectorAll(".pans-list .pblock").forEach(function (b) { b.onclick = function () { picked.splice(picked.indexOf(+b.dataset.k), 1); draw(); }; });
      host.querySelectorAll(".ppool .pblock").forEach(function (b) { b.onclick = function () { picked.push(+b.dataset.k); draw(); }; });
      host.querySelector("[data-reset]").onclick = function () { picked = []; draw(); };
      host.querySelector("[data-check]").onclick = function () {
        var ok = picked.every(function (k, i) { return normLine(target[k]) === normLine(target[i]); });
        host.querySelectorAll(".pans-list .pblock").forEach(function (b, i) { b.disabled = true; b.classList.add(normLine(target[+b.dataset.k]) === normLine(target[i]) ? "right" : "wrong"); });
        host.querySelectorAll("[data-check],[data-reset],[data-mode]").forEach(function (b) { b.disabled = true; });
        done(ok, ok ? T("Genau so steht es im Code.") : T("So ist es richtig:\n"), "blocks", target);
      };
    } else {
      host.innerHTML = header() + (mode === "type" ? T('<div class="eyebrow">Diese Zeilen, gemischt</div><div class="ppool ref">') + order.map(function (k) { return blockHtml(k, "ref"); }).join("") + "</div>" : T('<p class="small">Schreib die ersten ') + target.length + T(" Codezeilen von <code>") + esc(f.name) + T("</code> aus dem Gedächtnis. Einrückung und Leerzeichen sind egal, Kommentare weglassen.") + "</p>") +
        '<textarea id="ptype" rows="' + Math.min(14, target.length + 2) + '" spellcheck="false" autocapitalize="off" autocomplete="off" placeholder="' + esc(target[0].trim()) + T('…" aria-label="Code eintippen"></textarea><div class="row" style="margin-top:8px"><button class="btn primary" type="button" data-check>Prüfen</button><span class="small muted" id="pinfo"></span></div><div class="fb"></div>');
      var ta = host.querySelector("#ptype");
      ta.oninput = function () { var n = ta.value.split("\n").filter(function (l) { return l.trim(); }).length; host.querySelector("#pinfo").textContent = n + T(" von ") + target.length + T(" Zeilen"); };
      host.querySelector("[data-check]").onclick = function () {
        var got = ta.value.split("\n").map(norm).filter(Boolean), want = target.map(norm), bad = -1;
        for (var i = 0; i < want.length; i++) if (got[i] !== want[i]) { bad = i; break; }
        if (bad < 0 && got.length > want.length) bad = want.length;
        var ok = bad < 0;
        if (!ok && !host._retry) {
          host._retry = 1;
          host.querySelector(".fb").innerHTML = T('<div class="why"><b class="check no">Noch nicht.</b> Zeile ') + (bad + 1) + T(" stimmt nicht.") + (got[bad] != null ? T(" Du hast: <code>") + esc(got[bad]) + "</code>" : T(" Sie fehlt noch.")) + T(" Du hast einen zweiten Versuch.</div>");
          return;
        }
        ta.disabled = true; host.querySelectorAll("[data-check],[data-mode]").forEach(function (b) { b.disabled = true; });
        done(ok, ok ? T("Perfekt abgetippt!") : T("So ist es richtig:\n"), mode, target);
      };
    }
    host.querySelectorAll("[data-mode]").forEach(function (b) { b.onclick = function () { mode = b.dataset.mode; picked = []; host._retry = 0; draw(); }; });
  }
  draw();
}
G.parsons = gameParsons;
G.makeGap = makeGap;

// Memory: Funktionsname ↔ einfache Beschreibung
function gameMemory(host, fs, done) {
  var cards = [];
  fs.forEach(function (f, i) { cards.push({ p: i, t: "<code>" + esc(f.name) + "</code>" }); cards.push({ p: i, t: esc(simpleOf(f)) }); });
  cards = shuffle(cards);
  var open = [], found = {}, moves = 0, lock = false;
  function draw() {
    host.innerHTML = T('<p class="q">Finde die Paare: Funktion und was sie tut.</p><div class="memo-grid">') + cards.map(function (c, i) { var up = open.indexOf(i) >= 0 || found[c.p]; return '<button type="button" class="mcard' + (up ? " up" : "") + (found[c.p] ? " done" : "") + '" data-i="' + i + T('" aria-label="Karte ') + (i + 1) + '">' + (up ? c.t : "<span>?</span>") + "</button>"; }).join("") + T('</div><p class="small muted">Züge: ') + moves + "</p>";
    host.querySelectorAll(".mcard").forEach(function (b) {
      b.onclick = function () {
        var i = +b.dataset.i; if (lock || found[cards[i].p] || open.indexOf(i) >= 0) return;
        open.push(i); draw();
        if (open.length === 2) {
          moves++; lock = true;
          setTimeout(function () {
            if (cards[open[0]].p === cards[open[1]].p) found[cards[open[0]].p] = 1;
            open = []; lock = false; draw();
            if (Object.keys(found).length === fs.length) done(moves);
          }, cards[open[0]].p === cards[open[1]].p ? 350 : 1000);
        }
      };
    });
  }
  draw();
}
