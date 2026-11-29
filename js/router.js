/* ==========================================================================
   jellyqda drift & play  ·  js/router.js
   --------------------------------------------------------------------------
   Startet die App: liest den Teil nach # in der Adresse und zeigt die passende
   Ansicht. Dazu der Hell/Dunkel-Knopf (Qualle taucht auf oder ab).
   Muss als LETZTE Skript-Datei geladen werden.

   Stellt bereit: route, themeIcon
   Braucht:       alle anderen Dateien
   ========================================================================== */
"use strict";

function route() {
  var hs = decodeURIComponent(location.hash.slice(1)) || "start", m;
  try {
    if (hs === "start") return vStart();
    if (hs === "baum") return vTree();
    if (hs === "dateien") return vFiles(null);
    if (hs === "funktionen") return vFns();
    if (hs === "bruecke") return vBridge();
    if (hs === "tests") return vTests();
    if (hs === "labore") return vLabs();
    if (hs === "training") return vTraining();
    if (hs === "spiele") return vGames();
    if (hs === "stroemung") return vDaily();
    if (hs === "reise") return vJourney();
    if (hs === "bugjagd") return vBugHunt();
    if (hs === "erklaeren") return vExplain();
    if ((m = hs.match(/^erklaeren-(.+)$/))) return vExplain(m[1]);
    if (hs === "expedition") return vExpedition();
    if (hs === "r-konsole") return vRConsole();
    if ((m = hs.match(/^training-(.+)$/))) return vTraining(m[1]);
    if (hs === "glossar") return vGloss();
    if (hs === "quallen") return JQGAMES.vAquarium();
    if (hs === "brutkasten") return JQGAMES.vNursery();
    if (hs === "eier") return JQGAMES.vEggs();
    if (hs === "atlas") return vFiles(null);
    if (hs === "spiel") return vLabs();
    if ((m = hs.match(/^qualle-(.+)$/))) return JQGAMES.vJelly(m[1]);
    if ((m = hs.match(/^skill-(.+)$/))) return vSkill(m[1]);
    if ((m = hs.match(/^fn-(.+)$/))) return vFn(m[1]);
    if ((m = hs.match(/^labor-(.+)$/))) return vLab(m[1]);
    if ((m = hs.match(/^datei-(.+?)(?:-L(\d+))?$/))) {
      var p = SLUG_FILE[m[1]], ln = m[2] ? +m[2] : null;
      if (!p && m[2]) { p = SLUG_FILE[m[1] + "-L" + m[2]]; ln = null; }
      return vFiles(p, ln);
    }
  } catch (e) { app.innerHTML = T('<div class="panel">Diese Ansicht konnte nicht geladen werden: ') + esc(e.message) + "</div>"; console.error(e); return; }
  vStart();
}
// Theme
var themeBtn = document.getElementById("themebtn");
try { var th = localStorage.getItem(KEY + "-theme"); if (th) document.documentElement.setAttribute("data-theme", th); } catch (e) {}
function curTheme() { return document.documentElement.getAttribute("data-theme") || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"); }
function themeIcon() {
  var d = curTheme() === "dark";
  // Browser-Leiste in der Farbe des gewählten Designs (index.html setzt sie sonst nach Systemeinstellung)
  document.querySelectorAll('meta[name="theme-color"]').forEach(function (m) { m.setAttribute("content", d ? "#0b1317" : "#eef2f4"); });
  themeBtn.classList.toggle("down", d);
  themeBtn.setAttribute("aria-label", d ? T("Dunkel: die Qualle ist abgetaucht. Tippen zum Auftauchen (hell)") : T("Hell: die Qualle ist aufgetaucht. Tippen zum Abtauchen (dunkel)"));
  themeBtn.title = d ? T("Auftauchen (hell)") : T("Abtauchen (dunkel)");
}
themeBtn.onclick = function () {
  var nx = curTheme() === "dark" ? "light" : "dark"; document.documentElement.setAttribute("data-theme", nx);
  try { localStorage.setItem(KEY + "-theme", nx); } catch (e) {}
  themeIcon();
};
try { matchMedia("(prefers-color-scheme: dark)").addEventListener("change", themeIcon); } catch (e) {}
themeIcon();
// Language: the button and the footer link lead to the same view in the
// other language (English at the root, German under de/). The progress is
// shared, it lives in the same localStorage.
function langLinks() {
  var other = LANG === "en" ? "de" : "en";
  document.querySelectorAll("#langbtn, .foot .langlink").forEach(function (a) { a.href = langUrl(other); });
}
// Footer: "Privacy" opens the help sheet at its privacy section.
document.getElementById("privbtn").onclick = function () {
  sheetHelp();
  var d = document.getElementById("datenschutz");
  if (d) d.scrollIntoView({ block: "start" });
};
window.addEventListener("hashchange", langLinks);
langLinks();
window.addEventListener("hashchange", route);
updateLevel();
if (window.checkBadges) checkBadges();   // Muscheln aus älterem Spielstand nachtragen
route();
