/* ==========================================================================
   jellyqda drift & play  ·  js/labs/00-gemeinsam.js
   --------------------------------------------------------------------------
   Gemeinsame Helfer aller Labore. Jedes Labor ist eine Funktion
   JQLABS.<name>(host), die ihr HTML in das Element host schreibt.

   Stellt bereit: L, cpLen, de, LABS (= window.JQLABS)
   Braucht:       core/* (zur Laufzeit über window.JQLW)
   ========================================================================== */
"use strict";

function L() { return window.JQLW; }
function cpLen(s) { var m = s.match(/[\uD800-\uDBFF][\uDC00-\uDFFF]/g); return s.length - (m ? m.length : 0); }
function de(x, d) { return x == null || isNaN(x) ? "–" : x.toFixed(d == null ? 2 : d).replace(".", ","); }
var LABS = window.JQLABS = {};
