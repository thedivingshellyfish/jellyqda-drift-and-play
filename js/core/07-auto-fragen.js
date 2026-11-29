/* ==========================================================================
   jellyqda drift & play  ·  js/core/07-auto-fragen.js
   --------------------------------------------------------------------------
   Erzeugt Quizfragen direkt aus dem Code: In welcher Datei? Was macht sie?
   Wen ruft sie auf? Exportiert? Zu welcher Datei gehört dieser Kopfkommentar?

   Stellt bereit: qFileOf, qWhat, qCalls, qExp, qHead, autoForSkill, skillQuestions, bossQuestions
   Braucht:       06-quiz.js
   ========================================================================== */
"use strict";

function rFnsWithTitle() { return FNS.filter(function (f) { return f.kind === "R" && f.title && f.title.length > 12 && f.title.length < 140; }); }
function qFileOf(f) {
  var pool = (f.kind === "js" ? CODE_FILES.filter(function (x) { return /\.js$/.test(x.path); }) : R_FILES).map(function (x) { return x.path; }).filter(function (p) { return p !== f.file; });
  var o = [f.file].concat(pick(pool, 3));
  return { fn: f.id, qid: "auto:file:" + f.id, src: "automatisch", q: T("In welcher Datei ist `") + f.name + T("` definiert?"), o: o.map(function (p) { return "`" + p + "`"; }), a: 0, w: "`" + f.name + T("` steht in [[") + f.file + T("]], Zeile ") + f.line + "." };
}
function qWhat(f) {
  var others = pick(rFnsWithTitle().filter(function (g) { return g.name !== f.name && g.title !== f.title; }), 3);
  return { fn: f.id, qid: "auto:what:" + f.id, src: T("automatisch, Titel aus der roxygen-Doku"), q: T("Was macht `") + f.name + "`?", o: [f.title].concat(others.map(function (g) { return g.title; })), a: 0, w: T("Die anderen Beschreibungen gehören zu ") + others.map(function (g) { return "[[" + g.name + "]]"; }).join(", ") + "." };
}
function qCalls(f) {
  if (!f.calls.length) return null;
  var right = pick(f.calls, 1)[0];
  var pool = FNS.filter(function (g) { return g.kind === f.kind && g.name !== f.name && f.calls.indexOf(g.name) < 0 && (g.by || []).length; }).map(function (g) { return g.name; });
  return { fn: f.id, qid: "auto:calls:" + f.id, src: T("automatisch aus dem Aufruf-Graph"), q: T("Welche dieser Funktionen ruft `") + f.name + T("` direkt auf?"), o: ["`" + right + "`"].concat(pick(pool, 3).map(function (n) { return "`" + n + "`"; })), a: 0, w: "`" + f.name + T("` ruft auf: ") + f.calls.slice(0, 8).map(function (n) { return "[[" + n + "]]"; }).join(", ") + "." };
}
function qExp(f) {
  return { fn: f.id, qid: "auto:exp:" + f.id, src: T("automatisch aus NAMESPACE"), q: T("Ist `") + f.name + T("` für Nutzerinnen und Nutzer exportiert?"), o: [T("Ja, exportiert (steht in NAMESPACE)"), T("Nein, interne Hilfsfunktion")], a: f.exp ? 0 : 1, w: f.exp ? T("Sie hat @export und steht in NAMESPACE.") : T("Kein @export. ") + (f.name[0] === "." ? T("Der Punkt am Anfang verrät es schon.") : "") };
}
function qHead(p) {
  var info = D.info[p]; if (!info || !info.head || info.head.length < 25) return null;
  var b = base(p), txt = info.head.replace(new RegExp(b.replace(/[.]/g, "\\."), "g"), "…").replace(/^…\s*--\s*/, "");
  if (txt.length > 200) txt = txt.slice(0, 197) + "…";
  var same = CODE_FILES.filter(function (x) { return x.path !== p && x.path.split(".").pop() === p.split(".").pop(); }).map(function (x) { return x.path; });
  return { qid: "auto:head:" + p, src: T("automatisch aus dem Kopfkommentar"), q: T("Zu welcher Datei gehört dieser Kopfkommentar?\n\n„") + txt + "“", o: [p].concat(pick(same, 3)).map(function (x) { return "`" + x + "`"; }), a: 0, w: T("Das ist der Kopf von [[") + p + "]]." };
}
function autoForSkill(s, n) {
  var fs = (s.fns || []).map(fnByName).filter(Boolean);
  (s.files || []).forEach(function (p) { (D.info[p] && D.info[p].fns || []).forEach(function (nm) { var f = FN_R[nm] || FN_JS[nm]; if (f && f.file === p && fs.indexOf(f) < 0) fs.push(f); }); });
  var qs = [];
  shuffle(fs).forEach(function (f) {
    if (qs.length >= n) return;
    var c = [qFileOf(f), f.title && f.kind === "R" && f.title.length < 140 ? qWhat(f) : null, qCalls(f)].filter(Boolean);
    qs.push(pick(c, 1)[0]);
  });
  return qs;
}
function skillQuestions(s) {
  if (s.boss) return bossQuestions();
  var qs = (s.quiz || []).map(function (q, k) { return Object.assign({ qid: s.id + "#" + k }, q); });
  return shuffle(qs).concat(autoForSkill(s, 2));
}
function bossQuestions() {
  var all = [];
  SKILLS.forEach(function (s) { (s.quiz || []).forEach(function (q, k) { all.push(Object.assign({ qid: s.id + "#" + k, src: s.title }, q)); }); });
  var mixed = pick(all, 18);
  var fs = pick(FNS.filter(function (f) { return f.kind === "R"; }), 12), auto = [];
  fs.forEach(function (f, k) { var q = [qFileOf, qCalls, qExp, qWhat][k % 4](f); if (q && auto.length < 6) auto.push(q); });
  var hq = pick(R_FILES, 2).map(function (f) { return qHead(f.path); }).filter(Boolean);
  return shuffle(mixed.concat(auto, hq));
}
