#!/usr/bin/env node
// Checks the bug hunt (js/extras/bug-jagd.js) against data/jq-data.js:
// every case needs its original text ("find") in the jellyqda source.
// A case whose text is gone is skipped by the app, so it is reported here
// (as a GitHub warning in CI). Exit code 1 if a case is missing.
// Usage: node tools/bug_check.js
const fs = require("fs"), path = require("path");
const root = path.join(__dirname, "..");
const window = {};
new Function("window", fs.readFileSync(path.join(root, "data/jq-data.js"), "utf8"))(window);
const T = (x) => x;
const code = fs.readFileSync(path.join(root, "js/extras/bug-jagd.js"), "utf8");
const BUGS = eval(code.match(/var BUGS = (\[[\s\S]*?\n\]);/)[1]);
let missing = 0;
for (const b of BUGS) {
  if (!(window.JQ.src[b.file] || "").includes(b.find)) {
    missing++;
    console.log(`::warning file=js/extras/bug-jagd.js::bug hunt: "${b.find}" no longer in ${b.file} (jellyqda ${window.JQ.meta.version})`);
  }
}
console.log(`bug hunt: ${BUGS.length - missing} of ${BUGS.length} cases found in jellyqda ${window.JQ.meta.version}`);
process.exit(missing ? 1 : 0);
