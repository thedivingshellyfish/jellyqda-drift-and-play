/* ==========================================================================
   jellyqda drift & play  ·  js/views/start.js
   --------------------------------------------------------------------------
   Reiter „Start“: Begleit-Qualle, nächster Skill, Kacheln und „Dein Riff“
   (ein Sechseck pro Skill).

   Stellt bereit: vStart
   Braucht:       core/*
   ========================================================================== */
"use strict";

function vStart() {
  var x = xp(), L = level(x), nPass = SKILLS.filter(function (s) { return isPassed(s.id); }).length, nx = nextSkill();
  var days = Object.keys(S.days).length, G = window.JQGAMES, hn = G ? G.hungryCount() : 0;
  var grown = G ? Object.keys(S.jelly || {}).filter(function (k) { return S.jelly[k].unlocked; }).length : 0;
  // Fortschritt nach Zweig als Waben: ein Sechseck pro Skill
  var reef = C.branches.map(function (b) {
    var ss = ORDER.filter(function (s) { return s.branch === b.id; }), p = ss.filter(function (s) { return isPassed(s.id); }).length;
    return '<a class="reef-b" href="#baum" style="--c:' + brColor(b.id) + '"><div class="reef-h"><b>' + esc(b.name) + '</b><span>' + p + " / " + ss.length + '</span></div><div class="combs">' +
      ss.map(function (s) { var st = stateOf(s); return '<span class="comb ' + st + (nx && nx.id === s.id ? " next" : "") + '" title="' + esc(s.title + " · " + { passed: T("bestanden"), open: T("offen"), locked: T("gesperrt") }[st]) + '"></span>'; }).join("") + "</div></a>";
  }).join("");
  var el = view(
    '<div class="stack">' +
    '<section class="panel hero">' + buddy(L, x, nPass) +
      T('<div><div class="eyebrow">Stufe ') + L.n + T(" von 7 · ") + esc(L.name) + T("</div><h1>Tauch ab in jellyqda</h1>") +
      T("<p>Deine Qualle wächst mit jedem XP, vom Ei bis zur Tiefsee-Meduse. Tippe sie an!</p>") +
      (nx ? T('<div class="nextcard"><div class="eyebrow">Als Nächstes</div><b>') + esc(nx.title) + '</b><p class="small" style="margin:2px 0 0">' + inline((simpleS(nx.id).s || "")) + "</p></div>" : "") +
      '<div class="row" style="margin-top:14px">' + (nx ? '<a class="btn primary" href="#skill-' + nx.id + T('">Weiterlernen</a>') : "") + T('<a class="btn" href="#baum">Zum Skill-Riff</a></div></div></section>') +
    (window.dailyCard ? dailyCard() : "") +
    '<section class="kpis">' +
      '<div class="kpi"><b>' + x + "</b><span>XP" + (L.next ? T(" · noch ") + L.need + T(" bis ") + esc(L.next) : "") + "</span></div>" +
      '<a class="kpi' + (hn ? " warn" : "") + '" href="#quallen"><b>' + (hn ? hn : grown) + "</b><span>" + (hn ? T("Quallen haben Hunger") : T("Quallen ausgewachsen")) + "</span></a>" +
      '<a class="kpi" href="#dateien"><b>' + filesDone(R_FILES) + "/" + R_FILES.length + T("</b><span>R-Dateien verstanden</span></a>") +
      '<a class="kpi" href="#labore"><b>' + Object.keys(S.labs).length + T("/9</b><span>Labore geschafft</span></a>") +
      '<div class="kpi"><b>' + days + T("</b><span>Lerntage</span></div>") +
    "</section>" +
    T('<section class="panel"><div class="row" style="justify-content:space-between"><h2 style="margin:0;font-size:19px">Dein Riff</h2><span class="small muted">Jede Wabe ist ein Skill. <span class="comb passed sm"></span> bestanden <span class="comb open sm"></span> offen <span class="comb next sm"></span> als Nächstes <span class="comb locked sm"></span> gesperrt</span></div><div class="reef">') + reef + "</div></section>" +
    T('<div class="grid2"><section class="panel"><h2 style="margin:0 0 10px;font-size:19px">Tiefenmesser</h2>') + depthGauge(depthOf(x)) + "</section>" +
    '<section class="panel">' + badgeShelf() + "</section></div>" +
    "</div>", "start");
  wireBuddy(el, L);
}
