/* ==========================================================================
   jellyqda drift & play  ·  js/views/skill.js
   --------------------------------------------------------------------------
   Eine Lektion: „Einfach gesagt“, Schritte, Labor, Quiz und Seitenleiste.

   Stellt bereit: vSkill
   Braucht:       core/*, lektion-schritte.js
   ========================================================================== */
"use strict";

function vSkill(id) {
  var s = SK[id]; if (!s) return vTree();
  S.read[id] = 1; touch(); save();
  var st = stateOf(s), b = BR[s.branch], col = brColor(s.branch);
  var reqs = s.req.map(function (r) { return '<a class="chip" href="#skill-' + r + '"><span class="dot" style="background:' + (isPassed(r) ? "var(--good)" : "var(--line2)") + '"></span>' + esc(SK[r].title) + "</a>"; }).join("");
  var nexts = SKILLS.filter(function (x) { return x.req.indexOf(id) >= 0; }).map(function (x) { return '<a class="chip" href="#skill-' + x.id + '">' + esc(x.title) + "</a>"; }).join("");
  var files = (s.files || []).filter(function (p) { return FILESET[p]; }).map(function (p) { return '<a class="chip" href="#datei-' + FILE_SLUG[p] + '">' + (S.files[p] ? "✓ " : "") + esc(p) + "</a>"; }).join("");
  var fns = (s.fns || []).map(fnByName).filter(Boolean).map(function (f) { return '<a class="chip mono" href="#fn-' + f.id + '">' + esc(f.name) + "</a>"; }).join("");
  var status = st === "passed" ? T('<span class="pill ok">bestanden · ') + Math.round(S.passed[id] * 100) + " %</span>" : st === "open" ? T('<span class="pill exp">offen</span>') : T('<span class="pill lock">gesperrt</span>');
  var labBtn = s.lab ? '<a class="btn small" href="#labor-' + s.lab + T('">Labor im Vollbild</a>') : "";
  var el = view(
    '<div class="layout-skill"><div class="stack" style="min-width:0">' +
    '<div class="skillhead"><div class="badge" style="background:' + col + '">' + esc((s.short || s.title).slice(0, 10)) + '</div><div style="flex:1;min-width:0"><div class="eyebrow" style="color:' + col + '">' + esc(b.name) + " · " + s.xp + " XP</div><h1>" + esc(s.title) + '</h1><div class="row" style="margin-top:6px">' + status + "</div></div></div>" +
    (st === "locked" ? T('<div class="panel small" style="border-color:var(--warn)">Dieser Skill ist noch gesperrt. Lesen kannst du ihn schon; das Quiz zählt, sobald die Voraussetzungen bestanden sind.</div>') : "") +
    (simpleS(id).s ? T('<div class="easy"><div class="eyebrow">Einfach gesagt</div><p>') + inline(simpleS(id).s) + "</p>" + (simpleS(id).why ? T("<p><b>Wozu brauchst du das?</b> ") + inline(simpleS(id).why) + "</p>" : "") + "</div>" : "") +
    // English page: the lessons and quizzes are translated step by step; until then they are German.
    (LANG === "en" && !s.en ? '<div class="panel small langnote" lang="en"><b>This lesson and its quiz are still in German.</b> The English version is on its way, skill by skill. Until then, your browser’s translate function helps, and the code, the labs and the games are already in English.</div>' : "") +
    '<article class="panel lesson" id="lesson"' + (LANG === "en" && !s.en ? ' lang="de"' : "") + '></article>' +
    (s.lab ? '<section id="labhost"></section>' : "") +
    '<section class="panel" id="quizbox"><h2 style="margin:0 0 6px;font-size:21px">' + (s.boss ? T("Abschlussprüfung") : "Quiz") + '</h2><p class="muted small" style="margin:0 0 12px">' + (s.boss ? T("Rund 25 Fragen aus allen Skills plus automatisch erzeugte Fragen zu Dateien und Funktionen.") : T("Die Fragen aus der Lektion plus zwei automatisch erzeugte Fragen zu den Dateien dieses Skills. Bestanden ab 80 %.")) + '</p><button class="btn primary" type="button" id="qstart">' + (st === "passed" ? T("Noch einmal prüfen") : T("Quiz starten")) + "</button></section>" +
    "</div><aside>" +
      (reqs ? T('<div class="panel"><div class="eyebrow">Voraussetzungen</div><div class="chips" style="margin-top:8px">') + reqs + "</div></div>" : "") +
      (files ? T('<div class="panel"><div class="eyebrow">Dateien</div><div class="chips" style="margin-top:8px">') + files + "</div></div>" : "") +
      (fns ? T('<div class="panel"><div class="eyebrow">Funktionen</div><div class="chips" style="margin-top:8px">') + fns + "</div></div>" : "") +
      (window.JQGAMES ? JQGAMES.skillEggsHtml(id) : "") +
      (nexts ? T('<div class="panel"><div class="eyebrow">Schaltet frei</div><div class="chips" style="margin-top:8px">') + nexts + "</div></div>" : "") +
      (s.view ? T('<div class="panel"><div class="eyebrow">Passende Ansicht</div><div class="row" style="margin-top:8px"><a class="btn small" href="#') + ({ files: "dateien", bridge: "bruecke", tests: "tests" }[s.view]) + '">' + ({ files: T("Datei-Explorer"), bridge: T("JS↔R-Brücke"), tests: T("Test-Übersicht") }[s.view]) + "</a></div></div>" : "") +
      (labBtn ? T('<div class="panel"><div class="eyebrow">Labor</div><div class="row" style="margin-top:8px">') + labBtn + "</div></div>" : "") +
    "</aside></div>", "baum");
  initSteps(el.querySelector("#lesson"), s);
  if (s.lab && window.JQLABS && JQLABS[s.lab]) JQLABS[s.lab](el.querySelector("#labhost"));
  el.querySelector("#qstart").onclick = function () {
    var host = el.querySelector("#quizbox");
    var go = function () {
      runQuiz(host, skillQuestions(s), {
        regen: function () { return skillQuestions(s); },
        passText: function (sc) { return sc >= 0.8 ? (isOpen(s) ? T("Bestanden!") : T("Gut gemacht. Gezählt wird es, sobald die Voraussetzungen bestanden sind.")) : T("Für „bestanden“ brauchst du 80 %. Lies die markierten Stellen noch einmal."); },
        extra: T('<a class="btn" href="#baum">Zum Skill-Tree</a>'),
        onDone: function (sc, h2) {
          if (!isOpen(s)) return;
          var before = isPassed(id);
          S.passed[id] = Math.max(S.passed[id] || 0, sc); save();
          if (!before && isPassed(id)) {
            toast("+" + s.xp + " XP · " + s.title + T(" bestanden"));
            var unlocked = SKILLS.filter(function (x) { return x.req.indexOf(id) >= 0 && isOpen(x); });
            if (unlocked.length) h2.querySelector(".result").insertAdjacentHTML("beforeend", T('<p style="margin-top:14px">Neu freigeschaltet: ') + unlocked.map(function (x) { return '<a class="chip" href="#skill-' + x.id + '">' + esc(x.title) + "</a>"; }).join(" ") + "</p>");
          }
        }
      });
      host.scrollIntoView({ behavior: "smooth", block: "start" });
    };
    go();
  };
}
