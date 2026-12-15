/* ==========================================================================
   jellyqda drift & play  ·  js/core/08-rahmen.js
   --------------------------------------------------------------------------
   Der Rahmen jeder Ansicht: Reiter und Unterreiter, view() zum Anzeigen,
   die Begleit-Qualle der Startseite und kleine Bausteine (nextSkill, filesDone).

   Stellt bereit: GROUPS, setTab, subnav, view, buddy, wireBuddy, ring, nextSkill, filesDone
   Braucht:       03-fortschritt.js
   ========================================================================== */
"use strict";

// Reiter mit Unterreitern
var GROUPS = {
  atlas: [["dateien", T("Dateien")], ["funktionen", T("Funktionen")], ["bruecke", T("JS↔R-Brücke")], ["tests", "Tests"]],
  spiel: [["spiele", T("Spiele")], ["labore", T("Labore")], ["training", T("Training")]],
  quallen: [["quallen", T("Aquarium")], ["brutkasten", T("Brutkasten")], ["eier", T("Eier")]]
};
function groupOf(t) { for (var g in GROUPS) if (GROUPS[g].some(function (x) { return x[0] === t; })) return g; return t; }
function setTab(t) { var g = groupOf(t); document.querySelectorAll("#tabs a, #bnav a").forEach(function (a) { a.classList.toggle("on", a.dataset.t === g); }); }
function subnav(t) {
  var g = groupOf(t); if (!GROUPS[g]) return "";
  return T('<nav class="subnav" aria-label="Unterbereiche">') + GROUPS[g].map(function (x) { return '<a href="#' + x[0] + '" class="' + (x[0] === t ? "on" : "") + '">' + esc(x[1]) + (x[0] === "quallen" && window.JQGAMES && JQGAMES.hungryCount() ? ' <b class="nbadge">' + JQGAMES.hungryCount() + "</b>" : "") + (x[0] === "brutkasten" && window.JQGAMES ? ' <span class="muted">' + JQGAMES.nurseryCount() + "/5</span>" : "") + "</a>"; }).join("") + "</nav>";
}
function view(html, tab) { setTab(tab); app.innerHTML = '<div class="view">' + subnav(tab) + html + "</div>"; window.scrollTo(0, 0); return app.firstElementChild; }
// Begleit-Qualle: wächst mit den XP
var BUDDY_STAGE = [0, 1, 1, 2, 3, 4, 4];
var BUDDY_TIPS = [T("Blubb! Jede Lektion lässt mich wachsen."), T("Tipp: Tippe im Code auf ein Wort, dann erkläre ich es dir."), T("Hast du heute schon eine Qualle gefüttert?"), T("Im Skill-Tree leuchten die Skills, die du als Nächstes lernen kannst."), T("Abtippen gibt Bonus-Futter!"), T("Ich bin aus R-Code gemacht. Fast.")];
// Blubberblasen im Begleit-Aquarium: steigen in verschiedenen Größen und Tempi auf
function buddyBubbles() {
  var out = "";
  [[14, 5, 6, 0], [28, 8, 8, 2.5], [63, 4, 5.5, 1.2], [76, 7, 7.5, 4], [88, 5, 6.5, 5.5], [40, 3, 5, 3.6]].forEach(function (b) {
    out += '<i class="bub buddy-bub" style="left:' + b[0] + "%;width:" + b[1] + "px;height:" + b[1] + "px;animation-duration:" + b[2] + "s;animation-delay:-" + b[3] + 's"></i>';
  });
  return out;
}

function buddy(L, x, nPass) {
  var f = { id: "buddy", name: "buddy", file: "R/open.R", calls: [1, 2, 3, 4, 5], exp: L.n >= 6 };
  var st = BUDDY_STAGE[L.n - 1], size = Math.round((st < 1 ? 150 : 130) * (0.8 + 0.35 * L.frac) * (L.n === 7 ? 1.15 : 1));
  var svg = window.JQGAMES ? JQGAMES.jellySvg(f, { stage: st, mood: "strahlend", size: size }) : "";
  var d = window.depthOf ? depthOf(x) : 0, z = window.zoneOf ? zoneOf(d) : 0;
  return '<div class="buddy-tank zone-' + z + T('" id="buddy" role="button" tabindex="0" aria-label="Deine Qualle, Stufe ') + L.n + " " + esc(L.name) + ", " + d + ' Meter tief">' + (window.buddyCreatures ? buddyCreatures(d) : "") + buddyBubbles() + '<div class="buddy-depth">' + d + ' m</div><div class="buddy-swim' + (L.n === 7 ? " deep" : "") + '">' + svg + '</div><div class="buddy-say" id="buddy-say" hidden></div><div class="buddy-lbl"><b>' + esc(L.name) + "</b> · " + nPass + "/" + SKILLS.length + ' Skills<div class="meter" style="height:5px;margin-top:4px"><i style="width:' + Math.round(L.frac * 100) + '%;background:#8fd0f5"></i></div></div></div>';
}
function wireBuddy(el, L) {
  var b = el.querySelector("#buddy"); if (!b) return;
  var say = b.querySelector("#buddy-say"), k = 0, t;
  var poke = function () {
    b.classList.remove("hop"); void b.offsetWidth; b.classList.add("hop");
    say.textContent = k++ === 0 ? (L.next ? T("Noch ") + L.need + T(" XP, dann werde ich ") + L.next + "!" : T("Ich bin ganz ausgewachsen. Danke!")) : BUDDY_TIPS[Math.floor(Math.random() * BUDDY_TIPS.length)];
    say.hidden = false; clearTimeout(t); t = setTimeout(function () { say.hidden = true; }, 3500);
  };
  b.onclick = poke; b.onkeydown = function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); poke(); } };
}
function ring(frac, big, small) {
  var r = 52, c = 2 * Math.PI * r;
  return '<div class="ring"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="' + r + '" fill="none" stroke="var(--line)" stroke-width="10"/><circle cx="60" cy="60" r="' + r + '" fill="none" stroke="var(--accent)" stroke-width="10" stroke-linecap="round" stroke-dasharray="' + (c * frac).toFixed(1) + " " + c.toFixed(1) + '"/></svg><div class="v"><div><b>' + big + "</b><small>" + small + "</small></div></div></div>";
}
function nextSkill() { for (var i = 0; i < ORDER.length; i++) if (stateOf(ORDER[i]) === "open") return ORDER[i]; return null; }
function filesDone(list) { return list.filter(function (f) { return S.files[f.path]; }).length; }
