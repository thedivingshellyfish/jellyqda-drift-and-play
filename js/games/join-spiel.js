/* ==========================================================================
   jellyqda drift & play  ·  js/games/join-spiel.js
   --------------------------------------------------------------------------
   Mini-Spiel „Sei selbst der JOIN“: Markierungen mit dem passenden Dokument
   verbinden. Wird im SQL-Labor benutzt.

   Stellt bereit: G.joinGame
   Braucht:       core/* (zur Laufzeit über window.JQLW.api)
   ========================================================================== */
"use strict";

G.joinGame = function (host, onDone) {
  var src = [[1, "Interview_01.txt"], [2, "Interview_02.txt"]];
  var cod = shuffle([[1, 1, "intrinsisch"], [2, 1, "Team"], [3, 1, T("Belastung")], [4, 2, "extrinsisch"], [5, 2, "Team"], [6, 2, T("Belastung")]]);
  var sel = null, done = {}, wrong = 0;
  function draw() {
    var all = Object.keys(done).length === cod.length;
    host.innerHTML = T('<p class="q" style="margin:0 0 4px">Mini-Spiel: Sei selbst der JOIN.</p><p class="small" style="margin:0 0 10px">Links stehen Markierungen. Sie kennen ihr Dokument nur als Nummer (<code>source_id</code>). Tippe eine Markierung an, dann rechts das Dokument mit der <b>passenden id</b>. Genau das macht <code>JOIN sources s ON s.id = c.source_id</code>.</p>') +
      '<div class="joingrid"><div><div class="eyebrow">codings c</div>' + cod.map(function (c) { return '<button type="button" class="jrow' + (sel === c[0] ? " sel" : "") + (done[c[0]] ? " ok" : "") + '" data-c="' + c[0] + '" ' + (done[c[0]] ? "disabled" : "") + '><span>id ' + c[0] + "</span><span>source_id <b>" + c[1] + "</b></span><span class='muted'>" + esc(c[2]) + "</span></button>"; }).join("") + '</div><div><div class="eyebrow">sources s</div>' +
      src.map(function (s) { return '<button type="button" class="jrow" data-s="' + s[0] + '"><span>id <b>' + s[0] + "</b></span><span>" + esc(s[1]) + "</span></button>"; }).join("") + T('<p class="small muted" style="margin-top:8px">Fehlversuche: ') + wrong + "</p></div></div>" +
      (all ? T('<div class="why" style="margin-top:12px"><b class="check ok">Alle verbunden!</b> Das Ergebnis, das die Datenbank jetzt zurückgibt:</div><div class="scroll-x"><table class="t"><thead><tr><th>c.id</th><th>c.source_id</th><th>s.id</th><th>s.name</th></tr></thead><tbody>') + cod.slice().sort(function (a, b) { return a[0] - b[0]; }).map(function (c) { return "<tr><td>" + c[0] + "</td><td>" + c[1] + "</td><td>" + c[1] + "</td><td>" + esc(src[c[1] - 1][1]) + "</td></tr>"; }).join("") + T('</tbody></table></div><p class="small">Siehst du es? In jeder Zeile ist <code>s.id</code> gleich <code>c.source_id</code>. Das ist die Bedingung hinter <code>ON</code>.</p>') : "");
    host.querySelectorAll("[data-c]").forEach(function (b) { b.onclick = function () { sel = +b.dataset.c; draw(); }; });
    host.querySelectorAll("[data-s]").forEach(function (b) {
      b.onclick = function () {
        if (sel == null) { A().toast(T("Tippe zuerst links eine Markierung an.")); return; }
        var c = cod.filter(function (x) { return x[0] === sel; })[0];
        if (c[1] === +b.dataset.s) { done[sel] = 1; sel = null; } else { wrong++; A().toast(T("Passt nicht: source_id ist ") + c[1] + T(", nicht ") + b.dataset.s + "."); }
        draw(); if (Object.keys(done).length === cod.length && onDone) onDone(wrong);
      };
    });
  }
  draw();
};
