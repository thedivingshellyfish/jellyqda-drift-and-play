/* ==========================================================================
   jellyqda drift & play  ·  js/core/01-helfer.js
   --------------------------------------------------------------------------
   Kleine Helfer für alle Dateien: HTML escapen, mischen, Toast-Meldungen.
   Dazu die Kurzverweise D (Repo-Daten), C (Inhalte) und app (Hauptbereich).

   Stellt bereit: D, C, app, esc, slug, shuffle, pick, h, base, toast, ghUrl, fmtSize
   Braucht:       window.JQ (data/jq-data.js), window.JQC (content/*.js)
   ========================================================================== */
"use strict";

var D = window.JQ, C = window.JQC;
var app = document.getElementById("app");

function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
function slug(s) { return String(s).replace(/[^A-Za-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "x"; }
function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function pick(a, n) { return shuffle(a).slice(0, n); }
function h(html) { var d = document.createElement("div"); d.innerHTML = html; return d.firstElementChild; }
function base(p) { return p.split("/").pop(); }
var toastT;
function toast(msg) {
  var t = document.querySelector(".toast"); if (!t) { t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
  t.textContent = msg; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(function () { t.hidden = true; }, 2600);
}
function ghUrl(p, line) { return "https://github.com/thedivingshellyfish/jellyqda/blob/main/" + p + (line ? "#L" + line : ""); }
function fmtSize(b) { return b > 1024 ? Math.round(b / 1024) + " KB" : b + " B"; }
