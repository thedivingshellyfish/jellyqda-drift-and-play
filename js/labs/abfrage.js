/* ==========================================================================
   jellyqda drift & play  ·  js/labs/abfrage.js
   --------------------------------------------------------------------------
   Abfrage-Labor: UND / ODER / NICHT über die Matrix Segmente × Codes (R/query.R).

   Stellt bereit: JQLABS.query
   Braucht:       core/* (zur Laufzeit über window.JQLW)
   ========================================================================== */
"use strict";

LABS.query = function (host) {
  var codes = ["Motivation", "Team", T("Belastung")];
  var units = [
    [T("I: Warum Pflege?"), []], [T("B: Ich wollte helfen, und das Team war super."), [0, 1]], [T("B: Das Geld reicht kaum."), [0, 2]], [T("I: Und die Nächte?"), []],
    [T("B: Nachtdienst ist hart, aber die Kolleginnen helfen."), [2, 1]], [T("B: Ich mag die Arbeit mit Menschen."), [0]], [T("B: Manchmal denke ich ans Aufhören."), [2]], [T("B: Ohne das Team wäre ich längst weg."), [1, 0, 2]]
  ].map(function (u) { var m = [false, false, false]; u[1].forEach(function (k) { m[k] = true; }); return { t: u[0], m: m }; });
  var stt = ["all", "", "none"], touched = false, LBL = { all: T("UND"), any: T("ODER"), none: T("NICHT"), "": "–" }, CYC = ["", "all", "any", "none"];
  host.innerHTML = T('<div class="lab"><h3>Abfrage-Labor</h3><p class="hint">Tippe auf einen Code, um ihn durch <b>UND</b> → <b>ODER</b> → <b>NICHT</b> → aus zu schalten. Tippe auf eine Zelle der Matrix, um ein Coding zu setzen oder zu entfernen. Das ist die logische Matrix aus <code>.mark_units()</code>.</p>') +
    '<div class="chips" id="qc"></div><div class="out" id="qr" style="margin-top:10px;min-height:0"></div><div id="qm" style="margin-top:10px"></div><p class="small" id="qn"></p></div>';
  function draw() {
    host.querySelector("#qc").innerHTML = codes.map(function (c, i) { return '<button type="button" class="chip' + (stt[i] ? " on" : "") + '" data-k="' + i + '">' + esc(c) + (stt[i] ? '<span class="qstate ' + stt[i] + '">' + LBL[stt[i]] + "</span>" : "") + "</button>"; }).join("");
    var sets = { all: [], any: [], none: [] }; stt.forEach(function (s, i) { if (s) sets[s].push(i); });
    var q = function (a) { return a.length ? "c(" + a.map(function (i) { return '"' + codes[i] + '"'; }).join(", ") + ")" : null; };
    var args = ["all", "any", "none"].filter(function (k) { return sets[k].length; }).map(function (k) { return k + " = " + q(sets[k]); });
    var valid = sets.all.length || sets.any.length;
    host.querySelector("#qr").textContent = "qda_query(" + args.join(", ") + ")" + (valid ? "" : T("\n# Fehler: Give at least one code in `all` or `any`."));
    var hits = units.map(function (u) {
      if (!valid) return false;
      var h = true;
      if (sets.all.length) h = h && sets.all.every(function (i) { return u.m[i]; });
      if (sets.any.length) h = h && sets.any.some(function (i) { return u.m[i]; });
      if (sets.none.length) h = h && sets.none.every(function (i) { return !u.m[i]; });
      return h;
    });
    host.querySelector("#qm").innerHTML = T('<div class="scroll-x"><table class="t"><thead><tr><th>Seg</th><th>Text</th>') + codes.map(function (c) { return '<th style="text-align:center">' + esc(c) + "</th>"; }).join("") + T('<th>Treffer</th></tr></thead><tbody>') +
      units.map(function (u, r) { return '<tr class="' + (hits[r] ? "hit" : "") + '"><td>' + (r + 1) + '</td><td class="small">' + esc(u.t) + "</td>" + u.m.map(function (v, k) { return '<td class="' + (v ? "cell-t" : "cell-f") + '" data-r="' + r + '" data-c="' + k + '" style="cursor:pointer" role="button" tabindex="0">' + (v ? "TRUE" : "FALSE") + "</td>"; }).join("") + "<td>" + (hits[r] ? "<b class='check ok'>✓</b>" : "") + "</td></tr>"; }).join("") + "</tbody></table></div>";
    var n = hits.filter(Boolean).length;
    host.querySelector("#qn").innerHTML = valid ? "<b>" + n + T(" Treffer.</b> ") + (sets.all.length ? T("UND: Zeilensumme der UND-Spalten = ") + sets.all.length + ". " : "") + (sets.any.length ? T("ODER: Zeilensumme > 0. ") : "") + (sets.none.length ? T("NICHT: Zeilensumme = 0.") : "") : T("Wähle mindestens einen Code für UND oder ODER.");
    if (touched && valid && sets.none.length && n) L().markLab("query");
    host.querySelectorAll("#qc [data-k]").forEach(function (b) { b.onclick = function () { var i = +b.dataset.k; stt[i] = CYC[(CYC.indexOf(stt[i]) + 1) % 4]; touched = true; draw(); }; });
    host.querySelectorAll("#qm [data-r]").forEach(function (td) { td.onclick = td.onkeydown = function (e) { if (e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return; e.preventDefault && e.type === "keydown" && e.preventDefault(); var u = units[+td.dataset.r]; u.m[+td.dataset.c] = !u.m[+td.dataset.c]; touched = true; draw(); }; });
  }
  draw();
};
