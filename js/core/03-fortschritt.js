/* ==========================================================================
   jellyqda drift & play  ·  js/core/03-fortschritt.js
   --------------------------------------------------------------------------
   Der Spielstand S (in localStorage), XP, Stufen der Begleit-Qualle,
   Labor-Belohnungen und die Schnittstelle window.JQLW.api für Labore und Quallen.

   Stellt bereit: S, save, isPassed, isOpen, stateOf, xp, level, LEVELS, updateLevel, markLab, window.JQLW
   Braucht:       02-index.js
   ========================================================================== */
"use strict";

var KEY = "jellyqda-lernwelt-v1";
var S = { passed: {}, read: {}, files: {}, labs: {}, qs: {}, train: 0, days: {} };
try { var raw = localStorage.getItem(KEY); if (raw) S = Object.assign(S, JSON.parse(raw)); } catch (e) {}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {}
  updateLevel();
  if (window.checkBadges) checkBadges();   // neue Muscheln? (js/extras/muscheln.js)
}
function today() { var d = new Date(); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); }
function touch() { S.days[today()] = 1; }
function isPassed(id) { return S.passed[id] != null && S.passed[id] >= 0.8; }
function isOpen(s) { return s.req.every(isPassed); }
function stateOf(s) { return isPassed(s.id) ? "passed" : (isOpen(s) ? "open" : "locked"); }
function xp() {
  var x = 0; SKILLS.forEach(function (s) { if (isPassed(s.id)) x += s.xp; });
  x += Object.keys(S.files).filter(function (p) { return S.files[p]; }).length * 5;
  x += Object.keys(S.labs).length * 15;
  x += Math.min(S.train, 600);
  if (window.JQGAMES) x += JQGAMES.xp();
  return x;
}
var LEVELS = [[0, "Planula"], [100, "Polyp"], [300, "Strobila"], [600, "Ephyra"], [1000, T("Junge Meduse")], [1600, T("Meduse")], [2400, T("Tiefsee-Meduse")]];
function level(x) {
  var i = 0; while (i + 1 < LEVELS.length && x >= LEVELS[i + 1][0]) i++;
  var lo = LEVELS[i][0], hi = LEVELS[i + 1] ? LEVELS[i + 1][0] : lo + 1000;
  return { n: i + 1, name: LEVELS[i][1], frac: Math.min(1, (x - lo) / (hi - lo)), next: LEVELS[i + 1] ? LEVELS[i + 1][1] : null, need: hi - x };
}
function updateLevel() {
  var x = xp(), L = level(x);
  var hb = document.getElementById("hbadge"), hn = window.JQGAMES ? JQGAMES.hungryCount() : 0;
  if (hb) { hb.textContent = hn; hb.hidden = !hn; }
  var hb2 = document.getElementById("hbadge2"); if (hb2) { hb2.textContent = hn; hb2.hidden = !hn; }
  document.getElementById("lvl").innerHTML = T('<span title="Stufe ') + L.n + '"><b>' + esc(L.name) + "</b> · " + x + ' XP' + (window.depthOf ? " · " + depthOf(x) + " m" : "") + '</span><span class="bar"><i style="width:' + Math.round(L.frac * 100) + '%"></i></span>';
}
function markLab(id) { if (!S.labs[id]) { S.labs[id] = 1; touch(); save(); toast(T("Labor geschafft: +15 XP")); } }
window.JQLW = { markLab: markLab, esc: esc, highlight: null, codeBlock: null, toast: toast, data: D };
JQLW.api = { S: function () { return S; }, save: save, view: function (h, t) { return view(h, t); }, esc: esc, inline: function (x) { return inline(x); },
  codeBlock: function (o) { return codeBlock(o); }, highlightLines: function (a, b, c) { return highlightLines(a, b, c); }, fnByName: fnByName, FNS: FNS, ID_FN: ID_FN,
  FILE_SLUG: FILE_SLUG, R_FILES: R_FILES, SKILLS: SKILLS, ORDER: function () { return ORDER; }, SK: SK, stateOf: function (s) { return stateOf(s); }, BR: BR, brColor: brColor, simple: function (id) { return simpleS(id); }, toast: toast, srcLines: function (p) { return srcLines(p); } };
