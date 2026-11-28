/* ==========================================================================
   jellyqda drift & play  ·  js/labs/git.js
   --------------------------------------------------------------------------
   Git-Simulator: ein kleines Terminal mit Commits, Branches, Merge (auch
   Konflikten) und einer Verlaufsgrafik. Aufgaben werden automatisch abgehakt.

   Stellt bereit: JQLABS.git
   Braucht:       core/* (zur Laufzeit über window.JQLW)
   ========================================================================== */
"use strict";

LABS.git = function (host) {
  var st;
  function hex() { return Math.random().toString(16).slice(2, 9); }
  function copy(o) { return JSON.parse(JSON.stringify(o)); }
  function reset() {
    var c0 = { id: hex(), msg: "Initial commit", parents: [], branch: "main", files: { "R/coding.R": 1, "R/codes.R": 1, "README.md": 1 } };
    st = { commits: [c0], branches: { main: c0.id }, head: "main", work: copy(c0.files), index: copy(c0.files), merging: null, conflict: {}, did: {} };
  }
  reset();
  function C(id) { for (var i = 0; i < st.commits.length; i++) if (st.commits[i].id === id) return st.commits[i]; }
  function headId() { return st.branches[st.head]; }
  function tree() { return C(headId()).files; }
  function anc(a, b) { // ist a Vorfahre von b (oder gleich)?
    var stack = [b], seen = {};
    while (stack.length) { var x = stack.pop(); if (x === a) return true; if (seen[x]) continue; seen[x] = 1; C(x).parents.forEach(function (p) { stack.push(p); }); }
    return false;
  }
  function base(a, b) { var seen = {}, s = [a]; while (s.length) { var x = s.pop(); if (seen[x]) continue; seen[x] = 1; C(x).parents.forEach(function (p) { s.push(p); }); } var q = [b]; while (q.length) { var y = q.shift(); if (seen[y]) return y; C(y).parents.forEach(function (p) { q.push(p); }); } return null; }
  function diff(a, b) { var out = []; Object.keys(Object.assign({}, a, b)).sort().forEach(function (k) { if (a[k] !== b[k]) out.push(k); }); return out; }
  function words(s) { var out = [], m, re = /"([^"]*)"|'([^']*)'|(\S+)/g; while ((m = re.exec(s))) out.push(m[1] != null ? m[1] : m[2] != null ? m[2] : m[3]); return out; }
  var lines = [];
  function say(t, cls) { lines.push('<div class="' + (cls || "") + '">' + t + "</div>"); }
  function run(cmd) {
    say("$ " + esc(cmd), "in");
    var w = words(cmd.trim()); if (!w.length) return;
    if (w[0] === "clear") { lines = []; return; }
    if (w[0] === "help" || w[0] === "hilfe") {
      say(esc("Befehle: ls · edit <datei> · git status · git add <datei>|. · git commit -m \"Nachricht\" · git log --oneline · git diff · git branch [name] · git switch <name> · git switch -c <name> · git checkout -b <name> · git merge <name> · git restore . · reset · clear")); return;
    }
    if (w[0] === "reset") { reset(); lines = []; say("Neues Repository mit einem Commit auf main.", "ok"); return; }
    if (w[0] === "ls") { Object.keys(st.work).sort().forEach(function (f) { say(esc(f) + "  (Version " + st.work[f] + (st.conflict[f] ? ", KONFLIKT" : "") + ")"); }); return; }
    if (w[0] === "edit" || w[0] === "nano" || w[0] === "code") {
      var f = w[1]; if (!f) { say("Welche Datei? z. B. edit R/coding.R", "err"); return; }
      st.work[f] = (st.work[f] || 0) + 1; delete st.conflict[f];
      say("Du hast " + esc(f) + " bearbeitet" + (tree()[f] ? "." : " (neue Datei)."), "ok"); return;
    }
    if (w[0] !== "git") { say("Unbekannter Befehl. Tippe help.", "err"); return; }
    var sub = w[1], args = w.slice(2);
    if (sub === "status") {
      say("Auf Branch " + esc(st.head) + (st.merging ? " · Merge läuft" : ""));
      var staged = diff(tree(), st.index), unst = diff(st.index, st.work);
      if (staged.length) { say("Zum Commit vorgemerkt:"); staged.forEach(function (f) { say("  <span class='ok'>" + (tree()[f] ? "geändert" : "neu") + ":   " + esc(f) + "</span>"); }); }
      if (unst.length) { say("Nicht vorgemerkte Änderungen:"); unst.forEach(function (f) { say("  <span class='err'>" + (st.conflict[f] ? "KONFLIKT" : "geändert") + ":   " + esc(f) + "</span>"); }); }
      if (!staged.length && !unst.length) say("nichts zu committen, Arbeitsverzeichnis sauber");
      return;
    }
    if (sub === "add") {
      if (!args.length) { say("git add braucht eine Datei oder .", "err"); return; }
      var fs = (args[0] === "." || args[0] === "-A") ? Object.keys(st.work) : args;
      fs.forEach(function (f) { if (st.work[f] == null) { say("Pfad '" + esc(f) + "' gibt es nicht.", "err"); return; } if (st.conflict[f]) { say(esc(f) + " hat noch einen Konflikt: erst mit edit lösen.", "err"); return; } st.index[f] = st.work[f]; });
      return;
    }
    if (sub === "commit") {
      var mi = args.indexOf("-m"), msg = mi >= 0 ? args[mi + 1] : null;
      if (!msg) { say("Bitte eine Nachricht angeben: git commit -m \"…\"", "err"); return; }
      if (!diff(tree(), st.index).length && !st.merging) { say("nichts zu committen (erst git add)", "err"); return; }
      if (Object.keys(st.conflict).length) { say("Erst alle Konflikte lösen.", "err"); return; }
      var c = { id: hex(), msg: msg, parents: [headId()].concat(st.merging ? [st.merging] : []), branch: st.head, files: copy(st.index) };
      st.commits.push(c); st.branches[st.head] = c.id; st.merging = null;
      say("[" + esc(st.head) + " " + c.id + "] " + esc(msg), "ok"); return;
    }
    if (sub === "log") {
      var seen = {}, list = [], s2 = [headId()];
      while (s2.length) { var x = s2.pop(); if (seen[x]) continue; seen[x] = 1; list.push(C(x)); C(x).parents.forEach(function (p) { s2.push(p); }); }
      list.sort(function (a, b) { return st.commits.indexOf(b) - st.commits.indexOf(a); });
      list.forEach(function (c) { var lab = Object.keys(st.branches).filter(function (b) { return st.branches[b] === c.id; }); say("<span class='ok'>" + c.id + "</span> " + (lab.length ? "(" + lab.map(function (b) { return (b === st.head ? "HEAD -> " : "") + esc(b); }).join(", ") + ") " : "") + esc(c.msg) + (c.parents.length > 1 ? " <span class='in'>[Merge]</span>" : "")); });
      return;
    }
    if (sub === "diff") { var d = diff(st.index, st.work); if (!d.length) say("(keine nicht vorgemerkten Änderungen)"); d.forEach(function (f) { say("<span class='err'>--- a/" + esc(f) + "</span>"); say("<span class='ok'>+++ b/" + esc(f) + "  (Version " + st.work[f] + ")</span>"); }); return; }
    if (sub === "restore") { st.work = copy(st.index); st.conflict = {}; say("Nicht vorgemerkte Änderungen verworfen.", "ok"); return; }
    if (sub === "branch") {
      if (!args.length) { Object.keys(st.branches).forEach(function (b) { say((b === st.head ? "* " : "  ") + esc(b)); }); return; }
      if (st.branches[args[0]]) { say("Branch '" + esc(args[0]) + "' gibt es schon.", "err"); return; }
      st.branches[args[0]] = headId(); say("Branch " + esc(args[0]) + " angelegt (zeigt auf " + headId() + ").", "ok"); return;
    }
    if (sub === "switch" || sub === "checkout") {
      var create = args[0] === "-c" || args[0] === "-b", name = create ? args[1] : args[0];
      if (!name) { say("Welcher Branch?", "err"); return; }
      if (create) { if (st.branches[name]) { say("Branch '" + esc(name) + "' gibt es schon.", "err"); return; } st.branches[name] = headId(); st.head = name; st.did.branched = 1; say("Zu neuem Branch '" + esc(name) + "' gewechselt.", "ok"); return; }
      if (!st.branches[name]) { say("Branch '" + esc(name) + "' gibt es nicht.", "err"); return; }
      if (diff(tree(), st.work).length) { say("Du hast nicht committete Änderungen. Committe sie zuerst oder verwirf sie mit git restore . (In echtem Git dürfen sie manchmal mit.)", "err"); return; }
      st.head = name; st.work = copy(tree()); st.index = copy(tree()); if (name !== "main") st.did.branched = 1;
      say("Zu Branch '" + esc(name) + "' gewechselt.", "ok"); return;
    }
    if (sub === "merge") {
      var other = args[0]; if (!st.branches[other]) { say("Branch '" + esc(other || "") + "' gibt es nicht.", "err"); return; }
      if (diff(tree(), st.work).length) { say("Erst committen, dann mergen.", "err"); return; }
      var t = st.branches[other], hId = headId();
      if (anc(t, hId)) { say("Bereits aktuell."); return; }
      if (anc(hId, t)) { st.branches[st.head] = t; st.work = copy(C(t).files); st.index = copy(C(t).files); say("Fast-forward: " + esc(st.head) + " zeigt jetzt auf " + t + ".", "ok"); return; }
      var b0 = C(base(hId, t)).files, ours = C(hId).files, theirs = C(t).files, merged = copy(ours), conf = [];
      Object.keys(Object.assign({}, ours, theirs)).forEach(function (f) {
        var o = ours[f] !== b0[f], th = theirs[f] !== b0[f];
        if (th && !o) merged[f] = theirs[f];
        else if (th && o && ours[f] !== theirs[f]) conf.push(f);
      });
      st.merging = t; st.work = copy(merged); st.index = copy(merged);
      if (conf.length) {
        conf.forEach(function (f) { st.conflict[f] = 1; });
        say("KONFLIKT in " + conf.map(esc).join(", ") + ": beide Branches haben die Datei geändert.", "err");
        say("Löse ihn mit edit <datei>, dann git add <datei> und git commit -m \"Merge …\"."); return;
      }
      var mc = { id: hex(), msg: "Merge branch '" + other + "' into " + st.head, parents: [hId, t], branch: st.head, files: copy(merged) };
      st.commits.push(mc); st.branches[st.head] = mc.id; st.merging = null;
      say("Merge-Commit " + mc.id + " mit zwei Eltern erstellt.", "ok"); return;
    }
    say("Diesen git-Befehl kennt der Simulator nicht. Tippe help.", "err");
  }
  function missions() {
    var main = st.branches.main, onBranch = st.commits.some(function (c) { return c.branch !== "main"; });
    var mergedIn = st.commits.some(function (c) { return c.branch !== "main" && anc(c.id, main); });
    var m = [
      ["Bearbeite eine Datei, stage sie und committe sie auf main", st.commits.some(function (c) { return c.branch === "main" && c.parents.length === 1; })],
      ["Lege einen Branch an und wechsle hinein (git switch -c feature)", !!st.did.branched],
      ["Committe eine Änderung auf dem neuen Branch", onBranch],
      ["Wechsle zurück auf main und merge den Branch", mergedIn]
    ];
    if (m.every(function (x) { return x[1]; })) L().markLab("git");
    return m.map(function (x) { return '<div class="mission' + (x[1] ? " done" : "") + '"><span class="box">' + (x[1] ? "✓" : "") + "</span>" + esc(x[0]) + "</div>"; }).join("");
  }
  function graph() {
    var lanes = {}, ln = 0, N = st.commits.length, cols = ["#0072B2", "#E69F00", "#009E73", "#CC79A7", "#D55E00", "#56B4E9"];
    st.commits.forEach(function (c) { if (lanes[c.branch] == null) lanes[c.branch] = ln++; });
    var RH = 30, H = N * RH + 16, out = "", pos = {};
    st.commits.forEach(function (c, i) { pos[c.id] = { x: 18 + lanes[c.branch] * 22, y: 16 + (N - 1 - i) * RH }; });
    st.commits.forEach(function (c) { c.parents.forEach(function (p) { var a = pos[c.id], b = pos[p]; out += '<path d="M' + a.x + "," + a.y + " C" + a.x + "," + (a.y + RH / 2) + " " + b.x + "," + (b.y - RH / 2) + " " + b.x + "," + b.y + '" stroke="' + cols[lanes[c.branch] % 6] + '" stroke-width="2" fill="none"/>'; }); });
    var tx = 18 + ln * 22 + 8;
    st.commits.forEach(function (c) {
      var p = pos[c.id], lab = Object.keys(st.branches).filter(function (b) { return st.branches[b] === c.id; });
      out += '<circle cx="' + p.x + '" cy="' + p.y + '" r="6" fill="' + cols[lanes[c.branch] % 6] + '" stroke="var(--surface)" stroke-width="2"/>';
      out += '<text x="' + tx + '" y="' + (p.y + 4) + '">' + c.id + '</text><text class="msg" x="' + (tx + 64) + '" y="' + (p.y + 4) + '">' + esc(c.msg.length > 34 ? c.msg.slice(0, 33) + "…" : c.msg) + "</text>";
      var lx = tx + 64 + Math.min(c.msg.length, 34) * 6.6 + 10;
      lab.forEach(function (b) { var t = (b === st.head ? "HEAD → " : "") + b, w = t.length * 6.6 + 12; out += '<g class="lbl"><rect x="' + lx + '" y="' + (p.y - 9) + '" width="' + w + '" height="18" rx="9" fill="' + cols[(lanes[b] != null ? lanes[b] : 0) % 6] + '"/><text x="' + (lx + 6) + '" y="' + (p.y + 4) + '">' + esc(t) + "</text></g>"; lx += w + 6; });
    });
    return '<svg class="gitgraph" width="100%" height="' + H + '" viewBox="0 0 560 ' + H + '" preserveAspectRatio="xMinYMin meet">' + out + "</svg>";
  }
  host.innerHTML = '<div class="lab"><h3>Git-Simulator</h3><p class="hint">Tippe Befehle wie in einem echten Terminal. <code>help</code> zeigt alle. Dateien änderst du mit <code>edit R/coding.R</code>.</p>' +
    '<div class="labsplit"><div><div class="term" id="gt" aria-live="polite"></div><form class="terminput" id="gf"><input id="gi" type="text" autocomplete="off" spellcheck="false" placeholder="git status" aria-label="Befehl"><button class="btn" type="submit">⏎</button></form>' +
    '<div class="chips" style="margin-top:8px">' + ["edit R/coding.R", "git status", "git add .", "git commit -m \"Offsets prüfen\"", "git switch -c feature/kappa", "git switch main", "git merge feature/kappa", "git log --oneline"].map(function (c) { return '<button type="button" class="chip mono" data-c="' + esc(c) + '">' + esc(c) + "</button>"; }).join("") + "</div></div>" +
    '<div class="stack" style="gap:10px"><div><div class="eyebrow">Aufgaben</div><div id="gm" class="stack" style="gap:6px;margin-top:6px"></div></div><div><div class="eyebrow">Verlauf</div><div id="gg" style="overflow-x:auto"></div></div></div></div></div>';
  var T = host.querySelector("#gt"), I = host.querySelector("#gi");
  function draw() { T.innerHTML = lines.join(""); T.scrollTop = T.scrollHeight; host.querySelector("#gg").innerHTML = graph(); host.querySelector("#gm").innerHTML = missions(); }
  say("Willkommen! Ein Repository mit einem Commit auf main ist angelegt. Tippe help.", "ok"); draw();
  host.querySelector("#gf").onsubmit = function (e) { e.preventDefault(); if (I.value.trim()) { run(I.value); I.value = ""; draw(); } };
  host.querySelectorAll("[data-c]").forEach(function (b) { b.onclick = function () { run(b.dataset.c); draw(); }; });
};
