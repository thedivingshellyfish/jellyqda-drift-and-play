#!/usr/bin/env node
// jellyqda drift & play · tools/i18n_check.js
// Lists every T("…") / TF("…") text in js/ that has no English version in
// js/core/00-en.js yet, and English entries that no code uses any more.
// Run from the repository root:  node tools/i18n_check.js
"use strict";
var fs = require("fs"), path = require("path"), vm = require("vm");
var ctx = {}; vm.createContext(ctx);
vm.runInContext(fs.readFileSync("js/core/00-en.js", "utf8").replace(/\bvar I18N_EN\b/, "this.I18N_EN"), ctx);
var EN = ctx.I18N_EN, used = {}, missing = [];
function walk(d) {
  fs.readdirSync(d).forEach(function (n) {
    var p = path.join(d, n);
    if (fs.statSync(p).isDirectory()) walk(p); else if (/\.js$/.test(n) && !/^00-(en|sprache)\.js$/.test(n)) scan(p);
  });
}
function scan(p) {
  var src = fs.readFileSync(p, "utf8"), re = /\bTF?\(\s*("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*')/g, m;
  while ((m = re.exec(src))) {
    var s = vm.runInNewContext(m[1]);
    used[s] = true;
    if (!(s in EN)) missing.push(p + ":" + (src.slice(0, m.index).split("\n").length) + "  " + JSON.stringify(s));
  }
}
walk("js");
// texts that are only looked up indirectly, e.g. T(c.t) in js/games/aufzucht.js
// or TF(cond ? "…" : "…") in js/labs/git.js
var indirect = ["Was macht sie?", "Wo wohnt sie?", "Lückentext", "Code-Puzzle", "Freunde", "Öffentlich?",
  "Du hast {1} bearbeitet.", "Du hast {1} bearbeitet (neue Datei)."];
indirect.forEach(function (s) { used[s] = true; if (!(s in EN)) missing.push("(indirect)  " + JSON.stringify(s)); });
var unused = Object.keys(EN).filter(function (k) { return !used[k]; });
console.log(missing.length ? "Without English text (" + missing.length + "):\n  " + missing.join("\n  ") : "All T() texts have an English version.");
if (unused.length) console.log("\nNot used in js/ any more (" + unused.length + "):\n  " + unused.map(function (k) { return JSON.stringify(k); }).join("\n  "));
process.exitCode = missing.length ? 1 : 0;

// ---- English lessons (content/en/lektionen-*.js) against the German ones ----
// Same number of steps (paragraph blocks) and code blocks, the same
// {{src:…}} / {{fn:…}} / [[…]] references, and quizzes with the same
// structure and the same answer positions.
(function () {
  var c = { window: {}, LANG: "de" }; c.window = c; vm.createContext(c);
  ["content/grundlagen.js", "content/jellyqda.js", "content/einfach.js", "content/en/inhalte.js"]
    .concat(fs.readdirSync("content/en").filter(function (n) { return /^lektionen-.*\.js$/.test(n); }).sort().map(function (n) { return "content/en/" + n; }))
    .forEach(function (f) { vm.runInContext(fs.readFileSync(f, "utf8").replace(/^"use strict";/m, ""), c, { filename: f }); });
  var EL = c.JQC_EN_LESSONS, probs = [], done = 0;
  var refs = function (t) { return (t.match(/\{\{[^}]+\}\}|\[\[[^\]]+\]\]/g) || []).sort().join(" | "); };
  var blocks = function (t) { return t.trim().split(/\n\s*\n/).length; };
  var fences = function (t) { return (t.match(/```/g) || []).length; };
  // Number of steps as js/views/lektion-schritte.js forms them: every
  // paragraph starts a step, lists / code / source excerpts join the step
  // before, and a step that is a single paragraph under 90 visible
  // characters is joined with the next one.
  var stepCount = function (t) {
    var steps = [];
    t.trim().split(/\n\s*\n/).forEach(function (b) {
      var isP = !/^(- |```|\{\{)/.test(b.trim());
      if (isP || !steps.length) steps.push([{ p: isP, len: b.replace(/\*\*|==|`/g, "").replace(/\[\[([^\]]+)\]\]/g, "$1").trim().length }]);
      else steps[steps.length - 1].push({ p: false });
    });
    var out = [];
    steps.forEach(function (st) { var prev = out[out.length - 1]; if (prev && prev.length === 1 && prev[0].p && prev[0].len < 90) prev.push.apply(prev, st); else out.push(st); });
    return out.length;
  };
  c.JQC.skills.forEach(function (s) {
    var e = EL[s.id]; if (!e) return; done++;
    var p = function (m) { probs.push(s.id + ": " + m); };
    if (blocks(e.lesson) !== blocks(s.lesson)) p("lesson has " + blocks(e.lesson) + " blocks, German " + blocks(s.lesson));
    if (fences(e.lesson) !== fences(s.lesson)) p("different number of code fences");
    if (stepCount(e.lesson) !== stepCount(s.lesson)) p("the lesson would have " + stepCount(e.lesson) + " steps, German " + stepCount(s.lesson) + " (a paragraph under 90 characters is joined with the next one)");
    if (refs(e.lesson) !== refs(s.lesson)) p("references differ:\n      EN " + refs(e.lesson) + "\n      DE " + refs(s.lesson));
    var qd = s.quiz || [], qe = e.quiz || [];
    if (qd.length !== qe.length) p("quiz has " + qe.length + " questions, German " + qd.length);
    qd.forEach(function (d, i) {
      var x = qe[i]; if (!x) return;
      if ((d.t || "") !== (x.t || "")) p("question " + (i + 1) + ": other type");
      if (!d.t && d.a !== x.a) p("question " + (i + 1) + ": answer position " + x.a + ", German " + d.a);
      if ((d.o || []).length !== (x.o || []).length) p("question " + (i + 1) + ": other number of options");
      if ((d.items || []).length !== (x.items || []).length) p("question " + (i + 1) + ": other number of items");
      if (!!d.code !== !!x.code) p("question " + (i + 1) + ": code missing or extra");
    });
  });
  Object.keys(EL).forEach(function (id) { if (!c.JQC.skills.some(function (s) { return s.id === id; })) probs.push(id + ": no such skill"); });
  console.log("\nEnglish lessons: " + done + " of " + c.JQC.skills.length + " skills" + (probs.length ? ", problems (" + probs.length + "):\n  " + probs.join("\n  ") : ", structure matches the German lessons."));
  if (probs.length) process.exitCode = 1;
})();
