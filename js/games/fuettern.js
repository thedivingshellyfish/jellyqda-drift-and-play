/* ==========================================================================
   jellyqda drift & play  ·  js/games/fuettern.js
   --------------------------------------------------------------------------
   Füttern: Futter ist Code. Blöcke +35, abtippen +60, aus dem Kopf +100.

   Stellt bereit: runFeed
   Braucht:       core/* (zur Laufzeit über window.JQLW.api)
   ========================================================================== */
"use strict";

function runFeed(host, f, onEnd) {
  gameParsons(host, f, function (ok, why, mode, target) {
    var amt = !ok ? 10 : mode === "head" ? 100 : mode === "type" ? 60 : 35, xp = !ok ? 0 : mode === "head" ? 10 : mode === "type" ? 5 : 2;
    feed(f.id, amt, xp, ok && mode !== "blocks");
    var box = host.querySelector(".fb");
    box.innerHTML = '<div class="why"><b class="check ' + (ok ? "ok" : "no") + '">' + (ok ? ({ blocks: T("Lecker! "), type: T("Bonus-Futter! "), head: T("Super-Futter aus dem Kopf! ") }[mode]) + "+" + amt + T(" Aufmerksamkeit, +") + xp + " XP" : T("Das war nicht ganz richtig. Ein paar Krümel: +10 Aufmerksamkeit.")) + "</b></div>" + (!ok && target ? cb(target.join("\n")) : "") + T('<div class="row" style="margin-top:10px"><button class="btn primary" type="button" data-n>Fertig</button></div>');
    box.querySelector("[data-n]").onclick = function () { onEnd(); };
  }, { mode: host._mode });
}
G.feedRound = runFeed;
