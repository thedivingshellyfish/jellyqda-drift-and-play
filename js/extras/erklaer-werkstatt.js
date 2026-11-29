/* ==========================================================================
   jellyqda drift & play  ·  js/extras/erklaer-werkstatt.js
   --------------------------------------------------------------------------
   Erklär-Werkstatt (Idee 4): Du erklärst eine Funktion in eigenen Worten.
   Die App sucht in deinem Text nach Stichwörtern (aus der einfachen
   Beschreibung, den aufgerufenen Funktionen und den Tabellen im Code) und
   zeigt, was schon drin ist und was noch fehlt. Ist die Funktion eine deiner
   Quallen, wächst sie dabei oder wird gefüttert.

   Stellt bereit: explainKeywords, vExplain
   Braucht:       games/* (simpleOf, J, grow, feed), core/*
   ========================================================================== */
"use strict";

var STOP = T("aber alle als also auch auf aus bei beim bis dann das dass dem den der des die dies diese dieser doch durch eine einem einen einer eines etwa für gibt hat ihr ihre ins ist kann mit nach nicht noch nur oder ohne schon sein sich sie sind über und unter vom von vor was weil welche wenn werden wie wird wo zum zur zu ein eines oft wird zwei gerade").split(" ");
function stem(w) { return w.toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss").replace(/[^a-z0-9_.]/g, "").slice(0, 6); }
function explainKeywords(f) {
  var words = (simpleOf(f) + " " + (f.title || "")).split(/[\s,.()„“"':;!?/-]+/).filter(function (w) { return w.length >= 5 && STOP.indexOf(w.toLowerCase()) < 0; });
  var seen = {}, keys = [];
  words.forEach(function (w) { var s = stem(w); if (s.length >= 4 && !seen[s] && keys.length < 6) { seen[s] = 1; keys.push({ label: w, stems: [s] }); } });
  // Tabellen, die im Code vorkommen
  var body = (srcLines(f.file) || []).slice(f.line - 1, f.end).join("\n");
  ["sources", "codes", "codings", "memos", "segments", "events", "cases", "summaries"].forEach(function (t) {
    if (new RegExp("\\b(FROM|INTO|UPDATE|JOIN)\\s+" + t + "\\b", "i").test(body) && keys.length < 8) keys.push({ label: T("Tabelle ") + t, stems: [stem(t)] });
  });
  // die wichtigste aufgerufene Funktion
  var calls = f.calls.filter(function (n) { return n !== ".t" && n !== "qda_con"; }).slice(0, 1);
  calls.forEach(function (n) { keys.push({ label: n, stems: [stem(n.replace(/^\./, "")), stem(simpleOf(fnByName(n)).split(" ")[0])] }); });
  return keys;
}
function scoreExplain(text, keys) {
  var toks = text.split(/[\s,.()„“"':;!?/-]+/).map(stem);
  return keys.map(function (k) { return k.stems.some(function (s) { return toks.some(function (t) { return t && (t.indexOf(s) === 0 || s.indexOf(t) === 0 && t.length >= 4); }); }); });
}
var explainFn = null;
function vExplain(id) {
  S.explain = S.explain || {};
  var pool = Object.keys(S.jelly || {}).map(function (k) { return ID_FN[k]; }).filter(Boolean);
  if (pool.length < 3) pool = pool.concat(FNS.filter(function (f) { return f.exp; }));
  var f = (id && ID_FN[id]) || explainFn || pick(pool, 1)[0]; explainFn = f;
  var keys = explainKeywords(f);
  var el = view(T('<div class="stack narrow"><div><h1 style="margin:0;font-size:28px">Erklär-Werkstatt</h1><p class="muted" style="margin:2px 0 0">Wer etwas erklären kann, hat es verstanden. Erkläre die Funktion in 2–4 Sätzen, so als würdest du es einer Freundin erzählen.</p></div>') +
    '<section class="panel stack" style="gap:10px"><div class="row" style="justify-content:space-between"><div class="row" style="gap:10px">' + jellySvg(f, { size: 44 }) + '<div><code style="font-size:16px">' + esc(f.name) + '</code><div class="small muted">' + esc(f.file) + "</div></div></div>" +
    T('<div class="row"><button class="btn small" type="button" id="other">Andere Funktion</button></div></div>') +
    T('<details><summary class="small">Code ansehen (hilft beim Erklären)</summary>') + codeBlock({ code: (srcLines(f.file) || []).slice(f.line - 1, Math.min(f.end, f.line + 24)).join("\n"), lang: "r", start: f.line }) + "</details>" +
    T('<p class="small" style="margin:0">Hilfsfragen: <b>Was</b> bekommt sie (Argumente)? <b>Was</b> macht sie damit? <b>Was</b> kommt heraus oder wird gespeichert? <b>Welche</b> andere Funktion hilft ihr?</p>') +
    T('<textarea id="ex" rows="5" spellcheck="true" style="font-family:var(--f-body);font-size:15.5px" placeholder="Diese Funktion …" aria-label="Deine Erklärung"></textarea>') +
    T('<div class="row"><button class="btn primary" type="button" id="check">Erklärung prüfen</button><span class="small muted">') + keys.length + T(' Stichwörter versteckt</span></div><div id="res"></div></section></div>'), "spiele");
  el.querySelector("#other").onclick = function () { explainFn = pick(pool.filter(function (g) { return g !== f; }), 1)[0]; vExplain(); };
  el.querySelector("#check").onclick = function () {
    var txt = el.querySelector("#ex").value.trim();
    if (txt.split(/\s+/).length < 6) { el.querySelector("#res").innerHTML = T('<p class="small check no">Schreib bitte mindestens einen ganzen Satz (6 Wörter).</p>'); return; }
    var hit = scoreExplain(txt, keys), n = hit.filter(Boolean).length, sc = keys.length ? n / keys.length : 1;
    var before = S.explain[f.id] || 0; S.explain[f.id] = Math.max(before, sc);
    var xpGain = sc >= before + 0.01 ? Math.round(sc * 10) : 0;
    S.train = (S.train || 0) + xpGain;
    var j = J(f.id), extra = "";
    if (j && sc >= 0.5) { if (!j.unlocked) { grow(f.id, 10); extra = T(" Deine Qualle wächst um 10."); } else { feed(f.id, 30, 0, false); extra = T(" Deine Qualle bekommt +30 Aufmerksamkeit."); } }
    save();
    el.querySelector("#res").innerHTML = '<div class="why"><b class="check ' + (sc >= 0.6 ? "ok" : "no") + '">' + (sc >= 0.8 ? T("Sehr gut erklärt!") : sc >= 0.6 ? T("Gut erklärt!") : sc >= 0.3 ? T("Schon ein Anfang.") : T("Da fehlt noch einiges.")) + "</b> " + n + T(" von ") + keys.length + T(" Stichwörtern gefunden") + (xpGain ? ", +" + xpGain + " XP" : "") + "." + extra + "</div>" +
      '<div class="chips" style="margin-top:8px">' + keys.map(function (k, i) { return '<span class="chip' + (hit[i] ? " on" : "") + '">' + (hit[i] ? "✓ " + esc(k.label) : "? " + (i < 2 || sc >= 0.6 ? esc(k.label) : "…")) + "</span>"; }).join("") + "</div>" +
      T('<details style="margin-top:10px"><summary class="small">Vergleichs-Erklärung zeigen</summary><p style="margin:6px 0 0">') + esc(simpleOf(f)) + (f.calls.length ? T(" Sie nutzt dafür u. a. ") + f.calls.slice(0, 4).map(function (n) { return "<code>" + esc(n) + "</code>"; }).join(", ") + "." : "") + "</p></details>";
  };
}
