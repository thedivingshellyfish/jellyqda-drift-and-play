/* ==========================================================================
   jellyqda drift & play  ·  js/labs/regex.js
   --------------------------------------------------------------------------
   Regex-Labor: das Sprecher-Muster aus R/segments.R an einem Transkript testen,
   mit derselben Segment-Regel wie .auto_segments().

   Stellt bereit: JQLABS.regex, rPatterns
   Braucht:       core/* (zur Laufzeit über window.JQLW)
   ========================================================================== */
"use strict";

function rPatterns() {
  var src = (window.JQ.src["R/segments.R"] || ""), get = function (name) {
    var m = src.match(new RegExp(name.replace(/\./g, "\\.") + "\\s*<-\\s*paste0\\(([\\s\\S]*?)\\)\\s*\\n"));
    if (!m) return null;
    var parts = m[1].match(/"((?:\\.|[^"\\])*)"/g); if (!parts) return null;
    return parts.map(function (p) { return p.slice(1, -1).replace(/\\\\/g, "\\"); }).join("");
  };
  return { sp: get(".SPEAKER_PATTERN") || "^[ \\t]*(\\[?[0-9]{1,2}:[0-9]{2}(:[0-9]{2})?([.,][0-9]+)?\\]?[ \\t]*)?\\p{L}[\\p{L}\\p{N}_-]{0,24}:([ \\t]|$)",
           ts: get(".SPEAKER_TS_PATTERN") || "^[ \\t]*\\[?[0-9]{1,2}:[0-9]{2}(:[0-9]{2})?([.,][0-9]+)?\\]?[ \\t]*\\p{L}[\\p{L}\\p{N}_-]{0,24}:([ \\t]|$)" };
}
LABS.regex = function (host) {
  var P = rPatterns();
  var sample = T("Projekt: Pflege im Wandel\nPseudonym: B3\n\n[00:00:05] I: Wie kam es zu deiner Entscheidung?\n[00:00:09] B: Ich wollte mit Menschen arbeiten.\nDas war mir schon in der Schule klar.\n[00:01:12] I: Und dein erster Tag?\n[00:01:15] B: Er sagte: Willkommen im Team!\n\nNachtrag der Interviewerin: Ton war schlecht.");
  host.innerHTML = T('<div class="lab"><h3>Regex-Labor: Sprecherwechsel</h3><p class="hint">Das Muster stammt direkt aus <code>R/segments.R</code> (in JavaScript-Schreibweise, mit Unicode-Flag). Ändere das Transkript oder das Muster und sieh, welche Zeilen ein neues Segment beginnen.</p>') +
    '<label class="small" for="rp">Muster (.SPEAKER_PATTERN)</label><input type="text" id="rp" spellcheck="false" style="font-family:var(--f-mono);font-size:13px" value="' + esc(P.sp) + '">' +
    T('<label class="row small" style="margin:8px 0"><input type="checkbox" id="rts" checked style="width:auto"> wie jellyqda: ab zwei Zeilen mit Zeitstempel zählen nur noch diese (.SPEAKER_TS_PATTERN)</label>') +
    T('<div class="labsplit"><div><label class="small" for="rt">Transkript</label><textarea id="rt" rows="12" spellcheck="false">') + esc(sample) + '</textarea></div><div><div class="small" id="rinfo"></div><div id="rres" style="margin-top:6px"></div></div></div></div>';
  var rp = host.querySelector("#rp"), rt = host.querySelector("#rt"), rts = host.querySelector("#rts"), touched = false;
  function draw() {
    var re, ts;
    try { re = new RegExp(rp.value, "u"); ts = new RegExp(P.ts, "u"); rp.style.borderColor = ""; }
    catch (e) { host.querySelector("#rinfo").innerHTML = T('<span class="check no">Ungültiges Muster: ') + esc(e.message) + "</span>"; rp.style.borderColor = "var(--bad)"; return; }
    var lines = rt.value.split("\n"), isTurn = lines.map(function (l) { return re.test(l); });
    var nts = lines.filter(function (l) { return ts.test(l); }).length, useTs = rts.checked && rp.value === P.sp && nts >= 2;
    if (useTs) isTurn = lines.map(function (l) { return ts.test(l); });
    var seg = 0, open = false, html = "";
    lines.forEach(function (l, i) {
      var blank = !l.trim(), tag;
      if (blank) { open = false; tag = T('<span class="tag no">leer</span>'); }
      else if (!open || isTurn[i]) { seg++; open = true; tag = '<span class="tag">Seg ' + seg + "</span>"; }
      else tag = T('<span class="tag no">↳ weiter</span>');
      html += '<div class="regline' + (!blank && isTurn[i] ? " turn" : "") + '">' + tag + "<span>" + (esc(l) || "&nbsp;") + "</span></div>";
    });
    host.querySelector("#rinfo").innerHTML = "<b>" + seg + T(" Segmente</b> · ") + isTurn.filter(Boolean).length + T(" Sprecherzeilen · ") + nts + T(" Zeilen mit Zeitstempel") + (useTs ? T(" → <b>nur Zeitstempel-Zeilen zählen</b>") : "") + T('. Grün = beginnt einen Sprecherbeitrag.');
    host.querySelector("#rres").innerHTML = html;
  }
  [rp, rt].forEach(function (x) { x.oninput = function () { draw(); if (!touched) { touched = true; L().markLab("regex"); } }; });
  rts.onchange = draw; draw();
};
