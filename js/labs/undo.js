/* ==========================================================================
   jellyqda drift & play  ·  js/labs/undo.js
   --------------------------------------------------------------------------
   Undo-Labor: Mini-Datenbank mit Vorher/Nachher-Schnappschüssen, Events
   und berechneten Undo/Redo-Stapeln wie in R/history.R.

   Stellt bereit: JQLABS.undo
   Braucht:       core/* (zur Laufzeit über window.JQLW)
   ========================================================================== */
"use strict";

LABS.undo = function (host) {
  var db, events, nid, did;
  var UNDOABLE = { coding_add: 1, coding_delete: 1, code_rename: 1, code_delete: 1 };
  function reset() { db = { codes: [{ id: 1, label: "Motivation" }, { id: 2, label: "Team" }], codings: [] }; events = [{ id: 1, action: "project_create", details: {} }]; nid = { codes: 3, codings: 1, ev: 2 }; did = {}; }
  reset();
  var ORDER = ["codes", "codings"];
  function rows(t, ids) { return db[t].filter(function (r) { return ids.indexOf(r.id) >= 0; }).map(function (r) { return Object.assign({}, r); }); }
  function log(action, desc, changes, extra) { events.push({ id: nid.ev++, action: action, details: Object.assign({ desc: desc }, changes ? { changes: changes } : {}, extra || {}) }); }
  function apply(changes, which) {
    // Kinder vor Eltern löschen, Eltern vor Kindern schreiben (.SNAP_ORDER)
    var by = {}; changes.forEach(function (c) { by[c.table] = c; });
    ORDER.slice().reverse().forEach(function (t) { var c = by[t]; if (!c) return; var ids = c.before.concat(c.after).map(function (r) { return r.id; }), keep = c[which].map(function (r) { return r.id; }); db[t] = db[t].filter(function (r) { return ids.indexOf(r.id) < 0 || keep.indexOf(r.id) >= 0; }); });
    ORDER.forEach(function (t) { var c = by[t]; if (!c) return; c[which].forEach(function (r) { var i = db[t].findIndex(function (x) { return x.id === r.id; }); if (i >= 0) db[t][i] = Object.assign({}, r); else db[t].push(Object.assign({}, r)); }); db[t].sort(function (a, b) { return a.id - b.id; }); });
  }
  function hist() { // wie .history_state()
    var u = [], r = [];
    events.forEach(function (e) {
      if (e.action === "undo") { u = u.filter(function (x) { return x !== e.details.undid_event_id; }); r.push(e.details.undid_event_id); }
      else if (e.action === "redo") { r = r.filter(function (x) { return x !== e.details.redid_event_id; }); u.push(e.details.redid_event_id); }
      else if (UNDOABLE[e.action]) { u.push(e.id); r = []; }
    });
    return { undo: u, redo: r };
  }
  function ev(id) { return events.filter(function (e) { return e.id === id; })[0]; }
  var acts = {
    add: function () {
      if (!db.codes.length) return T("Es gibt keinen Code mehr. Mach erst etwas rückgängig.");
      var code = db.codes[Math.floor(Math.random() * db.codes.length)], s = 1 + Math.floor(Math.random() * 400), row = { id: nid.codings++, code_id: code.id, start: s, end: s + 10 + Math.floor(Math.random() * 60) };
      db.codings.push(row); log("coding_add", T("Coding hinzugefügt: '") + code.label + T("' (Zeichen ") + row.start + "-" + row.end + ")", [{ table: "codings", before: [], after: [Object.assign({}, row)] }]);
    },
    del: function () {
      var row = db.codings[db.codings.length - 1]; if (!row) return T("Kein Coding zum Löschen da.");
      var before = [Object.assign({}, row)]; db.codings.pop(); log("coding_delete", T("Coding gelöscht: id ") + row.id, [{ table: "codings", before: before, after: [] }]);
    },
    ren: function () {
      var c = db.codes[0]; if (!c) return T("Kein Code da.");
      var before = rows("codes", [c.id]); c.label = c.label === "Motivation" ? T("Antrieb") : "Motivation";
      log("code_rename", T("Code umbenannt: '") + before[0].label + "' → '" + c.label + "'", [{ table: "codes", before: before, after: rows("codes", [c.id]) }]);
    },
    delcode: function () {
      var c = db.codes[db.codes.length - 1]; if (!c) return T("Kein Code da.");
      var cids = db.codings.filter(function (x) { return x.code_id === c.id; }).map(function (x) { return x.id; });
      var b1 = rows("codes", [c.id]), b2 = rows("codings", cids);
      db.codes = db.codes.filter(function (x) { return x.id !== c.id; }); db.codings = db.codings.filter(function (x) { return x.code_id !== c.id; });
      log("code_delete", T("Code gelöscht: '") + c.label + T("' mit ") + cids.length + " Codings", [{ table: "codes", before: b1, after: [] }, { table: "codings", before: b2, after: [] }]);
    },
    undo: function () {
      var h = hist(); if (!h.undo.length) return T("Nichts zum Rückgängigmachen.");
      var e = ev(h.undo[h.undo.length - 1]); apply(e.details.changes, "before"); did.undo = 1;
      log("undo", T("Rückgängig: ") + e.details.desc, null, { undid_event_id: e.id });
    },
    redo: function () {
      var h = hist(); if (!h.redo.length) return T("Nichts zum Wiederholen.");
      var e = ev(h.redo[h.redo.length - 1]); apply(e.details.changes, "after"); did.redo = 1;
      log("redo", T("Wiederholt: ") + e.details.desc, null, { redid_event_id: e.id });
    },
    reset: function () { reset(); }
  };
  host.innerHTML = T('<div class="lab"><h3>Undo-Labor</h3><p class="hint">Eine Mini-Datenbank mit zwei Tabellen. Jede Aktion schreibt ein Event mit Vorher/Nachher-Schnappschuss. Die Stapel werden – wie in <code>.history_state()</code> – bei jedem Schritt aus den Events neu berechnet. Aufgabe: Mach etwas rückgängig und dann wieder.</p>') +
    T('<div class="row"><button class="btn small" data-a="add" type="button">Coding hinzufügen</button><button class="btn small" data-a="del" type="button">Letztes Coding löschen</button><button class="btn small" data-a="ren" type="button">Code 1 umbenennen</button><button class="btn small" data-a="delcode" type="button">Letzten Code löschen (mit Codings)</button></div>') +
    T('<div class="row" style="margin-top:8px"><button class="btn primary small" data-a="undo" type="button">↶ Rückgängig</button><button class="btn primary small" data-a="redo" type="button">↷ Wiederholen</button><button class="btn small ghost" data-a="reset" type="button">Neu anfangen</button><span class="small muted" id="umsg"></span></div>') +
    T('<div class="labsplit" style="margin-top:12px"><div class="stack" style="gap:10px"><div><div class="eyebrow">Tabelle codes</div><div id="ucodes"></div></div><div><div class="eyebrow">Tabelle codings</div><div id="ucod"></div></div><div><div class="eyebrow">Stapel (berechnet)</div><div id="ust" class="small"></div></div></div><div><div class="eyebrow">Tabelle events (Audit-Trail)</div><div id="uev" style="max-height:420px;overflow:auto"></div></div></div></div>');
  function tbl(rs, cols) { return '<div class="scroll-x"><table class="t"><thead><tr>' + cols.map(function (c) { return "<th>" + c + "</th>"; }).join("") + "</tr></thead><tbody>" + (rs.length ? rs.map(function (r) { return "<tr>" + cols.map(function (c) { return "<td>" + esc(r[c]) + "</td>"; }).join("") + "</tr>"; }).join("") : '<tr><td colspan="' + cols.length + T('" class="muted small">leer</td></tr>')) + "</tbody></table></div>"; }
  function draw() {
    var h = hist();
    host.querySelector("#ucodes").innerHTML = tbl(db.codes, ["id", "label"]);
    host.querySelector("#ucod").innerHTML = tbl(db.codings, ["id", "code_id", "start", "end"]);
    host.querySelector("#ust").innerHTML = "Undo: " + (h.undo.length ? h.undo.map(function (i) { return "<code>#" + i + "</code>"; }).join(" ") : T("<span class='muted'>leer</span>")) + "<br>Redo: " + (h.redo.length ? h.redo.map(function (i) { return "<code>#" + i + "</code>"; }).join(" ") : T("<span class='muted'>leer</span>")) + T("<br><span class='muted'>Beachte: AUTOINCREMENT vergibt ids nie doppelt, auch nach dem Löschen.</span>");
    host.querySelector("#uev").innerHTML = events.slice().reverse().map(function (e) {
      return '<details class="small" style="border-bottom:1px solid var(--line);padding:5px 0"><summary><code>#' + e.id + "</code> <b>" + esc(e.action) + "</b> " + esc(e.details.desc || "") + '</summary><div class="out" style="margin-top:6px">' + esc(JSON.stringify(e.details, null, 1)) + "</div></details>";
    }).join("");
    if (did.undo && did.redo) L().markLab("undo");
  }
  host.querySelectorAll("[data-a]").forEach(function (b) { b.onclick = function () { var m = acts[b.dataset.a](); host.querySelector("#umsg").textContent = m || ""; draw(); }; });
  acts.add(); acts.add(); draw();
};
