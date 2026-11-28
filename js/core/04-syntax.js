/* ==========================================================================
   jellyqda drift & play  ·  js/core/04-syntax.js
   --------------------------------------------------------------------------
   Färbt Code (R, JS, CSS, SQL, Bash, YAML) ein. Wörter, die im Erklär-Wörterbuch
   (content/einfach.js) stehen, werden antippbar; Paket-Funktionen werden zu Links.

   Stellt bereit: RULES, langOf, tokens, wordKey, highlightLines, codeBlock
   Braucht:       02-index.js, C.words
   ========================================================================== */
"use strict";

var RULES = {
  r: [["com", "#[^\\n]*"], ["str", "\"(?:\\\\[\\s\\S]|[^\"\\\\])*\"|'(?:\\\\[\\s\\S]|[^'\\\\])*'|`[^`\\n]*`"],
      ["kw", "\\b(?:function|if|else|for|while|repeat|in|next|break|return|TRUE|FALSE|NULL|NA|NA_integer_|NA_character_|NA_real_|Inf|NaN|library|invisible|stop)\\b"],
      ["num", "\\b\\d+(?:\\.\\d+)?(?:[eE][+-]?\\d+)?L?\\b"], ["fn", "(?:[A-Za-z][\\w.]*:::?)?[.A-Za-z_][\\w.]*(?=\\s*\\()"],
      ["op", "<<-|<-|->|%[^%\\n]*%|\\|>|[$@]"]],
  js: [["com", "\\/\\/[^\\n]*|\\/\\*[\\s\\S]*?\\*\\/"], ["str", "\"(?:\\\\[\\s\\S]|[^\"\\\\\\n])*\"|'(?:\\\\[\\s\\S]|[^'\\\\\\n])*'|`(?:\\\\[\\s\\S]|[^`\\\\])*`"],
       ["kw", "\\b(?:var|let|const|function|return|if|else|for|while|new|this|true|false|null|undefined|typeof|try|catch|in|of|break|continue|document|window|Shiny|Math)\\b"],
       ["num", "\\b\\d+(?:\\.\\d+)?\\b"], ["fn", "[A-Za-z_$][\\w$]*(?=\\s*\\()"], ["op", "===|!==|=>|&&|\\|\\|"]],
  css: [["com", "\\/\\*[\\s\\S]*?\\*\\/"], ["str", "\"[^\"\\n]*\"|'[^'\\n]*'"], ["kw", "@[a-z-]+|!important"],
        ["prop", "(?<=[{;]\\s*)-?-?[a-z][a-z-]*(?=\\s*:)"], ["num", "#[0-9a-fA-F]{3,8}\\b|-?\\b\\d*\\.?\\d+(?:px|em|rem|%|s|ms|vh|vw|fr)?\\b"]],
  sql: [["com", "--[^\\n]*"], ["str", "'(?:''|[^'])*'"], ["kw", "\\b(?:SELECT|FROM|WHERE|JOIN|LEFT|INNER|ON|AND|OR|NOT|IN|IS|NULL|AS|ORDER|BY|GROUP|HAVING|LIMIT|INSERT|INTO|VALUES|UPDATE|SET|DELETE|CREATE|TABLE|INDEX|UNIQUE|IF|EXISTS|PRIMARY|KEY|AUTOINCREMENT|INTEGER|TEXT|DEFAULT|REFERENCES|CASCADE|CHECK|WITH|RECURSIVE|UNION|ALTER|ADD|COLUMN|PRAGMA|COUNT|DISTINCT|CASE|WHEN|THEN|ELSE|END|ASC|DESC|IFNULL|COALESCE)\\b", "i"],
        ["num", "\\b\\d+\\b"], ["col", "\\b[a-z]\\w*\\.[a-z_]\\w*\\b"], ["fn", "\\b[a-z_]+(?=\\()"]],
  bash: [["com", "#[^\\n]*"], ["str", "\"[^\"\\n]*\"|'[^'\\n]*'"], ["kw", "\\b(?:git|cd|sudo|apt|Rscript|R)\\b"], ["op", "--?[a-z][a-z-]*"]],
  yaml: [["com", "#[^\\n]*"], ["str", "\"[^\"\\n]*\"|'[^'\\n]*'"], ["prop", "^[ \\t-]*[\\w.-]+(?=:)", "m"]],
  dcf: [["prop", "^[A-Za-z@/.-]+(?=:)", "m"], ["str", "\"[^\"\\n]*\"|'[^'\\n]*'"]]
};
var RX = {};
function rxFor(lang) {
  if (RX[lang]) return RX[lang];
  var rs = RULES[lang]; if (!rs) return null;
  var flags = "g"; rs.forEach(function (r) { if (r[2]) flags += r[2]; });
  flags = flags.split("").filter(function (c, i, a) { return a.indexOf(c) === i; }).join("");
  var re = new RegExp(rs.map(function (r) { return "(" + r[1] + ")"; }).join("|"), flags);
  // Gross-/Kleinschreibung nur für SQL-Schlüsselwörter ignorieren
  return (RX[lang] = { re: re, cls: rs.map(function (r) { return r[0]; }) });
}
function langOf(p) {
  if (/\.[Rr]$/.test(p) || p === "NAMESPACE") return "r";
  if (/\.js$/.test(p)) return "js"; if (/\.css$/.test(p)) return "css";
  if (/\.ya?ml$/.test(p)) return "yaml"; if (/\.(sh|lua)$/.test(p)) return "bash";
  if (/\.sql$/.test(p)) return "sql"; if (p === "DESCRIPTION" || /\.dcf$/.test(p)) return "dcf";
  return "text";
}
function tokens(code, lang) {
  var R = rxFor(lang), out = [];
  if (!R) return [["", code]];
  var re = R.re, last = 0, m; re.lastIndex = 0;
  while ((m = re.exec(code))) {
    if (m[0] === "") { re.lastIndex++; continue; }
    if (m.index > last) out.push(["", code.slice(last, m.index)]);
    for (var g = 1; g < m.length; g++) if (m[g] !== undefined) { out.push([R.cls[g - 1], m[0]]); break; }
    last = m.index + m[0].length;
  }
  if (last < code.length) out.push(["", code.slice(last)]);
  return out;
}
// Welches Wort im Code kann erklärt werden?
function wordKey(p, cls, lang) {
  var W = C.words || {};
  if (cls === "col") return "col:" + p;
  if (cls === "str" || cls === "com" || cls === "num") return null;
  var k = p.replace(/^.*:::?/, "").trim();
  if (lang === "sql" && W[k.toUpperCase()]) return k.toUpperCase();
  if (W[k]) return k;
  return null;
}
// -> Array von HTML-Zeilen
function highlightLines(code, lang, link) {
  var lines = [""], kind = lang === "js" ? "js" : "r";
  tokens(code, lang).forEach(function (t) {
    var parts = t[1].split("\n");
    parts.forEach(function (p, i) {
      if (i > 0) lines.push("");
      if (!p) return;
      var cls = t[0], html = esc(p);
      if (cls === "fn" && link) {
        var nm = p.replace(/^.*:::?/, ""), f = kind === "js" ? FN_JS[nm] : FN_R[nm];
        if (f) { lines[lines.length - 1] += '<a class="k-fn" href="#fn-' + f.id + '" title="' + esc(f.title || f.name) + '">' + html + "</a>"; return; }
      }
      var xk = cls ? wordKey(p, cls, lang) : null;
      lines[lines.length - 1] += cls ? '<span class="k-' + cls + (xk ? ' xw" data-x="' + esc(xk) : "") + '">' + html + "</span>" : html;
    });
  });
  return lines;
}
function codeBlock(o) {
  // o: {code, lang, start, hit:[a,b], cap, link, nums}
  var lines = highlightLines(o.code, o.lang || "text", o.link !== false), st = o.start || 1;
  var nums = o.nums !== false, body;
  if (nums) {
    body = lines.map(function (l, i) {
      var n = st + i, hit = o.hit && n >= o.hit[0] && n <= o.hit[1];
      return '<div class="l' + (hit ? " hit" : "") + '" id="' + (o.idp || "L") + n + '"><span class="n">' + n + '</span><span class="x">' + (l || " ") + "</span></div>";
    }).join("");
  } else body = lines.join("\n");
  return '<div class="code' + (nums ? "" : " plain") + '">' + (o.cap ? '<div class="cap">' + o.cap + "</div>" : "") + "<pre>" + body + "</pre></div>";
}
JQLW.codeBlock = codeBlock; JQLW.highlightLines = highlightLines;
