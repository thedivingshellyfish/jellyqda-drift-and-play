/* ==========================================================================
   jellyqda drift & play  ·  js/core/00-sprache.js
   --------------------------------------------------------------------------
   Two languages, as in the whole jellyqda family: English at the root
   (index.html, <html lang="en">), German under de/ (de/index.html,
   <html lang="de">). The page itself says which language it is.

   The source texts in js/ are German. T("deutscher Text") returns the text
   unchanged on the German page and the English version from I18N_EN
   (js/core/00-en.js) on the English page, like .t() in the jellyqda app.
   Texts that are missing in I18N_EN stay German, so nothing breaks.
   TF("Noch {1} XP bis {2}", a, b) does the same with placeholders, for
   sentences whose word order differs between the languages.

   The progress (localStorage) is shared by both languages: switching the
   language keeps your XP, skills and jellyfish.

   Stellt bereit: LANG, T, TF, langUrl
   ========================================================================== */
"use strict";

var LANG = /^en/i.test(document.documentElement.getAttribute("lang") || "") ? "en" : "de";

function T(s) {
  if (LANG === "de" || typeof I18N_EN === "undefined") return s;
  var e = I18N_EN[s];
  return e == null ? s : e;
}
function TF(s) {
  var a = arguments;
  return T(s).replace(/\{(\d)\}/g, function (m, i) { return a[+i] == null ? "" : String(a[+i]); });
}
// Address of the same view in the other language (keeps the #hash).
function langUrl(to) {
  var h = location.hash || "";
  if (to === "de") return (LANG === "de" ? "./" : "de/") + h;
  return (LANG === "de" ? "../" : "./") + h;
}
