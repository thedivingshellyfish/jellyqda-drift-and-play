/* ==========================================================================
   jellyqda drift & play  ·  js/core/02-index.js
   --------------------------------------------------------------------------
   Baut beim Start Nachschlage-Tabellen: Dateien, Funktionen (mit eindeutiger id),
   Skills, Zweige, Tiefe im Skill-Riff und welche Skills welche Dateien/Funktionen behandeln.

   Stellt bereit: FILES, FILESET, FILE_SLUG, SLUG_FILE, FNS, ID_FN, FN_R, FN_JS, fnByName, SKILLS, SK, BR, brColor, ORDER, FILE_SKILLS, FN_SKILLS, CODE_FILES, R_FILES
   Braucht:       01-helfer.js
   ========================================================================== */
"use strict";

var FILES = D.tree.map(function (x) { return { path: x[0], size: x[1] }; });
var FILESET = {}; FILES.forEach(function (f) { FILESET[f.path] = f; });
var FILE_SLUG = {}, SLUG_FILE = {};
FILES.forEach(function (f) { var s = slug(f.path); FILE_SLUG[f.path] = s; SLUG_FILE[s] = f.path; });
var FNS = D.fns, FN_ID = {}, ID_FN = {}, FN_R = {}, FN_JS = {};
FNS.forEach(function (f) {
  var id = (f.kind === "js" ? "js-" : "") + slug(f.name), k = id, n = 2;
  while (ID_FN[k]) k = id + "-" + (n++);
  f.id = k; ID_FN[k] = f;
  var m = f.kind === "js" ? FN_JS : FN_R; if (!m[f.name]) m[f.name] = f;
});
function fnByName(n) { return FN_R[n] || FN_JS[n]; }
var SKILLS = C.skills, SK = {}; SKILLS.forEach(function (s) { SK[s.id] = s; });
var BR = {}; C.branches.forEach(function (b, i) { b.i = i; BR[b.id] = b; });
function brColor(id) { return "var(--b-" + id + ")"; }
// Tiefe im Baum
function depth(s) { if (s._d != null) return s._d; s._d = 0; s._d = s.req.length ? 1 + Math.max.apply(null, s.req.map(function (r) { return depth(SK[r]); })) : 0; return s._d; }
SKILLS.forEach(depth);
var ORDER = SKILLS.slice().sort(function (a, b) { return a._d - b._d || BR[a.branch].i - BR[b.branch].i; });
// Welche Skills behandeln eine Datei / Funktion?
var FILE_SKILLS = {}, FN_SKILLS = {};
SKILLS.forEach(function (s) {
  (s.files || []).forEach(function (p) { (FILE_SKILLS[p] = FILE_SKILLS[p] || []).push(s.id); });
  (s.fns || []).forEach(function (n) { (FN_SKILLS[n] = FN_SKILLS[n] || []).push(s.id); });
  // Funktionen, die in der Lektion erwähnt werden
  ((s.lesson || "").match(/\[\[([^\]]+)\]\]/g) || []).forEach(function (m) {
    var n = m.slice(2, -2); if (FILESET[n]) { (FILE_SKILLS[n] = FILE_SKILLS[n] || []); if (FILE_SKILLS[n].indexOf(s.id) < 0) FILE_SKILLS[n].push(s.id); }
    else if (fnByName(n)) { FN_SKILLS[n] = FN_SKILLS[n] || []; if (FN_SKILLS[n].indexOf(s.id) < 0) FN_SKILLS[n].push(s.id); }
  });
});
var CODE_FILES = FILES.filter(function (f) { return /^(R\/.*\.R|inst\/app\/www\/(js|css)\/.*)$/.test(f.path); });
var R_FILES = CODE_FILES.filter(function (f) { return /^R\//.test(f.path); });
