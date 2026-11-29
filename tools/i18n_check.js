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
