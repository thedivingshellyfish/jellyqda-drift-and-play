/* ==========================================================================
   jellyqda drift & play  ·  js/labs/kappa.js
   --------------------------------------------------------------------------
   Kappa-Labor: zwei Codierende, Vierfeldertafel, Kappa, Alpha und Bewertung
   (Port von .ic_stats() aus R/intercoder_stats.R).

   Stellt bereit: JQLABS.kappa, icStats, icRating
   Braucht:       core/* (zur Laufzeit über window.JQLW)
   ========================================================================== */
"use strict";

function icStats(a, b, c, d) { // Port von .ic_stats() aus R/intercoder_stats.R
  var n = a + b + c + d, po = n > 0 ? (a + d) / n : NaN, pe = n > 0 ? ((a + b) * (a + c) + (c + d) * (b + d)) / (n * n) : NaN;
  var kappa = !isNaN(pe) && pe < 1 ? (po - pe) / (1 - pe) : NaN, bp = n > 0 ? 2 * po - 1 : NaN;
  var m = 2 * n, n1 = 2 * a + b + c, n0 = 2 * d + b + c, alpha = n > 0 && n1 > 0 && n0 > 0 ? 1 - (m - 1) * (b + c) / (n1 * n0) : NaN;
  return { po: po, pe: pe, kappa: kappa, bp: bp, alpha: alpha };
}
function icRating(k) { if (isNaN(k)) return "–"; var lab = [T("schlecht"), T("etwas"), T("ausreichend"), T("mittelmäßig"), T("substanziell"), T("fast vollkommen")], br = [0, 0.205, 0.405, 0.605, 0.805], i = 0; while (i < br.length && k >= br[i]) i++; return lab[i]; }
LABS.kappa = function (host) {
  var A = [1, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0, 0], B = [1, 0, 0, 1, 0, 1, 1, 0, 0, 1, 0, 0], manual = null, touched = false;
  host.innerHTML = T('<div class="lab"><h3>Kappa-Labor</h3><p class="hint">Zwei Personen haben 12 Segmente mit dem Code „Belastung“ codiert. Tippe auf die Kästchen, um ihre Entscheidungen zu ändern, oder gib die Vierfeldertafel direkt ein. Aufgabe: Bring Kappa auf „substanziell“ (ab 0,605).</p>') +
    '<div class="scroll-x"><table class="t" style="width:auto"><tbody><tr><th>Segment</th>' + A.map(function (_, i) { return '<th style="text-align:center">' + (i + 1) + "</th>"; }).join("") + '</tr><tr><th>Person A</th>' + A.map(function (_, i) { return '<td><button class="toggle-u" type="button" data-p="A" data-i="' + i + '" aria-label="Person A, Segment ' + (i + 1) + '"></button></td>'; }).join("") + '</tr><tr><th>Person B</th>' + B.map(function (_, i) { return '<td><button class="toggle-u" type="button" data-p="B" data-i="' + i + '" aria-label="Person B, Segment ' + (i + 1) + '"></button></td>'; }).join("") + "</tr></tbody></table></div>" +
    T('<div class="labsplit" style="margin-top:12px"><div><div class="eyebrow">Vierfeldertafel</div><table class="t" style="margin-top:6px"><thead><tr><th></th><th>B: ja</th><th>B: nein</th></tr></thead><tbody><tr><th>A: ja</th><td><input type="number" min="0" id="ka" aria-label="a: beide"> <span class="small muted">a = beide</span></td><td><input type="number" min="0" id="kb" aria-label="b: nur A"> <span class="small muted">b = nur A</span></td></tr><tr><th>A: nein</th><td><input type="number" min="0" id="kc" aria-label="c: nur B"> <span class="small muted">c = nur B</span></td><td><input type="number" min="0" id="kd" aria-label="d: keiner"> <span class="small muted">d = keiner</span></td></tr></tbody></table><p class="small muted" id="kmode"></p></div>') +
    '<div><div class="statbox" id="ks"></div><div class="out" id="kf" style="margin-top:10px;min-height:0"></div></div></div></div>';
  var inp = { a: host.querySelector("#ka"), b: host.querySelector("#kb"), c: host.querySelector("#kc"), d: host.querySelector("#kd") };
  function counts() { if (manual) return manual; var r = { a: 0, b: 0, c: 0, d: 0 }; A.forEach(function (x, i) { var y = B[i]; if (x && y) r.a++; else if (x) r.b++; else if (y) r.c++; else r.d++; }); return r; }
  function draw() {
    host.querySelectorAll(".toggle-u").forEach(function (t) { var v = (t.dataset.p === "A" ? A : B)[+t.dataset.i]; t.className = "toggle-u" + (v ? (t.dataset.p === "A" ? " on" : " onb") : ""); t.textContent = v ? "✓" : ""; t.disabled = !!manual; });
    var k = counts(); ["a", "b", "c", "d"].forEach(function (x) { if (document.activeElement !== inp[x]) inp[x].value = k[x]; });
    var s = icStats(k.a, k.b, k.c, k.d), n = k.a + k.b + k.c + k.d;
    host.querySelector("#kmode").innerHTML = manual ? T('Zahlen von Hand eingegeben. <button class="btn small" type="button" id="kback">Zurück zu den Segmenten</button>') : T("Berechnet aus den 12 Segmenten.");
    var kb = host.querySelector("#kback"); if (kb) kb.onclick = function () { manual = null; draw(); };
    host.querySelector("#ks").innerHTML = [[T("Übereinstimmung p₀"), de(s.po)], [T("Zufall pₑ"), de(s.pe)], [T("Cohens Kappa"), de(s.kappa)], [T("Bewertung"), icRating(s.kappa)], ["Brennan & Prediger", de(s.bp)], [T("Krippendorffs Alpha"), de(s.alpha)]].map(function (x) { return "<div><b>" + esc(x[1]) + "</b><span>" + x[0] + "</span></div>"; }).join("");
    host.querySelector("#kf").textContent = "n  = " + n + "\np0 = (a + d) / n = (" + k.a + " + " + k.d + ") / " + n + " = " + de(s.po, 3) + "\npe = ((a+b)(a+c) + (c+d)(b+d)) / n² = " + de(s.pe, 3) + "\nκ  = (p0 − pe) / (1 − pe) = " + de(s.kappa, 3) + (isNaN(s.kappa) ? T("   (undefiniert: pe = 1)") : "");
    if (touched && s.kappa >= 0.605) L().markLab("kappa");
  }
  host.querySelectorAll(".toggle-u").forEach(function (t) { t.onclick = function () { var arr = t.dataset.p === "A" ? A : B, i = +t.dataset.i; arr[i] = arr[i] ? 0 : 1; touched = true; draw(); }; });
  Object.keys(inp).forEach(function (x) { inp[x].oninput = function () { var k = counts(); manual = { a: k.a, b: k.b, c: k.c, d: k.d }; manual[x] = Math.max(0, parseInt(inp[x].value, 10) || 0); touched = true; draw(); }; });
  draw();
};
