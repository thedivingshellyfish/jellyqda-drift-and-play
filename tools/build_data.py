#!/usr/bin/env python3
"""Erzeugt data/jq-data.js fuer jellyqda drift & play aus einem Checkout des jellyqda-Repos.

Aufruf:  python3 tools/build_data.py /pfad/zu/jellyqda  [data/jq-data.js]
Liest R/, inst/app/www/, tests/, NAMESPACE ... und schreibt window.JQ = {...}.
"""
import json, os, re, subprocess, sys

repo = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else ".")
out = sys.argv[2] if len(sys.argv) > 2 else os.path.join(os.path.dirname(__file__), "..", "data", "jq-data.js")

def rd(p):
    with open(os.path.join(repo, p), encoding="utf-8", errors="replace") as f:
        return f.read()

def git(*a):
    try:
        return subprocess.check_output(["git", "-C", repo, *a], text=True).strip()
    except Exception:
        return ""

files = [f for f in git("ls-files").splitlines() if f]
if not files:
    for root, _, fs in os.walk(repo):
        if "/.git" in root: continue
        for f in fs: files.append(os.path.relpath(os.path.join(root, f), repo))
files.sort()

# Dateien, deren Quelltext eingebettet wird
def embed(p):
    if re.match(r"^R/.*\.R$", p): return True
    if re.match(r"^inst/app/www/(js|css)/", p): return True
    if re.match(r"^tests/testthat/.*\.R$", p): return True
    if re.match(r"^\.github/workflows/", p): return True
    if re.match(r"^inst/examples/.*\.R$", p): return True
    return p in ("DESCRIPTION", "NAMESPACE", "inst/app/www/README.md", "install_jellyqda.R",
                 ".Rbuildignore", ".gitignore", "inst/rstudio/addins.dcf", "inst/extdata/interview_01.txt",
                 "data-raw/make_extdata.R", "dev/wiki/build_wiki.sh")

exports = set(re.findall(r"^export\(([^)]+)\)", rd("NAMESPACE"), re.M)) if "NAMESPACE" in files else set()

def header_of(src, kind):
    lines = src.splitlines()
    out = []
    if kind == "R":
        for l in lines:
            if l.startswith("#'"): break
            if l.startswith("#"):
                t = l.lstrip("#").strip()
                if re.match(r"^[-=]{3,}", t) or t.endswith("----"):
                    if out: break
                    continue
                out.append(t)
            elif l.strip() == "":
                if out: break
            else: break
    else:
        m = re.match(r"\s*/\*(.*?)\*/", src, re.S)
        if m:
            for t in m.group(1).splitlines():
                t = t.strip(" *")
                if t.startswith("All js/") or t.startswith("<script>") or "Overview: ../README" in t: continue
                out.append(t)
    txt = " ".join(x for x in out if x)
    txt = re.sub(r"^jellyqda( app)? ?(::)? ?", "", txt)
    return txt.strip()

def body_end(lines, i):
    """Zeilenindex, an dem die bei Zeile i beginnende Funktion endet (Klammerzaehlung)."""
    depth = 0; started = False; instr = None
    for j in range(i, len(lines)):
        l = lines[j]; k = 0
        while k < len(l):
            ch = l[k]
            if instr:
                if ch == "\\": k += 2; continue
                if ch == instr: instr = None
            else:
                if ch in "\"'`": instr = ch
                elif ch == "#": break
                elif ch in "{(": depth += 1; started = True
                elif ch in "})": depth -= 1
            k += 1
        if started and depth <= 0:
            return j
    return len(lines) - 1

fns = []          # alle Funktionen
file_info = {}
R_DEF = re.compile(r"^([.A-Za-z_][\w.]*)\s*(?:<-|=)\s*function\s*\((.*)")
for p in files:
    if not p.endswith((".R", ".js", ".css")) or not (p.startswith("R/") or p.startswith("inst/app/www/")):
        continue
    src = rd(p); lines = src.splitlines()
    kind = "R" if p.endswith(".R") else ("js" if p.endswith(".js") else "css")
    info = {"lines": len(lines), "head": header_of(src, kind), "fns": []}
    if kind == "R":
        for i, l in enumerate(lines):
            m = R_DEF.match(l)
            if not m: continue
            name = m.group(1)
            # roxygen-Block darueber
            j = i - 1; rox = []
            while j >= 0 and lines[j].startswith("#'"):
                rox.insert(0, lines[j][2:].strip()); j -= 1
            title = ""
            for t in rox:
                if t and not t.startswith("@"): title = t; break
            params = [re.match(r"@param\s+([\w.,]+)", t).group(1) for t in rox if re.match(r"@param\s+[\w.,]+", t)]
            ret = ""
            for k2, t in enumerate(rox):
                if t.startswith("@return"):
                    ret = t[7:].strip()
                    for t2 in rox[k2+1:]:
                        if t2.startswith("@") or not t2: break
                        ret += " " + t2
                    break
            desc = []
            seen_title = False
            for t in rox:
                if t.startswith("@"): break
                if not seen_title:
                    if t: seen_title = True
                    continue
                desc.append(t)
            # Kommentar direkt drueber (ohne roxygen)
            if not title:
                j = i - 1; cm = []
                while j >= 0 and lines[j].startswith("#") and not lines[j].startswith("#'"):
                    cm.insert(0, lines[j].lstrip("#").strip()); j -= 1
                if cm and not re.match(r"^[-=]{3,}", cm[-1]): title = " ".join(cm)[:300]
            e = body_end(lines, i)
            sig = l.strip()
            k = i
            while not re.search(r"\)\s*\{?\s*$", sig) and k < e and k < i + 6:
                k += 1; sig += " " + lines[k].strip()
            sig = re.sub(r"\s*\{\s*$", "", sig)
            fns.append({"name": name, "file": p, "line": i + 1, "end": e + 1, "kind": "R",
                        "exp": name in exports, "title": title, "desc": " ".join(desc).strip()[:600],
                        "params": params, "ret": ret[:300], "sig": sig[:400]})
            info["fns"].append(name)
    elif kind == "js":
        for i, l in enumerate(lines):
            m = re.match(r"^\s*function\s+([A-Za-z_$][\w$]*)\s*\(", l) or re.match(r"^(?:var|let|const)?\s*([A-Za-z_$][\w$]*)\s*=\s*function\s*\(", l)
            if not m: continue
            if l.startswith("    "): continue
            name = m.group(1)
            j = i - 1; cm = []
            while j >= 0 and lines[j].strip().startswith("//"):
                cm.insert(0, lines[j].strip()[2:].strip()); j -= 1
            e = body_end(lines, i)
            fns.append({"name": name, "file": p, "line": i + 1, "end": e + 1, "kind": "js", "exp": False,
                        "title": " ".join(cm)[:300], "desc": "", "params": [], "ret": "", "sig": l.strip().rstrip("{").strip()})
            info["fns"].append(name)
    else:
        info["rules"] = len(re.findall(r"\{", re.sub(r"/\*.*?\*/", "", src, flags=re.S)))
        info["sections"] = [s.strip() for s in re.findall(r"/\*\s*([^*\n][^\n]{3,80}?)\s*\*/", src)][:30]
    file_info[p] = info

# Aufrufe zwischen Funktionen
byname = {}
for f in fns: byname.setdefault((f["kind"], f["name"]), f)
names_R = sorted({f["name"] for f in fns if f["kind"] == "R"}, key=len, reverse=True)
names_js = sorted({f["name"] for f in fns if f["kind"] == "js"}, key=len, reverse=True)
cache = {}
def lines_of(p):
    if p not in cache: cache[p] = rd(p).splitlines()
    return cache[p]
TOK_R = re.compile(r"(?<![\w.$])([.A-Za-z_][\w.]*)\s*\(")
TOK_JS = re.compile(r"(?<![\w$.])([A-Za-z_$][\w$]*)\s*\(")
setR = set(names_R); setJS = set(names_js)
for f in fns:
    body = "\n".join(lines_of(f["file"])[f["line"]:f["end"]])
    body = re.sub(r'"(?:\\.|[^"\\])*"' + "|'(?:\\\\.|[^'\\\\])*'", '""', body)
    body = re.sub(r"#.*" if f["kind"] == "R" else r"//.*", "", body)
    tok = TOK_R if f["kind"] == "R" else TOK_JS
    st = setR if f["kind"] == "R" else setJS
    calls = []
    for m in tok.finditer(body):
        n = m.group(1)
        if n in st and n != f["name"] and n not in calls: calls.append(n)
    f["calls"] = calls
for f in fns: f["by"] = []
for f in fns:
    for c in f["calls"]:
        g = byname.get((f["kind"], c))
        if g and f["name"] not in g["by"]: g["by"].append(f["name"])

# Bruecke Browser <-> Server
bridge = {"inputs": {}, "messages": {}}
for p in files:
    if p.startswith("R/") and p.endswith(".R"):
        src = rd(p)
        for i, l in enumerate(src.splitlines()):
            for m in re.finditer(r"input\$(\w+)", l):
                bridge["inputs"].setdefault(m.group(1), {"js": [], "r": []})["r"].append([p, i + 1])
            for m in re.finditer(r"sendCustomMessage\(\s*[\"'](\w+)[\"']", l):
                bridge["messages"].setdefault(m.group(1), {"js": [], "r": []})["r"].append([p, i + 1])
    if p.startswith("inst/app/www/js/"):
        src = rd(p)
        for i, l in enumerate(src.splitlines()):
            for m in re.finditer(r"setInputValue\(\s*['\"](\w+)['\"]", l):
                bridge["inputs"].setdefault(m.group(1), {"js": [], "r": []})["js"].append([p, i + 1])
            for m in re.finditer(r"addCustomMessageHandler\(\s*['\"](\w+)['\"]", l):
                bridge["messages"].setdefault(m.group(1), {"js": [], "r": []})["js"].append([p, i + 1])
for d in bridge.values():
    for k in d:
        for side in ("js", "r"):
            seen = []; [seen.append(x) for x in d[k][side] if x not in seen]; d[k][side] = seen[:12]

# Tests -> welche qda_-Funktionen werden benutzt
tests = {}
for p in files:
    if p.startswith("tests/testthat/test-"):
        src = rd(p)
        used = {}
        for m in re.finditer(r"\b(qda_\w+)\s*\(", src): used[m.group(1)] = used.get(m.group(1), 0) + 1
        tests[p] = {"n": len(re.findall(r"test_that\(", src)), "uses": sorted(used, key=lambda k: -used[k])[:14],
                    "names": re.findall(r"test_that\(\s*\"([^\"]+)\"", src)[:30]}

# SQL-Schema fuer das SQL-Labor
sql = []
if "R/schema.R" in files:
    s = rd("R/schema.R")
    # in der Reihenfolge des Codes, damit Indizes erst nach den migrierten Spalten kommen
    pat = re.compile(r'dbExecute\(con,\s*"(.*?)"\)|\badd_col\("(\w+)",\s*"([^"]+)"\)|\badd_col2\("(\w+)",\s*"(\w+)",\s*"([^"]+)"\)', re.S)
    for m in pat.finditer(s):
        if m.group(1) is not None:
            stmt = m.group(1).strip()
            if stmt.upper().startswith("CREATE"): sql.append(re.sub(r"\n\s+", "\n  ", stmt) + ";")
        elif m.group(2):
            sql.append('ALTER TABLE memos ADD COLUMN %s %s;' % (m.group(2), m.group(3)))
        elif m.group(4):
            sql.append('ALTER TABLE %s ADD COLUMN %s %s;' % (m.group(4), m.group(5), m.group(6)))

desc = rd("DESCRIPTION") if "DESCRIPTION" in files else ""
ver = (re.search(r"^Version:\s*(.+)$", desc, re.M) or [None, "?"])[1]
imports = re.search(r"^Imports:(.*?)^\w", desc, re.M | re.S)
suggests = re.search(r"^Suggests:(.*?)^\w", desc, re.M | re.S)
pk = lambda m: [x.strip().split(" ")[0] for x in m.group(1).replace("\n", " ").split(",") if x.strip()] if m else []

data = {
    "meta": {"version": ver, "rev": git("log", "-1", "--format=%h · %cs"), "commits": int(git("rev-list", "--count", "HEAD") or 0),
             "imports": pk(imports), "suggests": pk(suggests), "built": __import__("datetime").date.today().isoformat()},
    "tree": [[p, os.path.getsize(os.path.join(repo, p))] for p in files],
    "info": file_info,
    "fns": fns,
    "bridge": bridge,
    "tests": tests,
    "sql": sql,
    "log": [l.split("\t") for l in git("log", "-40", "--format=%h\t%cs\t%s").splitlines()],
    "src": {p: rd(p) for p in files if embed(p)},
}
with open(out, "w", encoding="utf-8") as f:
    f.write("/* automatisch erzeugt von tools/build_data.py – nicht von Hand bearbeiten */\nwindow.JQ = ")
    json.dump(data, f, ensure_ascii=False, separators=(",", ":"))
    f.write(";\n")
print("geschrieben:", out, os.path.getsize(out) // 1024, "KB;", len(fns), "Funktionen,", len(file_info), "Dateien analysiert")
