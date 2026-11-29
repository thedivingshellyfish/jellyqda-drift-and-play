/* ==========================================================================
   jellyqda drift & play  ·  js/views/seitenfenster.js
   --------------------------------------------------------------------------
   Die drei Symbole oben rechts: Hilfe, Stand des Repositorys, Fortschritt sichern.
   Öffnen ein Seitenfenster von rechts.

   Stellt bereit: openSheet, closeSheet, sheetRepo, sheetHelp, sheetSave
   Braucht:       core/*
   ========================================================================== */
"use strict";

function openSheet(title, html, wire) {
  closeSheet();
  var ov = document.createElement("div"); ov.className = "sheet-ov"; ov.id = "sheet";
  ov.innerHTML = '<div class="sheet" role="dialog" aria-modal="true" aria-label="' + esc(title) + '"><div class="sheet-h"><h2>' + esc(title) + T('</h2><button type="button" class="iconbtn" id="sheet-x" aria-label="Schließen">✕</button></div><div class="sheet-b">') + html + "</div></div>";
  document.body.appendChild(ov);
  ov.addEventListener("click", function (e) { if (e.target === ov) closeSheet(); });
  ov.querySelector("#sheet-x").onclick = closeSheet;
  ov.querySelector("#sheet-x").focus();
  if (wire) wire(ov);
}
function closeSheet() { var o = document.getElementById("sheet"); if (o) o.remove(); }
document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeSheet(); });
function sheetRepo() {
  var commits = (D.log || []).slice(0, 10).map(function (c) { return '<div class="commit"><code>' + esc(c[0]) + '</code><span class="muted d">' + esc(c[1]) + "</span><span>" + esc(c[2]) + "</span></div>"; }).join("");
  openSheet(T("Stand des Repositorys"), T('<dl class="kv"><dt>Paket</dt><dd>jellyqda ') + esc(D.meta.version) + T("</dd><dt>Letzter Commit</dt><dd>") + esc(D.meta.rev) + "</dd><dt>Commits</dt><dd>" + D.meta.commits + T("</dd><dt>Daten gelesen am</dt><dd>") + esc(D.meta.built) + T("</dd><dt>Dateien</dt><dd>") + FILES.length + T(" (davon ") + R_FILES.length + T(" R-Dateien)</dd><dt>Funktionen</dt><dd>") + FNS.filter(function (f) { return f.kind === "R"; }).length + T(" in R, ") + FNS.filter(function (f) { return f.kind === "js"; }).length + T(" in JavaScript</dd><dt>Braucht</dt><dd>") + D.meta.imports.map(function (x) { return "<code>" + esc(x) + "</code>"; }).join(" ") + T('</dd></dl><h3 style="font-size:15px;margin:16px 0 4px">Letzte Commits</h3>') + commits +
    T('<p class="small" style="margin-top:14px"><a href="https://github.com/thedivingshellyfish/jellyqda" target="_blank" rel="noopener">Repository auf GitHub öffnen</a></p>'));
}
function sheetHelp() {
  openSheet(T("So funktioniert JellyQuest"), '<ul class="helplist">' +
    T("<li><b>Skill-Tree</b>Jede Lektion schaltet nach bestandenem Quiz (ab 80 %) die nächsten frei. Gesperrte Lektionen kannst du trotzdem lesen. Lektionen kommen Schritt für Schritt, mit kurzen Checks dazwischen.</li>") +
    T("<li><b>Antippen zum Erklären</b>Jedes gepunktet unterstrichene Wort, im Code oder im Text, erklärt sich selbst, wenn du es antippst.</li>") +
    T("<li><b>Quallen</b>Jede R-Funktion ist ein Ei. Brüte es im Brutkasten aus, zieh es mit Minispielen groß und füttere die Qualle im Aquarium mit Code.</li>") +
    T("<li><b>Code-Atlas</b>Alle Dateien, Funktionen, die JS↔R-Brücke und die Tests des Repositorys, mit echtem Quelltext.</li>") +
    T("<li><b>Spielwiese</b>Spiele (Tägliche Strömung, Reise des Klicks, Bug-Jagd, Erklär-Werkstatt, Expedition, R-Konsole), Labore (Git, SQL, Regex, Offsets, Undo, Kappa …) und Training.</li>") +
    T("<li><b>Tiefe und Muscheln</b>Mit jedem XP tauchst du tiefer (1 XP = 1,4 m). In jeder Zone warten neue Wesen. Für besondere Leistungen gibt es Muscheln für deine Sammlung.</li>") +
    T("<li><b>XP und Stufen</b>XP gibt es für Skills, verstandene Dateien, Labore, Training und Quallen. Deine Begleit-Qualle auf der Startseite wächst damit über 7 Stufen.</li>") +
    // Datenschutz: was die Seite speichert und wohin sie Verbindungen aufbaut
    T("<li id=\"datenschutz\"><b>Datenschutz</b>Keine Cookies, kein Tracking, keine Analyse. Dein Spielstand liegt nur im Speicher dieses Browsers (<code>localStorage</code>) und wird nie an einen Server geschickt. ") +
    T("Die Seite liegt bei <a href=\"https://docs.github.com/de/pages/getting-started-with-github-pages/about-github-pages#data-collection\">GitHub Pages</a> (GitHub, Inc., USA): GitHub speichert beim Aufruf aus Sicherheitsgründen deine IP-Adresse – darauf haben wir keinen Einfluss (<a href=\"https://docs.github.com/de/site-policy/privacy-policies/github-general-privacy-statement\">Datenschutzerklärung von GitHub</a>). ") +
    T("Die Schriften liegen im Projekt, es gibt keine Anfrage an Google. Nur wenn du das <strong>SQL-Labor</strong> oder die <strong>R-Konsole</strong> öffnest, lädt die Seite dafür Programmbibliotheken von jsDelivr bzw. Cloudflare (cdnjs); diese Anbieter sehen dabei deine IP-Adresse. Fragen: jellyqda {@} systemli.org</li></ul>"));
}
function sheetSave() {
  openSheet(T("Fortschritt sichern"), T('<p class="small muted" style="margin-top:0">Dein Fortschritt liegt nur in diesem Browser. Kopiere ihn als Text, um ihn zu sichern oder auf ein anderes Gerät zu übertragen.</p>') +
    T('<div class="row"><button class="btn small primary" type="button" id="bk-copy">Fortschritt kopieren</button><button class="btn small" type="button" id="bk-show">Als Text zeigen</button></div>') +
    T('<textarea id="bk-text" rows="5" style="margin-top:10px" placeholder="Hier gesicherten Fortschritt einfügen und „Übernehmen“ drücken" aria-label="Fortschritt als Text"></textarea><div class="row" style="margin-top:8px"><button class="btn small" type="button" id="bk-load">Übernehmen</button><span id="bk-msg" class="small muted"></span></div>') +
    T('<hr style="border:none;border-top:1px solid var(--line);margin:16px 0"><button class="btn small ghost" type="button" id="bk-reset">Alles zurücksetzen …</button>'), function (el) {
    var ta = el.querySelector("#bk-text"), msg = el.querySelector("#bk-msg");
    el.querySelector("#bk-show").onclick = function () { ta.value = JSON.stringify(S); ta.select(); };
    el.querySelector("#bk-copy").onclick = function () {
      var t = JSON.stringify(S); ta.value = t;
      try { navigator.clipboard.writeText(t).then(function () { toast(T("Fortschritt kopiert")); }, function () { ta.select(); msg.textContent = T("Kopieren nicht erlaubt: Der Text ist markiert, kopiere ihn von Hand."); }); }
      catch (e) { ta.select(); }
    };
    el.querySelector("#bk-load").onclick = function () {
      try { var o = JSON.parse(ta.value); if (!o || typeof o !== "object" || !o.passed) throw 0; S = Object.assign({ passed: {}, read: {}, files: {}, labs: {}, qs: {}, train: 0, days: {} }, o); save(); toast(T("Fortschritt übernommen")); closeSheet(); route(); }
      catch (e) { msg.textContent = T("Das ist kein gültiger Fortschritt. Füge den kompletten Text ein, der mit { beginnt."); }
    };
    var rb = el.querySelector("#bk-reset"), armed = false;
    rb.onclick = function () {
      if (!armed) { armed = true; rb.textContent = T("Wirklich alles löschen? Nochmal tippen"); rb.classList.remove("ghost"); setTimeout(function () { armed = false; rb.textContent = T("Alles zurücksetzen …"); rb.classList.add("ghost"); }, 4000); return; }
      S = { passed: {}, read: {}, files: {}, labs: {}, qs: {}, train: 0, days: {} }; save(); toast(T("Fortschritt gelöscht")); closeSheet(); route();
    };
  });
}
document.getElementById("infobtn").onclick = sheetRepo;
document.getElementById("helpbtn").onclick = sheetHelp;
document.getElementById("savebtn").onclick = sheetSave;
