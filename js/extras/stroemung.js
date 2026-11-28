/* ==========================================================================
   jellyqda drift & play  ·  js/extras/stroemung.js
   --------------------------------------------------------------------------
   Tägliche Strömung (Idee 6): Jeden Tag treiben drei Fragen ins Riff. Alle
   bekommen am selben Tag dieselben drei (aus dem Datum berechnet). Wer an
   mehreren Tagen hintereinander mitmacht, bekommt einen Serien-Bonus.

   Stellt bereit: dailyQuestions, dailyStreak, dailyCard, vDaily
   Braucht:       core/06-quiz.js (runQuiz), views/spielwiese-training.js (handQs)
   ========================================================================== */
"use strict";

function dayKey(d) { d = d || new Date(); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); }
// kleiner Zufallsgenerator mit Startwert, damit ein Tag immer dieselben Fragen liefert
function seeded(seed) { return function () { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }; }
function dailyQuestions() {
  var key = dayKey(), rnd = seeded(hashStr(key)), pool = handQs().filter(function (q) { return !q.t || q.t === "in"; });
  var out = [];
  while (out.length < 3 && pool.length) out.push(pool.splice(Math.floor(rnd() * pool.length), 1)[0]);
  return out;
}
function hashStr(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
// Wie viele Tage hintereinander (bis heute oder gestern) wurde die Strömung geschafft?
function dailyStreak() {
  var D2 = S.daily || {}, n = 0, d = new Date();
  if (!D2[dayKey(d)]) d.setDate(d.getDate() - 1);
  while (D2[dayKey(d)]) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
function dailyCard() {
  var done = (S.daily || {})[dayKey()], st = dailyStreak();
  return '<a class="panel daily' + (done ? " done" : "") + '" href="#stroemung"><div class="daily-wave" aria-hidden="true"></div><div style="min-width:0"><div class="eyebrow">Tägliche Strömung</div><b>' + (done ? "Heute geschafft: " + done.ok + " / 3 richtig" : "3 Fragen treiben heute ins Riff") + '</b><div class="small muted">' + (st ? "Serie: " + st + " Tag" + (st > 1 ? "e" : "") + " in Folge" : "Starte heute eine Serie!") + '</div></div><span class="btn small' + (done ? "" : " primary") + '">' + (done ? "Ansehen" : "Los") + "</span></a>";
}
function vDaily() {
  S.daily = S.daily || {};
  var key = dayKey(), done = S.daily[key], st = dailyStreak();
  var el = view('<div class="stack narrow"><div><h1 style="margin:0;font-size:28px">Tägliche Strömung</h1><p class="muted" style="margin:2px 0 0">Jeden Tag drei Fragen. Jede richtige Antwort gibt 5 XP, dazu ein Serien-Bonus von 2 XP pro Tag in Folge (höchstens 20).</p></div>' +
    '<div class="kpis"><div class="kpi"><b>' + st + '</b><span>Tage in Folge</span></div><div class="kpi"><b>' + Object.keys(S.daily).length + "</b><span>Tage insgesamt</span></div></div>" +
    '<section class="panel" id="dq"></section></div>', "spiele");
  var box = el.querySelector("#dq");
  if (done) { box.innerHTML = '<p style="margin:0"><b>Heute schon geschafft: ' + done.ok + " von 3.</b> Morgen treiben neue Fragen herein. Du kannst die heutigen zum Üben trotzdem wiederholen (ohne XP).</p>" + '<button class="btn" type="button" id="again" style="margin-top:10px">Zum Üben wiederholen</button>'; box.querySelector("#again").onclick = function () { runQuiz(box, dailyQuestions(), {}); }; return; }
  runQuiz(box, dailyQuestions(), {
    passText: function () { return ""; },
    onDone: function (sc) {
      var ok = Math.round(sc * 3);
      S.daily[key] = { ok: ok, at: Date.now() };
      var bonus = Math.min(20, dailyStreak() * 2);
      S.train = (S.train || 0) + ok * 5 + bonus; save();
      box.querySelector(".result").insertAdjacentHTML("beforeend", '<p class="check ok">+' + (ok * 5 + bonus) + " XP (davon " + bonus + " Serien-Bonus). Serie: " + dailyStreak() + " Tag(e).</p>");
    }
  });
}
