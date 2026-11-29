/* ==========================================================================
   jellyqda drift & play  ·  js/labs/offset.js
   --------------------------------------------------------------------------
   Offset-Labor: Text markieren, 1-basierte Offsets sehen (mit Emoji-Falle),
   Codings speichern und das Schnitt-Verfahren von render.R beobachten.

   Stellt bereit: JQLABS.offset
   Braucht:       core/* (zur Laufzeit über window.JQLW)
   ========================================================================== */
"use strict";

LABS.offset = function (host) {
  var text = T("I: Wie war dein Einstieg? 🙂\nB: Am Anfang war ich unsicher, aber das Team hat mich getragen.\nI: Und heute?\nB: Heute macht mir die Arbeit Spaß, trotz Stress im Nachtdienst.");
  var cps = Array.from(text), N = cps.length;
  var CODES = [["Team", "#56B4E9"], [T("Belastung"), "#009E73"], ["Motivation", "#E69F00"]];
  function sub(s, e) { return cps.slice(s - 1, e).join(""); }
  function find(w) { var i = text.indexOf(w); return cpLen(text.slice(0, i)) + 1; }
  var tStart = find(T("das Team hat mich getragen"));
  var cod = [{ id: 1, code: 0, start: tStart, end: tStart + cpLen(T("das Team hat mich getragen")) - 1 }], nextId = 2, sel = null, legacy = false;
  host.innerHTML = T('<div class="lab"><h3>Offset-Labor</h3><p class="hint">Markiere mit der Maus (oder dem Finger) ein Stück Text, wähle einen Code und speichere. Achte auf das Emoji in der ersten Zeile und auf das, was bei Überlappungen passiert.</p>') +
    '<div class="labdoc" id="od"></div>' +
    T('<div class="panel small" id="osel" style="margin-top:10px">Noch nichts markiert.</div>') +
    '<div class="row" style="margin-top:10px" id="obtns">' + CODES.map(function (c, i) { return '<button class="btn small" type="button" data-c="' + i + '" disabled><span class="chip" style="padding:0;border:none;background:none"><span class="dot" style="background:' + c[1] + '"></span></span>' + esc(c[0]) + "</button>"; }).join("") + T('<button class="btn small ghost" type="button" id="oclear">Alle Codings löschen</button></div>') +
    T('<label class="row small" style="margin-top:10px"><input type="checkbox" id="oleg" style="width:auto"> alte, fehlerhafte Darstellung (jedes Coding mit seinem ganzen Text, wie vor dem Bugfix in render.R)</label>') +
    T('<div class="labsplit" style="margin-top:10px"><div><div class="eyebrow">Codings (Tabelle codings)</div><div id="otab"></div></div><div><div class="eyebrow">Erzeugtes HTML</div><div class="out" id="ohtml" style="margin-top:6px"></div><div id="oinv" class="small" style="margin-top:6px"></div></div></div></div>');
  var doc = host.querySelector("#od");
  function pieces() { // Schnitt-Verfahren wie .marked_html()
    var pts = { 1: 1 }; pts[N + 1] = 1;
    cod.forEach(function (c) { pts[c.start] = 1; pts[c.end + 1] = 1; });
    var p = Object.keys(pts).map(Number).filter(function (x) { return x >= 1 && x <= N + 1; }).sort(function (a, b) { return a - b; }), out = [];
    for (var i = 0; i < p.length - 1; i++) {
      var s = p[i], e = p[i + 1] - 1, cov = cod.filter(function (c) { return c.start <= s && c.end >= e; });
      out.push({ s: s, e: e, cov: cov });
    }
    return out;
  }
  function render() {
    var html = "", n = 0;
    if (!legacy) {
      var prevOvl = false;
      pieces().forEach(function (p) {
        var t = esc(sub(p.s, p.e));
        if (!p.cov.length) { html += t; prevOvl = false; return; }
        if (p.cov.length === 1) { var c = CODES[p.cov[0].code]; html += '<mark data-cid="' + p.cov[0].id + '" style="background:' + c[1] + '55">' + t + "</mark>"; prevOvl = false; return; }
        if (!prevOvl) n++;
        html += '<mark class="ovl" data-cids="' + p.cov.map(function (c) { return c.id; }).join(" ") + '" data-n="' + n + '" style="--ovlc:' + CODES[p.cov[0].code][1] + '">' + t + "</mark>"; prevOvl = true;
      });
    } else {
      var pos = 1, sorted = cod.slice().sort(function (a, b) { return a.start - b.start; });
      sorted.forEach(function (c) { if (c.start > pos) html += esc(sub(pos, c.start - 1)); html += '<mark data-cid="' + c.id + '" style="background:' + CODES[c.code][1] + '55">' + esc(sub(c.start, c.end)) + "</mark>"; pos = Math.max(pos, c.end + 1); });
      if (pos <= N) html += esc(sub(pos, N));
    }
    doc.innerHTML = html;
    host.querySelector("#ohtml").textContent = html.replace(/ style="[^"]*"/g, "");
    var vis = doc.textContent, ok = vis === text;
    host.querySelector("#oinv").innerHTML = T('Invariante „sichtbarer Text = eingefrorener Text“: <span class="check ') + (ok ? "ok" : "no") + '">' + (ok ? T("erfüllt ✓") : T("verletzt ✗ (") + (cpLen(vis) - N) + T(" Zeichen zu viel – jedes Coding dahinter würde verschoben gespeichert)")) + "</span>";
    host.querySelector("#otab").innerHTML = '<div class="scroll-x"><table class="t"><thead><tr><th>id</th><th>Code</th><th>start</th><th>end</th><th>Text</th><th></th></tr></thead><tbody>' +
      cod.map(function (c) { return "<tr><td>" + c.id + "</td><td>" + esc(CODES[c.code][0]) + "</td><td>" + c.start + "</td><td>" + c.end + "</td><td class='small'>" + esc(sub(c.start, c.end)) + '</td><td><button class="btn small ghost" type="button" data-del="' + c.id + T('" aria-label="Coding löschen">✕</button></td></tr>'); }).join("") + "</tbody></table></div>";
    host.querySelectorAll("[data-del]").forEach(function (b) { b.onclick = function () { cod = cod.filter(function (c) { return c.id !== +b.dataset.del; }); render(); }; });
  }
  function offAt(node, off) { try { var r = document.createRange(); r.selectNodeContents(doc); r.setEnd(node, off); var s = r.toString(); return { cp: cpLen(s), u16: s.length }; } catch (e) { return null; } }
  function measure() {
    var s = window.getSelection();
    if (!s || s.isCollapsed || !s.rangeCount || !doc.contains(s.anchorNode) || !doc.contains(s.focusNode)) return;
    var a = offAt(s.anchorNode, s.anchorOffset), f = offAt(s.focusNode, s.focusOffset); if (!a || !f) return;
    var s0 = Math.min(a.cp, f.cp), e0 = Math.max(a.cp, f.cp), u0 = Math.min(a.u16, f.u16), ue = Math.max(a.u16, f.u16);
    if (e0 <= s0) return;
    sel = { start: s0 + 1, end: e0 };
    var box = host.querySelector("#osel"), differs = u0 !== s0 || ue !== e0;
    box.innerHTML = T("<b>Markiert: Zeichen ") + sel.start + "–" + sel.end + T("</b> (1-basiert, inklusive) · „") + esc(sub(sel.start, sel.end)) + "“<br>" +
      (differs ? T('<span class="check no">Mit JavaScripts .length wären es ') + (u0 + 1) + "–" + ue + T(": um eins verschoben, wegen des Emojis davor. jqCpLen zählt richtig.</span>") : T('<span class="muted">JavaScripts .length käme hier aufs selbe Ergebnis, weil kein Emoji davor steht. Markiere etwas hinter dem 🙂, um den Unterschied zu sehen.</span>')) +
      (legacy ? T('<br><span class="check no">Achtung: In der fehlerhaften Darstellung passen die gemessenen Zeichen nicht zum eingefrorenen Text.</span>') : "");
    host.querySelectorAll("#obtns [data-c]").forEach(function (b) { b.disabled = false; });
  }
  doc.addEventListener("mouseup", function () { setTimeout(measure, 0); });
  doc.addEventListener("touchend", function () { setTimeout(measure, 50); });
  document.addEventListener("selectionchange", function () { if (host.isConnected && doc.contains(document.getSelection().anchorNode)) measure(); });
  host.querySelectorAll("#obtns [data-c]").forEach(function (b) {
    b.onclick = function () {
      if (!sel) return;
      var c = { id: nextId++, code: +b.dataset.c, start: sel.start, end: Math.min(sel.end, N) };
      var ov = cod.some(function (x) { return x.start <= c.end && x.end >= c.start; });
      cod.push(c); sel = null; window.getSelection().removeAllRanges();
      host.querySelectorAll("#obtns [data-c]").forEach(function (x) { x.disabled = true; });
      host.querySelector("#osel").innerHTML = T("Gespeichert: Coding ") + c.id + " (" + c.start + "–" + c.end + ")." + (ov ? T(" Es überlappt ein anderes Coding: sieh dir das grau gestreifte Stück an.") : "");
      render(); if (ov) L().markLab("offset");
    };
  });
  host.querySelector("#oclear").onclick = function () { cod = []; render(); };
  host.querySelector("#oleg").onchange = function (e) { legacy = e.target.checked; render(); };
  render();
};
