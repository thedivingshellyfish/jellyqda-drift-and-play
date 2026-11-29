/* ==========================================================================
   jellyqda drift & play  ·  js/games/00-zustand.js
   --------------------------------------------------------------------------
   Die Quallen-Mechanik: Jede R-Funktion ist eine Qualle.
   Ei → Polyp → Ephyra → Jungqualle → Meduse (Wachstum 0–100), danach braucht sie
   Aufmerksamkeit (sinkt um 1,5 % pro Stunde). Brutkasten: 5 Plätze.

   Stellt bereit: G (= window.JQGAMES), A, hash, J, stageOf, attention, mood, hatch, grow, feed, nursery, unlocked, hungry, STAGES, NURSERY
   Braucht:       core/* (zur Laufzeit über window.JQLW.api)
   ========================================================================== */
"use strict";

var G = window.JQGAMES = {};
function A() { return window.JQLW.api; }
function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }

var NURSERY = 5, DECAY_PER_HOUR = 1.5;
var STAGES = [T("Ei"), "Polyp", "Ephyra", T("Jungqualle"), T("Meduse")];
function J(id) { var S = A().S(); S.jelly = S.jelly || {}; return S.jelly[id]; }
function stageOf(j) { if (!j) return -1; if (j.unlocked) return 4; return j.g < 20 ? 0 : j.g < 50 ? 1 : j.g < 80 ? 2 : 3; }
function attention(j) { if (!j || !j.unlocked) return null; var h = (Date.now() - j.attAt) / 36e5; return Math.max(0, Math.min(100, j.att - h * DECAY_PER_HOUR)); }
function mood(j) { var a = attention(j); if (a == null) return j ? "baby" : "egg"; return a >= 70 ? "strahlend" : a >= 40 ? "zufrieden" : a >= 15 ? "hungrig" : "blass"; }
function rFns() { return A().FNS.filter(function (f) { return f.kind === "R"; }); }
function allJ() { var S = A().S(); return S.jelly || {}; }
function nursery() { var o = allJ(); return Object.keys(o).filter(function (k) { return !o[k].unlocked; }); }
function unlocked() { var o = allJ(); return Object.keys(o).filter(function (k) { return o[k].unlocked; }); }
function hungry() { var o = allJ(); return Object.keys(o).filter(function (k) { return o[k].unlocked && attention(o[k]) < 40; }); }
G.hungryCount = function () { return hungry().length; };
G.xp = function () { var o = allJ(), x = 0; Object.keys(o).forEach(function (k) { if (o[k].unlocked) x += 20; x += (o[k].xp || 0); }); return x; };
function hatch(id) {
  var S = A().S(); S.jelly = S.jelly || {};
  if (S.jelly[id]) return true;
  if (nursery().length >= NURSERY) { A().toast(T("Der Brutkasten ist voll (") + NURSERY + T(" Plätze). Zieh erst eine Qualle groß.")); return false; }
  S.jelly[id] = { g: 0, born: Date.now(), unlocked: null, att: 0, attAt: Date.now(), fed: 0, typed: 0, xp: 0 };
  A().save(); return true;
}
function grow(id, n) {
  var j = J(id); if (!j || j.unlocked || n <= 0) return null;
  var before = stageOf(j);
  j.g = Math.min(100, j.g + n);
  var msg = null;
  if (j.g >= 100) { j.unlocked = Date.now(); j.att = 80; j.attAt = Date.now(); msg = "freigeschaltet"; }
  else if (stageOf(j) > before) msg = STAGES[stageOf(j)];
  A().save();
  return msg;
}
G.grow = function (id, n) { var m = grow(id, n); if (m) A().toast(m === "freigeschaltet" ? T("Qualle ") + A().ID_FN[id].name + T(" ist ausgewachsen!") : T("Qualle ") + A().ID_FN[id].name + T(" ist jetzt ") + m + "."); };
function feed(id, amount, xp, typed) {
  var j = J(id); if (!j) return;
  j.att = Math.min(100, attention(j) + amount); j.attAt = Date.now(); j.fed = (j.fed || 0) + 1; if (typed) j.typed = (j.typed || 0) + 1; j.xp = (j.xp || 0) + xp;
  A().save();
}
