/* ==========================================================================
   jellyqda drift & play  ·  js/views/lektion-schritte.js
   --------------------------------------------------------------------------
   Zerlegt eine Lektion in Schritte mit kurzen Checks dazwischen, macht
   Glossar-Begriffe antippbar und zeigt das Erklär-Fenster für Wörter.

   Stellt bereit: lessonSteps, checkQ, initSteps, glossify, explain
   Braucht:       core/*
   ========================================================================== */
"use strict";

// Teilt die Lektion in Schritte: jeder Absatz mit den Code-Blöcken und Listen danach.
function lessonSteps(s) {
  var blocks = md(s.lesson, true), steps = [];
  blocks.forEach(function (b) {
    if (/^<p>/.test(b) || !steps.length) steps.push([b]);
    else steps[steps.length - 1].push(b);
  });
  // sehr kurze Absätze mit dem nächsten zusammenfassen
  var out = [];
  steps.forEach(function (st) {
    var prev = out[out.length - 1];
    if (prev && prev.length === 1 && prev[0].replace(/<[^>]+>/g, "").length < 90) prev.push.apply(prev, st); else out.push(st);
  });
  return out.map(function (st) { return st.join("\n"); });
}
function checkQ(host, q, done) {
  var idx = shuffle(q.o.map(function (_, k) { return k; }));
  host.innerHTML = T('<div class="eyebrow">Kurzer Check: Hast du es verstanden?</div><p class="q" style="margin:6px 0 10px">') + inline(q.q) + "</p>" + (q.code ? codeBlock({ code: q.code, lang: q.lang || "r", nums: false }) : "") +
    '<div class="opts">' + idx.map(function (k) { return '<button type="button" class="opt" data-k="' + k + '">' + inline(q.o[k]) + "</button>"; }).join("") + '</div><div class="fb"></div>';
  host.querySelectorAll(".opt").forEach(function (b) {
    b.onclick = function () {
      var ok = +b.dataset.k === q.a;
      if (!ok) { b.classList.add("wrong"); b.disabled = true; host.querySelector(".fb").innerHTML = T('<div class="why"><b class="check no">Noch nicht.</b> Lies den Schritt darüber noch einmal und versuch es erneut.</div>'); return; }
      host.querySelectorAll(".opt").forEach(function (x) { x.disabled = true; });
      b.classList.add("right");
      host.querySelector(".fb").innerHTML = T('<div class="why"><b class="check ok">Richtig!</b> ') + (q.w ? inline(q.w) : "") + "</div>";
      done();
    };
  });
}
function initSteps(host, s) {
  var steps = lessonSteps(s), mcs = (s.quiz || []).filter(function (q) { return !q.t && !q.code; }).slice(0, 3);
  S.step = S.step || {};
  // Checks gleichmäßig verteilen: nach Schritt k (0-basiert)
  var checkAt = {}; mcs.forEach(function (q, j) { var k = Math.max(0, Math.round(steps.length * (j + 1) / (mcs.length + 1)) - 1); while (checkAt[k]) k++; checkAt[k] = q; });
  var shown = Math.max(1, Math.min(steps.length, S.step[s.id] || 1)), all = false, checked = {};
  for (var k = 0; k < shown - 1; k++) checked[k] = true;
  function draw() {
    var n = all ? steps.length : shown, html = T('<div class="steps-head"><div class="eyebrow">Schritt ') + Math.min(n, steps.length) + T(" von ") + steps.length + '</div><div class="meter" style="flex:1;max-width:260px"><i style="width:' + (n / steps.length * 100) + '%;background:var(--accent)"></i></div><button type="button" class="btn small ghost" id="allbtn">' + (all ? T("Schritt für Schritt") : T("Alles auf einmal zeigen")) + "</button></div>";
    for (var i = 0; i < n; i++) {
      html += '<section class="step' + (i === n - 1 && !all ? " cur" : "") + '"><div class="stepno">' + (i + 1) + "</div><div class='stepbody'>" + steps[i] + "</div></section>";
      if (!all && checkAt[i] && i < n) html += '<div class="stepcheck" data-c="' + i + '"></div>';
    }
    var last = n - 1, needCheck = !all && checkAt[last] && !checked[last];
    if (!all) html += n < steps.length ? '<div class="row" style="margin-top:6px"><button class="btn primary" type="button" id="nextstep"' + (needCheck ? " disabled" : "") + T(">Verstanden, weiter (Schritt ") + (n + 1) + ")</button>" + (needCheck ? T('<span class="small muted">Beantworte erst den Check.</span>') : "") + "</div>"
      : T('<div class="why" style="margin-top:8px"><b class="check ok">Alle Schritte geschafft.</b> Jetzt kannst du die Prüfung unten machen.') + (needCheck ? T(" (Vorher noch den letzten Check beantworten.)") : "") + "</div>";
    host.innerHTML = html;
    glossify(host);
    host.querySelectorAll(".stepcheck").forEach(function (c) {
      var k = +c.dataset.c;
      if (checked[k]) { c.innerHTML = T('<div class="small check ok">✓ Check bestanden</div>'); return; }
      checkQ(c, checkAt[k], function () { checked[k] = true; var b = host.querySelector("#nextstep"); if (b) { b.disabled = false; var sp = b.nextElementSibling; if (sp) sp.remove(); b.focus(); } });
    });
    var nb = host.querySelector("#nextstep");
    if (nb) nb.onclick = function () { shown++; S.step[s.id] = shown; save(); draw(); var c = host.querySelector(".step.cur"); if (c) c.scrollIntoView({ behavior: "smooth", block: "start" }); };
    host.querySelector("#allbtn").onclick = function () { all = !all; draw(); };
  }
  draw();
}
// Glossar-Begriffe im Lektionstext antippbar machen (jeweils das erste Vorkommen)
var GL = null;
function glossify(root) {
  if (!GL) { GL = C.glossary.filter(function (g) { return g[0].length >= 4 && !/[()]/.test(g[0]); }).sort(function (a, b) { return b[0].length - a[0].length; }); }
  var used = {}, walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: function (n) { return n.parentElement.closest("code,pre,a,.gl,.code,button,.eyebrow,.stepno") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT; } });
  var nodes = []; while (walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach(function (t) {
    GL.forEach(function (g) {
      if (used[g[0]] || !t.parentNode) return;
      var i = t.nodeValue.indexOf(g[0]); if (i < 0) return;
      var before = t.nodeValue[i - 1], after = t.nodeValue[i + g[0].length];
      if ((before && /[\wäöüÄÖÜß-]/.test(before)) || (after && /[\wäöüÄÖÜß]/.test(after))) return;
      used[g[0]] = 1;
      var rest = t.splitText(i); rest.nodeValue = rest.nodeValue.slice(g[0].length);
      var sp = document.createElement("span"); sp.className = "gl xw"; sp.dataset.x = "gl:" + g[0]; sp.textContent = g[0]; sp.tabIndex = 0;
      rest.parentNode.insertBefore(sp, rest); t = rest;
    });
  });
}
// Erklär-Popover für Wörter im Code und Glossar-Begriffe
var pop = null;
function explain(key) {
  if (key.indexOf("gl:") === 0) { var g = C.glossary.filter(function (x) { return x[0] === key.slice(3); })[0]; return g ? [T("Begriff: ") + g[0], g[1]] : null; }
  if (key.indexOf("col:") === 0) { var parts = key.slice(4).split("."); return [key.slice(4), "`" + key.slice(4) + T("` heißt: die Spalte **") + parts[1] + T("** aus der Tabelle mit dem Spitznamen **") + parts[0] + T("**. Den Spitznamen hat die Tabelle nach FROM oder JOIN bekommen, z. B. `FROM codings c` oder `JOIN sources s`.")]; }
  var w = (C.words || {})[key]; return w ? [key, w] : null;
}
document.addEventListener("click", function (e) {
  var t = e.target.closest && e.target.closest(".xw");
  if (pop && (!t || !pop.contains(e.target))) { pop.remove(); pop = null; }
  if (!t) return;
  var ex = explain(t.dataset.x); if (!ex) return;
  e.preventDefault();
  pop = document.createElement("div"); pop.className = "xpop"; pop.setAttribute("role", "dialog");
  pop.innerHTML = '<div class="xt">' + esc(ex[0]) + "</div><div>" + inline(ex[1]) + "</div>";
  document.body.appendChild(pop);
  var r = t.getBoundingClientRect(), pw = Math.min(340, window.innerWidth - 24);
  pop.style.width = pw + "px";
  pop.style.left = Math.max(12, Math.min(window.innerWidth - pw - 12, r.left + window.scrollX)) + "px";
  pop.style.top = (r.bottom + window.scrollY + 6) + "px";
});
document.addEventListener("keydown", function (e) {
  if (e.key === "Escape" && pop) { pop.remove(); pop = null; }
  if (e.key === "Enter" && e.target.classList && e.target.classList.contains("gl")) e.target.click();
});
