/* ==========================================================================
   jellyqda drift & play  ·  js/views/skill-riff.js
   --------------------------------------------------------------------------
   Reiter „Skill-Riff“: der Skill-Tree als Unterwasser-Riff (SVG). Skills sind Waben,
   Voraussetzungen Korallenäste. Antippen zeigt Details, Ziehen mit der Maus verschiebt.

   Stellt bereit: vTree, hexPts, BRHEX, simpleS
   Braucht:       core/*, games/*
   ========================================================================== */
"use strict";

var treeSel = null;
function hexPts(cx, cy, r) { var p = []; for (var k = 0; k < 6; k++) { var a = (Math.PI / 180) * (60 * k - 90); p.push((cx + r * Math.cos(a)).toFixed(1) + "," + (cy + r * Math.sin(a)).toFixed(1)); } return p.join(" "); }
var BRHEX = { grund: "#56B4E9", kern: "#E6A628", analyse: "#2FBF8F", team: "#D98EC0", app: "#4D9BE0", meister: "#EF7A35" };
function simpleS(id) { return (C.simple && C.simple[id]) || {}; }
// Der Anglerfisch wartet neben der Abschlussprüfung. Sein Licht leuchtet, sobald sie offen ist.
function anglerAtBoss(pos, R) {
  var p = pos["m-boss"]; if (!p || !window.creatureSvg) return "";
  var on = stateOf(SK["m-boss"]) !== "locked";
  return '<g class="boss-angler' + (on ? " on" : "") + '" transform="translate(' + (p.x + R + 8) + "," + (p.y - 30) + T(') scale(1.4)"><title>Der Anglerfisch bewacht die Abschlussprüfung</title>') + creatureSvg("angler", 64).replace(/^<svg[^>]*>|<\/svg>$/g, "") + "</g>";
}
function vTree() {
  var CW = 108, RH = 112, R = 30, PADX = 30, TOP = 40, BOTTOM = 70, LGAP = 34;
  var maxD = Math.max.apply(null, SKILLS.map(function (s) { return s._d; }));
  var cells = {}, laneW = {};
  C.branches.forEach(function (b) { laneW[b.id] = 1; });
  ORDER.forEach(function (s) { var k = s.branch + "|" + s._d; (cells[k] = cells[k] || []).push(s); laneW[s.branch] = Math.max(laneW[s.branch], cells[k].length); });
  var laneX = {}, x = PADX;
  C.branches.forEach(function (b) { laneX[b.id] = x; x += laneW[b.id] * CW + LGAP; });
  var W = x - LGAP + PADX, H = TOP + (maxD + 1) * RH + BOTTOM, pos = {};
  Object.keys(cells).forEach(function (k) {
    var arr = cells[k], b = arr[0].branch, w = laneW[b] * CW, used = arr.length * CW;
    arr.forEach(function (s, i) { pos[s.id] = { x: laneX[b] + (w - used) / 2 + i * CW + CW / 2, y: TOP + (maxD - s._d) * RH + R + 6 }; });
  });
  var nx = nextSkill(); if (!treeSel || !SK[treeSel]) treeSel = nx ? nx.id : "start";
  var SAND = H - 62;
  var scene = '<defs><linearGradient id="ray" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>' +
    [0.12, 0.38, 0.63, 0.86].map(function (f, i) { var x = W * f; return '<polygon class="ray" style="animation-delay:-' + i * 2 + 's" points="' + (x - 30) + ",0 " + (x + 30) + ",0 " + (x + 140) + "," + (H * .75) + " " + (x + 40) + "," + (H * .75) + '" fill="url(#ray)"/>'; }).join("") +
    '<path class="sand" d="M0,' + SAND + " " + Array.apply(null, Array(Math.ceil(W / 120) + 1)).map(function (_, i) { return "Q" + (i * 120 + 60) + "," + (SAND + (i % 2 ? 14 : -10)) + " " + (i * 120 + 120) + "," + SAND; }).join(" ") + " V" + H + " H0Z" + '"/>';
  var bubbles = "";
  for (var bi = 0; bi < 14; bi++) { var bx = (bi * 137) % W, bd = 6 + (bi % 5) * 2; bubbles += '<circle class="reef-bub" cx="' + bx + '" cy="' + (SAND - 10) + '" r="' + (2 + bi % 3) + '" style="animation-duration:' + bd + "s;animation-delay:-" + (bi * 1.3) + 's"/>'; }
  var lanes = C.branches.map(function (b) {
    var w = laneW[b.id] * CW, cx = laneX[b.id] + w / 2, ss = SKILLS.filter(function (s) { return s.branch === b.id; }), p = ss.filter(function (s) { return isPassed(s.id); }).length;
    var weed = [-0.42, -0.3, 0.33, 0.45].map(function (f, i) { var x = cx + w * f, h = 50 + (i * 17) % 40; return '<path class="weed" style="animation-delay:-' + i * .7 + 's" d="M' + x + "," + (SAND + 6) + " q-10," + (-h / 3) + " 0," + (-h / 1.6) + " t0," + (-h / 2.4) + '" stroke="' + BRHEX[b.id] + '"/>'; }).join("");
    return '<ellipse cx="' + cx + '" cy="' + (SAND + 8) + '" rx="' + (w / 2 + 10) + '" ry="22" fill="' + BRHEX[b.id] + '" opacity=".22"/>' + weed +
      '<text class="gt-lane" x="' + cx + '" y="' + (H - 30) + '" text-anchor="middle" fill="' + BRHEX[b.id] + '">' + esc(b.name.toUpperCase()) + "</text>" +
      '<text class="gt-lane-sub" x="' + cx + '" y="' + (H - 13) + '" text-anchor="middle">' + p + " / " + ss.length + "</text>";
  }).join("");
  var edges = "";
  SKILLS.forEach(function (s) {
    s.req.forEach(function (r) {
      var a = pos[r], z = pos[s.id], col = BRHEX[s.branch];
      var st = isPassed(s.id) && isPassed(r) ? "lit" : isPassed(r) ? "half" : "dark";
      var k = Math.min(70, (a.y - z.y) / 2), sw = (a.x - z.x) * 0.15;
      var d = "M" + a.x + "," + (a.y - R + 4) + " C" + (a.x - sw) + "," + (a.y - R - k) + " " + (z.x + sw) + "," + (z.y + R + k) + " " + z.x + "," + (z.y + R - 4);
      edges += '<path class="gt-edge ' + st + (SK[r].branch !== s.branch ? " cross" : "") + (r === "start" && s.branch !== "kern" ? " faint" : "") + '" data-from="' + r + '" data-to="' + s.id + '" d="' + d + '" stroke="' + col + '"/>';
    });
  });
  var nodes = ORDER.map(function (s) {
    var p = pos[s.id], st = stateOf(s), col = BRHEX[s.branch], g = simpleS(s.id).glyph || (s.short || s.title).slice(0, 3);
    var gold = S.passed[s.id] === 1;
    return '<g class="gt-node ' + st + (treeSel === s.id ? " sel" : "") + '" tabindex="0" role="button" aria-label="' + esc(s.title + ", " + ({ passed: T("bestanden"), open: T("offen"), locked: T("gesperrt") }[st])) + '" data-id="' + s.id + '" style="--c:' + col + '">' +
      '<polygon class="ring" points="' + hexPts(p.x, p.y, R + 6) + '"/>' +
      '<polygon class="hex" points="' + hexPts(p.x, p.y, R) + '"' + (st === "passed" ? ' style="fill:' + col + '"' : "") + "/>" +
      '<polygon class="inner" points="' + hexPts(p.x, p.y, R - 5) + '"/>' +
      '<text class="glyph" x="' + p.x + '" y="' + (p.y + 5) + '" text-anchor="middle" style="font-size:' + (g.length > 3 ? 11 : g.length > 2 ? 13 : 16) + 'px">' + esc(g) + "</text>" +
      (st === "locked" ? '<g class="lock" transform="translate(' + (p.x + R * .55) + "," + (p.y + R * .45) + ')"><rect x="-6" y="-2" width="12" height="9" rx="2"/><path d="M-3.5,-2 v-3 a3.5,3.5 0 0 1 7,0 v3" fill="none"/></g>' : "") +
      (gold ? '<circle cx="' + (p.x + R * .7) + '" cy="' + (p.y - R * .6) + '" r="6" class="gold"/>' : "") +
      '<text class="lbl" x="' + p.x + '" y="' + (p.y + R + 18) + '" text-anchor="middle">' + esc(s.short || s.title) + "</text></g>";
  }).join("");
  var nPass = SKILLS.filter(function (s) { return isPassed(s.id); }).length, L = level(xp());
  var el = view(
    T('<div class="gscreen"><div class="gtop"><div><div class="gt-title">DEIN SKILL-RIFF</div><div class="gt-sub">') + nPass + " / " + SKILLS.length + T(" Skills · Stufe ") + L.n + " " + esc(L.name) + " · " + xp() + T(' XP</div></div><a class="gbtn" href="#quallen">Zu den Quallen') + (window.JQGAMES && JQGAMES.hungryCount() ? ' <b class="gbadge">' + JQGAMES.hungryCount() + "</b>" : "") + "</a></div>" +
    '<div class="glayout"><div class="gtree" id="gtree"><svg width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + " " + H + T('" role="img" aria-label="Skill-Riff">') + scene + bubbles + lanes + edges + nodes + anglerAtBoss(pos, R) + "</svg></div>" +
    '<aside class="gside" id="gside" aria-live="polite"></aside></div>' +
    T('<div class="ghints"><span><b class="key">↑</b> Vom Meeresboden nach oben: Jede Koralle wächst aus den Skills darunter</span><span><b class="key">●</b> Antippen = Details</span><span><b class="key">✥</b> Maustaste gedrückt halten und ziehen = durchs Riff schwimmen</span><span><i class="hx lit"></i>bestanden (Koralle leuchtet)</span><span><i class="hx open"></i>offen</span><span><i class="hx dark"></i>noch ausgebleicht (gesperrt, lesbar)</span></div></div>'), "baum");
  var svg = el.querySelector("svg"), side = el.querySelector("#gside"), box = el.querySelector("#gtree");
  function hot(id) {
    var seen = {}, stck = [id];
    while (stck.length) { var c = stck.pop(); if (seen[c]) continue; seen[c] = 1; SK[c].req.forEach(function (r) { stck.push(r); }); }
    svg.querySelectorAll(".gt-edge").forEach(function (e) { e.classList.toggle("hot", !!(id && seen[e.dataset.to] && seen[e.dataset.from])); e.classList.toggle("out", !!(id && e.dataset.from === id)); });
  }
  function select(id) {
    treeSel = id; var s = SK[id], st = stateOf(s), sim = simpleS(id), col = BRHEX[s.branch];
    svg.querySelectorAll(".gt-node").forEach(function (n) { n.classList.toggle("sel", n.dataset.id === id); });
    hot(id);
    var missing = s.req.filter(function (r) { return !isPassed(r); });
    side.innerHTML = '<div class="gs-head" style="--c:' + col + '"><svg viewBox="0 0 80 80" width="64" height="64"><polygon points="' + hexPts(40, 40, 34) + '" fill="' + (st === "passed" ? col : "#0f1a2e") + '" stroke="' + col + '" stroke-width="2.5"/><text x="40" y="46" text-anchor="middle" fill="' + (st === "passed" ? "#08101e" : col) + '" font-weight="800" font-size="16" font-family="var(--f-mono)">' + esc(sim.glyph || "") + '</text></svg><div><div class="gs-branch" style="color:' + col + '">' + esc(BR[s.branch].name) + " · " + s.xp + ' XP</div><div class="gs-title">' + esc(s.title) + "</div></div></div>" +
      '<div class="gs-state ' + st + '">' + ({ passed: T("✓ Bestanden mit ") + Math.round(S.passed[id] * 100) + " %", open: T("Bereit zum Lernen"), locked: T("Gesperrt: erst ") + missing.map(function (r) { return SK[r].title; }).join(", ") }[st]) + "</div>" +
      (sim.s ? '<p class="gs-text">' + inline(sim.s) + "</p>" : "") + (sim.why ? T('<p class="gs-why"><b>Wozu?</b> ') + inline(sim.why) + "</p>" : "") +
      (window.JQGAMES && JQGAMES.eggsOfSkill(id).length ? T('<p class="gs-why"><b>Quallen-Eier:</b> ') + JQGAMES.eggsOfSkill(id).length + T(" Funktionen gehören zu diesem Skill. ") + T('<a href="#eier" style="color:#9ed6f7">Zu den Eiern</a></p>') : "") +
      '<div class="gs-btns"><a class="gbtn primary" href="#skill-' + id + '">' + (st === "passed" ? T("Wiederholen") : S.step && S.step[id] ? T("Weiterlernen") : T("Lernen")) + '</a>' + (s.lab ? '<a class="gbtn" href="#labor-' + s.lab + T('">Labor</a>') : "") + "</div>" +
      (s.req.length ? T('<div class="gs-req"><span>Braucht:</span>') + s.req.map(function (r) { return '<button type="button" data-go="' + r + '" class="' + (isPassed(r) ? "ok" : "") + '">' + esc(SK[r].short || SK[r].title) + "</button>"; }).join("") + "</div>" : "") +
      (function () { var nxs = SKILLS.filter(function (x) { return x.req.indexOf(id) >= 0; }); return nxs.length ? T('<div class="gs-req"><span>Schaltet frei:</span>') + nxs.map(function (x) { return '<button type="button" data-go="' + x.id + '">' + esc(x.short || x.title) + "</button>"; }).join("") + "</div>" : ""; })();
    side.querySelectorAll("[data-go]").forEach(function (b) { b.onclick = function () { select(b.dataset.go); center(b.dataset.go, true); }; });
  }
  function center(id, smooth) { var p = pos[id]; box.scrollTo({ top: Math.max(0, p.y - box.clientHeight / 2), left: Math.max(0, p.x - box.clientWidth / 2), behavior: smooth ? "smooth" : "auto" }); }
  svg.querySelectorAll(".gt-node").forEach(function (n) {
    n.onclick = function () { if (treeSel === n.dataset.id && window.innerWidth > 900) { location.hash = "skill-" + n.dataset.id; return; } select(n.dataset.id); if (window.innerWidth <= 900) side.scrollIntoView({ behavior: "smooth", block: "nearest" }); };
    n.onkeydown = function (e) { if (e.key === "Enter") { location.hash = "skill-" + n.dataset.id; } else if (e.key === " ") { e.preventDefault(); select(n.dataset.id); } };
    n.onmouseenter = function () { hot(n.dataset.id); };
    n.onmouseleave = function () { hot(treeSel); };
  });
  // Mit gedrückter Maustaste durchs Riff ziehen (Touch scrollt ohnehin)
  var drag = null, moved = false;
  box.addEventListener("pointerdown", function (e) {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    drag = { x: e.clientX, y: e.clientY, l: box.scrollLeft, t: box.scrollTop, id: e.pointerId }; moved = false;
  });
  box.addEventListener("pointermove", function (e) {
    if (!drag) return;
    var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!moved && Math.abs(dx) + Math.abs(dy) > 6) { moved = true; box.classList.add("dragging"); try { box.setPointerCapture(drag.id); } catch (er) {} }
    if (moved) { box.scrollLeft = drag.l - dx; box.scrollTop = drag.t - dy; e.preventDefault(); }
  });
  function endDrag() { drag = null; box.classList.remove("dragging"); }
  box.addEventListener("pointerup", endDrag);
  box.addEventListener("pointercancel", endDrag);
  // nach dem Ziehen keinen Klick auf einen Skill auslösen
  box.addEventListener("click", function (e) { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true);
  select(treeSel); center(treeSel);
}
