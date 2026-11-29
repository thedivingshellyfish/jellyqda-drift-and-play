/* ==========================================================================
   jellyqda drift & play  ·  js/core/06-quiz.js
   --------------------------------------------------------------------------
   Die Quiz-Maschine: Multiple Choice, Reihenfolge und Eingabe. Merkt sich jede
   Antwort (für das Training) und lässt passende Quallen wachsen.

   Stellt bereit: runQuiz, norm
   Braucht:       05-markdown.js, 03-fortschritt.js
   ========================================================================== */
"use strict";

function norm(s) { return String(s).toLowerCase().replace(/\(\)$/, "").replace(/\s+/g, " ").trim(); }
// runQuiz(host, fragen, {onDone(score, details), title})
function runQuiz(host, qs, opt) {
  opt = opt || {};
  var i = 0, res = [];
  function prog() { return '<div class="prog">' + qs.map(function (_, k) { return "<i class='" + (k < res.length ? (res[k] ? "ok" : "no") : (k === i ? "cur" : "")) + "'></i>"; }).join("") + "</div>"; }
  function record(ok) {
    var q = qs[i]; res.push(ok);
    if (q.qid) { var st = S.qs[q.qid] || { n: 0, ok: 0 }; st.n++; if (ok) st.ok++; st.last = Date.now(); st.lastOk = ok; S.qs[q.qid] = st; }
    if (ok && q.fn && window.JQGAMES && S.jelly && S.jelly[q.fn]) JQGAMES.grow(q.fn, 5);
    touch(); save();
  }
  function feedback(ok, why) {
    var box = host.querySelector(".fb");
    box.innerHTML = '<div class="why"><b class="check ' + (ok ? "ok" : "no") + '">' + (ok ? T("Richtig.") : T("Nicht ganz.")) + "</b> " + (why ? inline(why) : "") + '</div><div class="row" style="margin-top:12px"><button class="btn primary" type="button" data-next>' + (i + 1 < qs.length ? T("Weiter") : T("Auswerten")) + "</button></div>";
    box.querySelector("[data-next]").onclick = function () { i++; i < qs.length ? show() : done(); };
    box.querySelector("[data-next]").focus();
  }
  function show() {
    var q = qs[i], t = q.t || "mc";
    var head = prog() + T('<div class="eyebrow">Frage ') + (i + 1) + T(" von ") + qs.length + (q.src ? " · " + esc(q.src) : "") + '</div><p class="q">' + inline(q.q) + "</p>" + (q.code ? codeBlock({ code: q.code, lang: q.lang || "r", nums: false }) : "");
    if (t === "mc") {
      var idx = shuffle(q.o.map(function (_, k) { return k; }));
      host.innerHTML = '<div class="quiz">' + head + '<div class="opts">' + idx.map(function (k) { return '<button type="button" class="opt" data-k="' + k + '">' + inline(q.o[k]) + "</button>"; }).join("") + '</div><div class="fb"></div></div>';
      host.querySelectorAll(".opt").forEach(function (b) {
        b.onclick = function () {
          var k = +b.dataset.k, ok = k === q.a;
          host.querySelectorAll(".opt").forEach(function (x) { x.disabled = true; if (+x.dataset.k === q.a) x.classList.add("right"); });
          if (!ok) b.classList.add("wrong");
          record(ok); feedback(ok, q.w);
        };
      });
    } else if (t === "order") {
      var picked = [], pool = shuffle(q.items.map(function (_, k) { return k; }));
      host.innerHTML = '<div class="quiz">' + head + T('<p class="small muted">Tippe die Schritte in der richtigen Reihenfolge an. Ein Tipp auf einen gewählten Schritt nimmt ihn zurück.</p><div class="order-picked"></div><div class="order-pool"></div><div class="row" style="margin-top:10px"><button class="btn primary" type="button" data-check disabled>Prüfen</button></div><div class="fb"></div></div>');
      var P = host.querySelector(".order-picked"), O = host.querySelector(".order-pool"), B = host.querySelector("[data-check]");
      var draw = function () {
        P.innerHTML = picked.map(function (k) { return '<button type="button" class="opt" data-k="' + k + '">' + inline(q.items[k]) + "</button>"; }).join("");
        O.innerHTML = pool.filter(function (k) { return picked.indexOf(k) < 0; }).map(function (k) { return '<button type="button" class="opt" data-k="' + k + '">' + inline(q.items[k]) + "</button>"; }).join("");
        P.querySelectorAll(".opt").forEach(function (b) { b.onclick = function () { picked.splice(picked.indexOf(+b.dataset.k), 1); draw(); }; });
        O.querySelectorAll(".opt").forEach(function (b) { b.onclick = function () { picked.push(+b.dataset.k); draw(); }; });
        B.disabled = picked.length !== q.items.length;
      };
      draw();
      B.onclick = function () {
        var ok = picked.every(function (k, j) { return k === j; });
        P.querySelectorAll(".opt").forEach(function (b, j) { b.disabled = true; b.classList.add(+b.dataset.k === j ? "right" : "wrong"); });
        B.disabled = true;
        record(ok); feedback(ok, (ok ? "" : T("Richtige Reihenfolge: ")) + (ok ? (q.w || "") : q.items.map(function (x, j) { return (j + 1) + ". " + x; }).join(" · ")));
      };
    } else {
      host.innerHTML = '<div class="quiz">' + head + T('<div class="row"><input type="text" id="qin" autocomplete="off" spellcheck="false" style="max-width:420px" aria-label="Antwort"><button class="btn primary" type="button" data-check>Prüfen</button></div><div class="fb"></div></div>');
      var inp = host.querySelector("#qin"), btn = host.querySelector("[data-check]");
      var go = function () {
        if (!inp.value.trim()) return;
        var ok = q.a.some(function (a) { return norm(a) === norm(inp.value); });
        inp.disabled = true; btn.disabled = true;
        record(ok); feedback(ok, (ok ? "" : T("Erwartet: `") + q.a[0] + "`. ") + (q.w || ""));
      };
      btn.onclick = go; inp.onkeydown = function (e) { if (e.key === "Enter") go(); };
      inp.focus();
    }
  }
  function done() {
    var n = res.filter(Boolean).length, sc = qs.length ? n / qs.length : 0;
    host.innerHTML = '<div class="quiz">' + prog() + '<div class="result"><b class="big">' + Math.round(sc * 100) + ' %</b><p>' + n + T(" von ") + qs.length + T(" richtig. ") + (opt.passText ? opt.passText(sc) : "") + T('</p><div class="row" style="justify-content:center"><button class="btn" type="button" data-again>Noch einmal</button>') + (opt.extra || "") + "</div></div></div>";
    host.querySelector("[data-again]").onclick = function () { runQuiz(host, opt.regen ? opt.regen() : shuffle(qs), opt); };
    if (opt.onDone) opt.onDone(sc, host);
  }
  if (!qs.length) { host.innerHTML = T('<p class="muted">Keine Fragen vorhanden.</p>'); return; }
  show();
}
