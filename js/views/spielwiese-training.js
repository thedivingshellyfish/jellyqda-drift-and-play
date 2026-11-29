/* ==========================================================================
   jellyqda drift & play  ·  js/views/spielwiese-training.js
   --------------------------------------------------------------------------
   Spielwiese → Training: Runden mit 10 Fragen in sechs Modi; falsch beantwortete
   Fragen kommen öfter.

   Stellt bereit: MODES, handQs, weighted, vTraining
   Braucht:       core/*
   ========================================================================== */
"use strict";

// Hand-written questions from the lessons. On the English page only those of
// skills whose lesson is already translated (s.en); the others are German.
function handQs(filter) {
  var all = [];
  SKILLS.forEach(function (s) { if (filter && !filter(s)) return; if (LANG === "en" && !s.en) return; (s.quiz || []).forEach(function (q, k) { all.push(Object.assign({ qid: s.id + "#" + k, src: s.title }, q)); }); });
  return all;
}
function weighted(qs, n) {
  // falsch beantwortete und lange nicht gesehene Fragen zuerst
  var now = Date.now();
  return qs.map(function (q) { var st = S.qs[q.qid]; var w = !st ? 2 : (st.lastOk ? 0.6 : 3) + Math.min(2, (now - st.last) / 864e5 / 3); return { q: q, w: w * (0.5 + Math.random()) }; })
    .sort(function (a, b) { return b.w - a.w; }).slice(0, n).map(function (x) { return x.q; });
}
var MODES = [
  ["mix", T("Gemischte Wiederholung"), T("Fragen aus bestandenen und gelesenen Skills, falsch beantwortete kommen öfter."), function () { var q = handQs(function (s) { return isPassed(s.id) || S.read[s.id]; }); if (q.length < 10) q = handQs(); if (q.length < 10) q = q.concat(autoQs(10 - q.length)); return weighted(q, 10); }],
  ["datei", T("Datei-Detektiv"), T("Kopfkommentare und Funktionen der richtigen Datei zuordnen."), function () { var q = pick(R_FILES, 5).map(function (f) { return qHead(f.path); }).filter(Boolean); pick(FNS.filter(function (f) { return f.kind === "R"; }), 10).forEach(function (f) { if (q.length < 10) q.push(qFileOf(f)); }); return shuffle(q); }],
  ["was", T("Was macht diese Funktion?"), T("Funktionsname und roxygen-Titel zusammenbringen."), function () { return pick(rFnsWithTitle(), 10).map(qWhat); }],
  ["graph", T("Aufruf-Ketten"), T("Wer ruft wen? Fragen aus dem automatisch gelesenen Aufruf-Graph."), function () { return pick(FNS.filter(function (f) { return f.kind === "R" && f.calls.length >= 2; }), 10).map(qCalls).filter(Boolean); }],
  ["luecke", T("Lückentext im Code"), T("Ein Wort fehlt im echten jellyqda-Code. Welches?"), function () { var out = []; shuffle(FNS.filter(function (f) { return f.kind === "R"; })).some(function (f) { var q = JQGAMES.makeGap(f); if (q) out.push(Object.assign({ qid: "auto:gap:" + f.id, fn: f.id, src: T("Code von ") + f.name }, q)); return out.length >= 10; }); return out; }],
  ["export", T("Exportiert oder intern?"), T("Welche Funktionen sind für Nutzer gedacht?"), function () { return pick(FNS.filter(function (f) { return f.kind === "R"; }), 10).map(qExp); }],
  ["grund", T("Nur Grundlagen"), T("Git, R, SQL, HTML/CSS, JavaScript, Regex und Shiny."), function () { return weighted(handQs(function (s) { return s.branch === "grund"; }), 10); }]
];
// Automatic questions (function titles, exports), English on the English page.
// Fill-up for "mixed review" and the daily current while few lessons are translated.
function autoQs(n, rnd) {
  rnd = rnd || Math.random;
  var fs = rFnsWithTitle(), all = FNS.filter(function (f) { return f.kind === "R"; }), out = [];
  for (var i = 0; i < n && fs.length; i++) out.push(i % 3 === 2 ? qExp(all[Math.floor(rnd() * all.length)]) : qWhat(fs[Math.floor(rnd() * fs.length)]));
  return out.filter(Boolean);
}
function vTraining(autoMode) {
  var st = Object.keys(S.qs).length, wrong = Object.keys(S.qs).filter(function (k) { return S.qs[k].lastOk === false; }).length;
  var el = view(T('<div class="stack"><div><h1 style="margin:0;font-size:28px">Training</h1><p class="muted" style="margin:2px 0 0">Runden mit 10 Fragen. Jede richtige Antwort gibt 1 XP. ') + st + T(" Fragen schon gesehen, ") + wrong + T(' davon zuletzt falsch.</p></div><div class="grid3" id="modes">') +
    MODES.filter(function (m) { return m[0] !== "grund" || handQs(function (s) { return s.branch === "grund"; }).length; }).map(function (m) { return '<button type="button" class="panel" data-m="' + m[0] + '" style="text-align:left;cursor:pointer"><b style="font-family:var(--f-display);font-size:17px">' + esc(m[1]) + '</b><p class="small muted" style="margin:6px 0 0">' + esc(m[2]) + "</p></button>"; }).join("") + '</div><section class="panel" id="trainbox" hidden></section></div>', "training");
  el.querySelectorAll("[data-m]").forEach(function (b) {
    b.onclick = function () {
      var m = MODES.filter(function (x) { return x[0] === b.dataset.m; })[0], box = el.querySelector("#trainbox");
      box.hidden = false;
      runQuiz(box, m[3](), { regen: m[3], passText: function () { return ""; }, onDone: function (sc, hst) { var n = Math.round(sc * hst.querySelectorAll(".prog i").length); S.train += n; save(); toast("+" + n + T(" XP Training")); } });
      box.scrollIntoView({ behavior: "smooth", block: "start" });
    };
  });
  if (autoMode) { var ab = el.querySelector('[data-m="' + autoMode + '"]'); if (ab) { ab.classList.add("on-mode"); ab.click(); } }
}
