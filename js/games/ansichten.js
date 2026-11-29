/* ==========================================================================
   jellyqda drift & play  ·  js/games/ansichten.js
   --------------------------------------------------------------------------
   Die Quallen-Reiter: Aquarium, Brutkasten, Eier (nach Skill und Schwierigkeit)
   und die Seite einer einzelnen Qualle.

   Stellt bereit: G.vAquarium, G.vNursery, G.vEggs, G.vJelly, skillOf, difficulty
   Braucht:       core/* (zur Laufzeit über window.JQLW.api)
   ========================================================================== */
"use strict";

var eggQuery = "", eggSort = "skill";
function bar(v, col) { return '<div class="meter" style="height:6px"><i style="width:' + Math.round(v) + "%;background:" + col + '"></i></div>'; }
// Schwierigkeit eines Eis: kurze Funktionen mit wenigen Aufrufen und einfacher Beschreibung sind leicht
function difficulty(f) { return (f.end - f.line + 1) + 3 * f.calls.length - (f.exp ? 6 : 0) - ((window.JQC.fnSimple || {})[f.name] ? 6 : 0); }
function level3(f) { var d = difficulty(f); return d < 22 ? 1 : d < 50 ? 2 : 3; }
function pips(f) { var n = level3(f); return '<span class="pips" title="' + ["", "leicht", "mittel", "schwer"][n] + '">' + [1, 2, 3].map(function (k) { return "<i class='" + (k <= n ? "on" : "") + "'></i>"; }).join("") + '<span class="sr">' + ["", "leicht", "mittel", "schwer"][n] + "</span></span>"; }
// Zu welchem Skill gehört eine Funktion? Erst ausdrücklich genannt, sonst über ihre Datei.
var SKILL_OF = null;
function skillOf(f) {
  if (!SKILL_OF) {
    SKILL_OF = {}; var ord = A().ORDER();
    ord.forEach(function (s) { (s.fns || []).forEach(function (n) { var g = A().fnByName(n); if (g && g.kind === "R" && !SKILL_OF[g.id]) SKILL_OF[g.id] = s.id; }); });
    ord.forEach(function (s) { (s.files || []).forEach(function (p) { rFns().forEach(function (g) { if (g.file === p && !SKILL_OF[g.id]) SKILL_OF[g.id] = s.id; }); }); });
  }
  return SKILL_OF[f.id] || null;
}
G.eggsOfSkill = function (sid) { return rFns().filter(function (f) { return skillOf(f) === sid; }).sort(function (a, b) { return difficulty(a) - difficulty(b); }); };
G.nurseryCount = function () { return nursery().length; };
G.skillEggsHtml = function (sid) {
  var fs = G.eggsOfSkill(sid); if (!fs.length) return "";
  return T('<div class="panel"><div class="eyebrow">Quallen dieses Skills (') + fs.length + ')</div><div class="eggrow">' + fs.slice(0, 12).map(function (f) { var j = J(f.id); return '<a href="#qualle-' + f.id + '" title="' + esc(f.name + " · " + (j ? (j.unlocked ? "ausgewachsen" : STAGES[stageOf(j)]) : T("Ei"))) + '">' + jellySvg(f, { size: 34 }) + "</a>"; }).join("") + "</div>" + (fs.length > 12 ? T('<a class="small" href="#eier">alle ansehen</a>') : "") + "</div>";
};
function card(f, opts) {
  opts = opts || {};
  var j = J(f.id), st = stageOf(j), md = mood(j), a = attention(j), sid = skillOf(f);
  var sub = !j ? T("Ei") : !j.unlocked ? STAGES[st] + " · " + Math.round(j.g) + "/100" : md + " · " + Math.round(a) + " %";
  return '<a class="jcard mood-' + md + '" href="#qualle-' + f.id + '">' + jellySvg(f, { size: 58 }) + '<span class="jn">' + esc(f.name) + "</span>" +
    (!j ? '<span class="small">' + esc(simpleOf(f)).slice(0, 70) + "</span>" : "") +
    '<span class="row" style="gap:6px;justify-content:center"><span class="small muted">' + esc(sub) + "</span>" + (!j ? pips(f) : "") + "</span>" +
    (opts.skill && sid ? '<span class="chip" style="font-size:11.5px"><span class="dot" style="background:' + A().brColor(A().SK[sid].branch) + '"></span>' + esc(A().SK[sid].short || A().SK[sid].title) + "</span>" : "") +
    (j ? bar(j.unlocked ? a : j.g, j.unlocked ? (a < 40 ? "var(--bad)" : "var(--good)") : "var(--accent)") : "") + "</a>";
}
function tank(ids, big) {
  var fs = ids.map(function (id) { return A().ID_FN[id]; }).filter(Boolean).slice(0, 30);
  if (!fs.length) return '<div class="tank' + (big ? " big" : "") + T('"><p class="tank-empty">Das Aquarium ist noch leer.<br>Hol dir ein Ei, brüte es aus und zieh deine erste Qualle groß.</p></div>');
  return '<div class="tank' + (big ? " big" : "") + T('" aria-label="Aquarium">') + fs.map(function (f, i) {
    // gleichmäßig verteilen (goldener Schnitt), damit sich keine Quallen verdecken
    var h = hash(f.name), x = 3 + ((i * 61.8 + (h % 9)) % 84), y = 4 + ((i * 38.2 + ((h >> 8) % 11)) % 58), d = 6 + (h % 5);
    return '<a class="swim" href="#qualle-' + f.id + '" title="' + esc(f.name) + '" style="left:' + x + "%;top:" + y + "%;animation-duration:" + d + "s;animation-delay:-" + (h % 7) + 's">' + jellySvg(f, { size: big ? 64 : 54 }) + "<span>" + esc(f.name) + "</span></a>";
  }).join("") + '<i class="bub" style="left:12%"></i><i class="bub" style="left:47%;animation-delay:-2s"></i><i class="bub" style="left:81%;animation-delay:-4s"></i></div>';
}
function recommended() {
  var api = A(), S = api.S(), want = {};
  api.SKILLS.forEach(function (s) { if (S.read[s.id] || S.passed[s.id] != null) (s.fns || []).forEach(function (n) { var f = api.fnByName(n); if (f && f.kind === "R") want[f.id] = 1; }); });
  ["qda_open", "qda_import", "qda_code_add", "qda_code", "qda_codings", "qda_undo"].forEach(function (n) { var f = api.fnByName(n); if (f) want[f.id] = 1; });
  return Object.keys(want).filter(function (id) { return !J(id); }).map(function (id) { return api.ID_FN[id]; }).sort(function (a, b) { return difficulty(a) - difficulty(b); }).slice(0, 8);
}
function stats() {
  var all = rFns(), un = unlocked(), nu = nursery(), hu = hungry();
  return '<div class="kpis"><div class="kpi"><b>' + un.length + " / " + all.length + T('</b><span>ausgewachsen</span></div><div class="kpi"><b>') + nu.length + " / " + NURSERY + T('</b><span>im Brutkasten</span></div><div class="kpi"><b') + (hu.length ? ' style="color:var(--bad)"' : "") + ">" + hu.length + T('</b><span>brauchen Futter</span></div><div class="kpi"><b>') + G.xp() + T("</b><span>XP aus Quallen</span></div></div>");
}
var HOWTO = T('<details class="panel"><summary>So funktioniert es</summary><ol class="small" style="margin:8px 0 0;padding-left:20px">') +
  T("<li><b>Eier:</b> Jede R-Funktion ist ein Ei. Die Eier gehören zu Skills im Skill-Tree und sind von leicht nach schwer sortiert.</li>") +
  T("<li><b>Brutkasten:</b> Hier ist Platz für ") + NURSERY + T(" Babys. In Aufzucht-Runden (5 Minispiele) wachsen sie: Ei → Polyp → Ephyra → Jungqualle → Meduse. Richtige Antworten in Skill-Quizzen geben zusätzlich +5.</li>") +
  T("<li><b>Aquarium:</b> Ausgewachsene Quallen schwimmen hier. Sie werden mit der Zeit hungrig (etwa 36 % pro Tag). Futter ist Code: Blöcke ordnen +35, abtippen +60, aus dem Kopf +100.</li></ol></details>");
function head(title, sub) { return '<div><h1 style="margin:0;font-size:28px">' + title + '</h1><p class="muted" style="margin:2px 0 0">' + sub + "</p></div>"; }

G.vAquarium = function () {
  var api = A(), un = unlocked(), hu = hungry();
  var list = un.map(function (id) { return api.ID_FN[id]; }).filter(Boolean).sort(function (a, b) { return attention(J(a.id)) - attention(J(b.id)); });
  api.view('<div class="stack">' + head(T("Aquarium"), T("Hier schwimmen deine ausgewachsenen Quallen. Tippe eine an, um sie zu füttern.")) + tank(un, true) + stats() +
    (list.length ? '<section class="stack" style="gap:8px"><div class="eyebrow">' + (hu.length ? T("Die Hungrigsten zuerst") : T("Alle satt")) + '</div><div class="jgrid">' + list.map(function (f) { return card(f); }).join("") + "</div></section>"
      : T('<div class="panel">Noch keine ausgewachsene Qualle. <a href="#brutkasten">Zum Brutkasten</a> oder <a href="#eier">ein Ei holen</a>.</div>')) + swarmsHtml() + HOWTO + "</div>", "quallen");
};
G.vNursery = function () {
  var api = A(), nu = nursery().map(function (id) { return api.ID_FN[id]; }).filter(Boolean);
  var slots = [];
  for (var i = 0; i < NURSERY; i++) {
    var f = nu[i];
    if (!f) { slots.push(T('<a class="incu empty" href="#eier"><div class="incu-glass"><span class="plus">+</span></div><b>Freier Platz</b><span class="small muted">Hol dir ein Ei</span></a>')); continue; }
    var j = J(f.id);
    slots.push('<div class="incu"><a class="incu-glass" href="#qualle-' + f.id + '">' + jellySvg(f, { size: 84 }) + '</a><b class="jn">' + esc(f.name) + '</b><span class="small muted">' + STAGES[stageOf(j)] + " · " + Math.round(j.g) + "/100</span>" + bar(j.g, "var(--accent)") + '<a class="btn small primary" href="#qualle-' + f.id + T('">Aufziehen</a></div>'));
  }
  var el = api.view('<div class="stack">' + head(T("Brutkasten"), T("Hier wachsen deine Babys. Jede Aufzucht-Runde mit 5 Minispielen lässt sie größer werden.")) +
    '<div class="incubator">' + slots.join("") + "</div>" +
    T('<section class="panel row" style="justify-content:space-between"><div><b>Bonus-Spiel: Quallen-Memory</b><div class="small muted">Finde Paare aus Funktion und Bedeutung. Jedes Baby aus dem Spiel wächst um 5.</div></div><button class="btn" type="button" id="memo-btn">Memory starten</button></section><div id="memhost"></div>') + HOWTO + "</div>", "brutkasten");
  el.querySelector("#memo-btn").onclick = function () {
    var pool = nursery().concat(unlocked()).map(function (id) { return api.ID_FN[id]; }).filter(Boolean);
    if (pool.length < 6) pool = pool.concat(pick(rFns().filter(function (f) { return f.exp && pool.indexOf(f) < 0; }), 6 - pool.length));
    var fs = pick(pool, 6), box = el.querySelector("#memhost");
    box.innerHTML = '<section class="panel" id="mem"></section>';
    gameMemory(box.querySelector("#mem"), fs, function (moves) {
      var xp = moves <= 9 ? 10 : moves <= 14 ? 6 : 3, S = api.S();
      fs.forEach(function (f) { grow(f.id, 5); });
      S.train = (S.train || 0) + xp; api.save();
      box.querySelector("#mem").insertAdjacentHTML("beforeend", T('<p class="check ok">Geschafft in ') + moves + T(" Zügen: +") + xp + T(' XP, Babys aus dem Spiel +5 Wachstum. <a href="#brutkasten">Brutkasten neu laden</a></p>'));
    });
    box.scrollIntoView({ behavior: "smooth" });
  };
};
G.vEggs = function () {
  var api = A(), rec = recommended();
  var el = api.view('<div class="stack">' + head(T("Eier"), T("Jedes Ei ist eine Funktion. Sie gehören zu den Skills im Skill-Tree und sind von leicht nach schwer sortiert.")) +
    (rec.length ? T('<section class="panel recpanel"><div class="eyebrow">Empfohlen für dich (aus deinen Lektionen)</div><div class="jgrid" style="margin-top:8px">') + rec.map(function (f) { return card(f, { skill: true }); }).join("") + "</div></section>" : "") +
    '<div class="row"><div class="chips" id="es"><button type="button" class="chip' + (eggSort === "skill" ? " on" : "") + T('" data-s="skill">Nach Skill (wie im Skill-Tree)</button><button type="button" class="chip') + (eggSort === "easy" ? " on" : "") + T('" data-s="easy">Nur leicht → schwer</button></div><input type="search" id="eq" placeholder="Ei suchen …" aria-label="Ei suchen" style="max-width:240px" value="') + esc(eggQuery) + '"><span class="small muted">' + pips({ end: 1, line: 1, calls: [], exp: true, name: "" }) + T(" leicht · ") + pips({ end: 30, line: 1, calls: [], exp: false, name: "" }) + T(" mittel · ") + pips({ end: 80, line: 1, calls: [], exp: false, name: "" }) + T(" schwer</span></div>") +
    '<div id="el" class="stack"></div></div>', "eier");
  function draw() {
    var t = eggQuery.toLowerCase(), box = el.querySelector("#el");
    var eggs = rFns().filter(function (f) { return !J(f.id) && (!t || f.name.toLowerCase().indexOf(t) >= 0 || simpleOf(f).toLowerCase().indexOf(t) >= 0); }).sort(function (a, b) { return difficulty(a) - difficulty(b); });
    if (!eggs.length) { box.innerHTML = T('<div class="panel muted">Keine Eier gefunden.</div>'); return; }
    if (eggSort === "easy") { box.innerHTML = '<div class="jgrid">' + eggs.map(function (f) { return card(f, { skill: true }); }).join("") + "</div>"; return; }
    var by = {}; eggs.forEach(function (f) { var s = skillOf(f) || "_"; (by[s] = by[s] || []).push(f); });
    var ord = api.ORDER().filter(function (s) { return by[s.id]; });
    box.innerHTML = ord.map(function (s) {
      var st = api.stateOf(s), col = api.brColor(s.branch), sim = api.simple(s.id);
      return '<section class="panel eggsec" style="--c:' + col + '"><div class="row" style="justify-content:space-between"><a class="eggskill" href="#skill-' + s.id + '"><span class="hexmini" style="background:' + col + '">' + esc(sim.glyph || "") + "</span><span><b>" + esc(s.title) + '</b><span class="small muted"> · ' + { passed: T("bestanden"), open: T("offen"), locked: T("gesperrt") }[st] + "</span></span></a><span class='small muted'>" + by[s.id].length + T(" Eier</span></div>") +
        '<div class="jgrid" style="margin-top:8px">' + by[s.id].map(function (f) { return card(f); }).join("") + "</div></section>";
    }).join("") + (by._ ? T('<section class="panel"><b>Weitere Eier</b><span class="small muted"> · ohne eigenen Skill</span><div class="jgrid" style="margin-top:8px">') + by._.map(function (f) { return card(f); }).join("") + "</div></section>" : "");
  }
  el.querySelectorAll("#es .chip").forEach(function (b) { b.onclick = function () { eggSort = b.dataset.s; el.querySelectorAll("#es .chip").forEach(function (x) { x.classList.toggle("on", x === b); }); draw(); }; });
  el.querySelector("#eq").oninput = function (e) { eggQuery = e.target.value; draw(); };
  draw();
};
G.vGallery = G.vAquarium;

G.vJelly = function (id) {
  var api = A(), f = api.ID_FN[id]; if (!f || f.kind !== "R") return G.vGallery();
  var j = J(id), st = stageOf(j), md = mood(j), a = attention(j);
  var el = api.view(
    '<div class="stack" style="max-width:980px"><a href="#' + (!j ? "eier" : j.unlocked ? "quallen" : "brutkasten") + '" class="small">← ' + (!j ? T("Eier") : j.unlocked ? T("Aquarium") : T("Brutkasten")) + "</a>" +
    '<div class="jhero"><div class="tank small-tank">' + jellySvg(f, { size: 150 }) + '</div><div style="min-width:0"><div class="eyebrow">' + (st < 0 ? T("Ei") : STAGES[st]) + (j && j.unlocked ? " · " + md : "") + '</div><h1 style="margin:2px 0 6px;font-family:var(--f-mono);font-size:26px;overflow-wrap:anywhere">' + esc(f.name) + "</h1>" +
      '<p style="margin:0 0 10px;font-size:17px">' + esc(simpleOf(f)) + "</p>" +
      T('<dl class="kv"><dt>wohnt in</dt><dd><a href="#datei-') + api.FILE_SLUG[f.file] + "-L" + f.line + '">' + esc(f.file) + ":" + f.line + T("</a></dd><dt>Art</dt><dd>") + (f.exp ? T("exportiert (für alle sichtbar)") : T("intern (Hilfsfunktion)")) + T("</dd><dt>Größe</dt><dd>") + (f.end - f.line + 1) + T(" Zeilen</dd>") + (f.calls.length ? T("<dt>Freunde</dt><dd>") + f.calls.slice(0, 8).map(function (n) { var g = api.fnByName(n); return g ? '<a class="chip mono" href="#qualle-' + g.id + '">' + esc(n) + "</a>" : ""; }).join(" ") + "</dd>" : "") + "</dl>" +
      (j ? (j.unlocked ? T('<div style="margin-top:10px"><div class="small">Aufmerksamkeit ') + Math.round(a) + " %</div>" + bar(a, a < 40 ? "var(--bad)" : "var(--good)") + '<p class="small muted" style="margin:4px 0 0">' + (j.fed || 0) + T(" Mal gefüttert, davon ") + (j.typed || 0) + T(" Mal getippt.</p></div>") : T('<div style="margin-top:10px"><div class="small">Wachstum ') + Math.round(j.g) + " / 100</div>" + bar(j.g, "var(--accent)") + "</div>") : "") +
      '<div class="row" style="margin-top:14px" id="jact"></div></div></div>' +
    '<section class="panel" id="jgame" hidden></section>' +
    T('<details class="panel"><summary>Ihren ganzen Code ansehen</summary><div style="margin-top:8px">') + api.codeBlock({ code: api.srcLines(f.file).slice(f.line - 1, f.end).join("\n"), lang: "r", start: f.line }) + '</div><a href="#fn-' + f.id + T('" class="small">Im Funktions-Atlas öffnen</a></details></div>'), !j ? "eier" : j.unlocked ? "quallen" : "brutkasten");
  var act = el.querySelector("#jact"), game = el.querySelector("#jgame");
  function show() { game.hidden = false; game.scrollIntoView({ behavior: "smooth", block: "start" }); }
  if (!j) {
    act.innerHTML = T('<button class="btn primary" type="button" id="hatch">Ei ausbrüten (in den Brutkasten)</button><span class="small muted">') + nursery().length + " / " + NURSERY + T(" Plätze belegt</span>");
    act.querySelector("#hatch").onclick = function () { if (hatch(id)) { api.toast(T("Ein Baby schlüpft!")); G.vJelly(id); var sv = document.querySelector(".jhero .jelly"); if (sv) sv.classList.add("pop"); } };
  } else if (!j.unlocked) {
    act.innerHTML = T('<button class="btn primary" type="button" id="raise">Aufzucht-Runde starten (5 Minispiele)</button><a class="btn" href="#erklaeren-') + id + T('">Erklären (+10 Wachstum)</a>');
    act.querySelector("#raise").onclick = function () { show(); runRound(game, f, function () { game.insertAdjacentHTML("beforeend", T('<div class="row" style="justify-content:center"><button class="btn" type="button" id="back">Zur Qualle</button></div>')); game.querySelector("#back").onclick = function () { G.vJelly(id); }; }); };
  } else {
    act.innerHTML = T('<button class="btn primary" type="button" data-m="blocks">Füttern: Blöcke (+35)</button><button class="btn" type="button" data-m="type">Abtippen (+60, Bonus)</button><button class="btn" type="button" data-m="head">Aus dem Kopf (+100)</button><a class="btn" href="#erklaeren-') + id + T('">Erklären (+30)</a>');
    act.querySelectorAll("[data-m]").forEach(function (b) { b.onclick = function () { show(); game._mode = b.dataset.m; runFeed(game, f, function () { G.vJelly(id); }); }; });
  }
};
