/* ==========================================================================
   jellyqda drift & play  ·  js/games/aufzucht.js
   --------------------------------------------------------------------------
   Eine Aufzucht-Runde: Erklärung vorweg, 5 Minispiele mit „So geht's“,
   Hinweise auf passenden Skill und Training, Zusammenfassung am Ende.

   Stellt bereit: raiseChallenges, roundIntro, runRound, skillLink, TRAIN_NAMES
   Braucht:       core/* (zur Laufzeit über window.JQLW.api)
   ========================================================================== */
"use strict";

function raiseChallenges(f) {
  var fs = rFns().filter(function (g) { return g.name !== f.name; }), ch = [];
  var others = pick(fs.filter(function (g) { return simpleOf(g) !== simpleOf(f); }), 3);
  ch.push({ t: "Was macht sie?", pts: 15, train: "was", how: T("Wähle die Beschreibung, die zu dieser Funktion passt. Tipp: Der Name verrät oft viel. `qda_code_add` heißt „Code hinzufügen“, `qda_memos` „Memos (auflisten)“. Ein Punkt am Anfang (`.snap`) bedeutet: interne Hilfsfunktion."), q: { q: T("Was macht `") + f.name + "`?", o: [simpleOf(f)].concat(others.map(simpleOf)), a: 0, w: "`" + f.name + "`: " + simpleOf(f) } });
  var files = pick(A().R_FILES.map(function (x) { return x.path; }).filter(function (p) { return p !== f.file; }), 3);
  ch.push({ t: "Wo wohnt sie?", pts: 10, train: "datei", how: T("Jede Funktion steht in genau einer Datei im Ordner R/. Die Dateinamen verraten das Thema: Alles rund um Codes steht in `codes.R`, Markierungen in `coding.R`, Hilfsfunktionen oft in `utils.R`."), q: { q: TF("In welcher Datei wohnt `{1}`?", f.name), o: [f.file].concat(files).map(function (p) { return "`" + p + "`"; }), a: 0, w: T("Sie steht in [[") + f.file + T("]], Zeile ") + f.line + "." } });
  var gap = makeGap(f); if (gap) ch.push({ t: "Lückentext", pts: 20, train: "luecke", how: T("Ein Ausschnitt aus dem echten Code dieser Funktion, ein Wort fehlt (____). Lies die Zeilen davor und danach: Was soll hier passieren? Tippe im Code auf unterstrichene Wörter, um sie erklärt zu bekommen."), q: gap });
  if (codeLines(f).length >= 3) ch.push({ t: "Code-Puzzle", pts: 25, parsons: true, train: null, how: T("Die ersten Codezeilen der Funktion sind gemischt. Tippe sie in der richtigen Reihenfolge an. Hilfen: Die erste Zeile enthält immer `<- function(`. Eine Zeile mit `{` am Ende öffnet einen Block, die eingerückten Zeilen darunter gehören hinein. Prüfungen mit `stop(` kommen meist früh. Wer mag, tippt die Zeilen ab und bekommt Bonus-Wachstum.") });
  if (f.calls.length) {
    var right = pick(f.calls, 1)[0], wrong = pick(fs.filter(function (g) { return f.calls.indexOf(g.name) < 0 && g.by.length; }).map(function (g) { return g.name; }), 3);
    ch.push({ t: "Freunde", pts: 15, train: "graph", how: T("Funktionen rufen andere Funktionen auf, so wie ein Rezept ein anderes Rezept benutzt. Gesucht ist eine, die im Code dieser Funktion vorkommt: ein Name mit Klammer dahinter, z. B. `qda_con()`. Schau unten unter „Ihren ganzen Code ansehen“ nach."), q: { q: T("Welche Funktion ruft `") + f.name + T("` selbst auf?"), o: [right].concat(wrong).map(function (n) { return "`" + n + "`"; }), a: 0, w: "`" + f.name + T("` ruft auf: ") + f.calls.map(function (n) { return "[[" + n + "]]"; }).join(", ") } });
  } else ch.push({ t: "Öffentlich?", pts: 15, train: "export", how: T("Exportierte Funktionen kannst du in R direkt aufrufen (alle `qda_…`). Interne Hilfsfunktionen beginnen meist mit einem Punkt und sind nur für das Paket selbst gedacht."), q: { q: T("Können Nutzerinnen `") + f.name + T("` direkt aufrufen (exportiert)?"), o: [T("Ja, sie ist exportiert"), T("Nein, sie ist intern")], a: f.exp ? 0 : 1, w: f.exp ? T("Sie steht in NAMESPACE.") : T("Kein @export.") + (f.name[0] === "." ? T(" Der Punkt am Anfang verrät es.") : "") } });
  return ch;
}
var TRAIN_NAMES = { was: T("Was macht diese Funktion?"), datei: T("Datei-Detektiv"), luecke: T("Lückentext im Code"), graph: T("Aufruf-Ketten"), export: T("Exportiert oder intern?") };
function skillLink(f) {
  var api = A(), sid = skillOf(f); if (!sid) return "";
  var s = api.SK[sid], st = api.stateOf(s);
  return '<a href="#skill-' + sid + '">' + esc(s.title) + "</a> (" + { passed: T("bestanden"), open: T("offen"), locked: T("noch gesperrt, lesen geht trotzdem") }[st] + ")";
}
function roundIntro(host, f, ch, go) {
  var j = J(f.id), need = 100 - Math.round(j.g), max = ch.reduce(function (a, c) { return a + c.pts; }, 0), sl = skillLink(f);
  host.innerHTML = T('<h2 style="margin:0 0 4px;font-size:21px">So läuft eine Aufzucht-Runde</h2>') +
    T('<p style="margin:0">Deine Qualle <code>') + esc(f.name) + T("</code> ist gerade ein <b>") + STAGES[stageOf(j)] + T("</b> mit ") + Math.round(j.g) + T(" von 100 Wachstum. Bis zur ausgewachsenen Meduse fehlen noch <b>") + need + T("</b>. Diese Runde bringt höchstens <b>") + max + T("</b> (mit Tipp-Bonus etwas mehr). Meistens brauchst du also zwei Runden.</p>") +
    '<ol class="gamelist">' + ch.map(function (c) { return "<li><span><b>" + esc(T(c.t)) + "</b> · " + esc({ "Was macht sie?": T("die passende Beschreibung wählen"), "Wo wohnt sie?": T("die richtige Datei finden"), "Lückentext": T("ein fehlendes Wort im Code ergänzen"), "Code-Puzzle": T("Codezeilen ordnen oder abtippen"), "Freunde": T("eine aufgerufene Funktion erkennen"), "Öffentlich?": T("exportiert oder intern?") }[c.t] || "") + '</span><span class="pill exp">+' + c.pts + "</span></li>"; }).join("") + "</ol>" +
    T('<div class="prep"><div><b>Gut vorbereitet?</b><p class="small" style="margin:4px 0 0">') + (sl ? T("Diese Funktion gehört zum Skill ") + sl + T(". Wenn du die Lektion gelesen hast, fallen die Antworten leichter.") : T("Diese Funktion gehört zu keinem eigenen Skill. Schau dir unten ihren Code an.")) + T(" Unten auf dieser Seite kannst du auch ihren ganzen Code aufklappen.</p></div>") +
    T('<div><b>Üben im Training</b><p class="small" style="margin:4px 0 6px">Passende Trainings-Modi (Spielwiese → Training):</p><div class="chips">') + ["was", "datei", "luecke", "graph"].map(function (k) { return '<a class="chip" href="#training-' + k + '">' + esc(TRAIN_NAMES[k]) + "</a>"; }).join("") + "</div></div></div>" +
    T('<p class="small muted" style="margin:0 0 12px">Falsche Antworten kosten nichts, sie geben nur kein Wachstum. Nach jeder Antwort siehst du die Erklärung.</p><button class="btn primary" type="button" id="rgo">Los geht\'s</button>');
  host.querySelector("#rgo").onclick = go; host.querySelector("#rgo").focus();
}
function runRound(host, f, onEnd) {
  var ch = raiseChallenges(f), i = 0, gained = 0, res = [];
  function prog() { return '<div class="prog">' + ch.map(function (_, k) { return "<i class='" + (k < res.length ? (res[k] ? "ok" : "no") : k === i ? "cur" : "") + "'></i>"; }).join("") + "</div>"; }
  function next() {
    if (i >= ch.length) return finish();
    var c = ch[i];
    host.innerHTML = '<div class="quiz">' + prog() + T('<div class="row" style="justify-content:space-between"><div class="eyebrow">Minispiel ') + (i + 1) + T(" von ") + ch.length + " · " + esc(T(c.t)) + '</div><span class="pill exp">+' + c.pts + T(' Wachstum</span></div>') + (c.how ? T('<div class="raise-how"><b>So geht\'s:</b> ') + A().inline(c.how) + "</div>" : "") + '<div id="gm" style="margin-top:10px"></div></div>';
    var gm = host.querySelector("#gm");
    var after = function (ok, why, mode, target) {
      var bonus = ok && mode === "type" ? 10 : ok && mode === "head" ? 20 : 0, pts = ok ? c.pts + bonus : 0;
      res.push(!!ok); gained += pts;
      var hint = ok ? "" : T('<p class="raise-hint">Zum Nachlesen: ') + (skillLink(f) || "<a href=\"#fn-" + f.id + T("\">die Funktion im Code-Atlas</a>")) + (c.train ? T(' · Üben: <a href="#training-') + c.train + '">' + esc(TRAIN_NAMES[c.train]) + "</a>" : "") + "</p>";
      var m = pts ? grow(f.id, pts) : null;
      var box = gm.querySelector(".fb") || gm.appendChild(document.createElement("div"));
      box.innerHTML = '<div class="why"><b class="check ' + (ok ? "ok" : "no") + '">' + (ok ? T("Richtig! +") + pts + T(" Wachstum") + (bonus ? T(" (inkl. ") + bonus + T(" Tipp-Bonus)") : "") : T("Nicht ganz, diesmal kein Wachstum.")) + "</b> " + (why && why.indexOf("\n") < 0 ? A().inline(why) : esc(why || "")) + "</div>" + (target && !ok ? cb(target.join("\n")) : "") + hint +
        (m ? '<p class="check ok">' + (m === "freigeschaltet" ? T("Deine Qualle ist ausgewachsen! 🎉") : T("Deine Qualle ist jetzt eine ") + m + ".") + "</p>" : "") +
        '<div class="row" style="margin-top:10px"><button class="btn primary" type="button" data-n>' + (i + 1 < ch.length && !J(f.id).unlocked ? T("Nächstes Minispiel") : T("Fertig")) + "</button></div>";
      var b = box.querySelector("[data-n]"); b.focus();
      b.onclick = function () { i++; if (J(f.id).unlocked) i = ch.length; next(); };
      if (onEnd.tick) onEnd.tick();
    };
    if (c.parsons) gameParsons(gm, f, function (ok, why, mode, target) { if (ok === null) { res.push(true); i++; return next(); } after(ok, why, mode, target); });
    else gameMC(gm, c.q, after);
  }
  function finish() {
    var j = J(f.id);
    var wrongT = ch.filter(function (c, k) { return res[k] === false && c.train; });
    host.innerHTML = '<div class="result"><b class="big">+' + gained + T("</b><p>Wachstum in dieser Runde (") + res.filter(Boolean).length + T(" von ") + res.length + T(" richtig). ") + (j.unlocked ? T("Die Qualle ist ausgewachsen und schwimmt jetzt im Aquarium. Vergiss nicht, sie zu füttern!") : T("Noch ") + Math.round(100 - j.g) + T(" bis zur ausgewachsenen Meduse. Eine weitere Runde hilft.")) + "</p>" +
      (wrongT.length ? T('<p class="small">Das war knifflig? Übe gezielt: ') + wrongT.map(function (c) { return '<a class="chip" href="#training-' + c.train + '">' + esc(TRAIN_NAMES[c.train]) + "</a>"; }).join(" ") + (skillLink(f) ? T(" oder lies den Skill ") + skillLink(f) + "." : "") + "</p>" : "") + "</div>";
    onEnd(gained);
  }
  roundIntro(host, f, ch, next);
}
