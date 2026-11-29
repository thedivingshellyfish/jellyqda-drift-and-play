#!/usr/bin/env python3
"""jellyqda drift & play · tools/build_de.py

Builds the German page de/index.html from index.html (the English page).
Both pages load the same CSS and JS files; only the language (<html lang>),
the paths (../) and the few texts written directly in index.html differ.
All other texts come from js/ (German source, English via js/core/00-en.js).

Run from the repository root after every change to index.html:

    python3 tools/build_de.py
"""
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "index.html"
OUT = ROOT / "de" / "index.html"

SITE = "https://thedivingshellyfish.github.io/"
# English text in index.html -> German text in de/index.html (each must occur)
TEXTS = [
    ('<html lang="en">', '<html lang="de">'),
    ('content="jellyqda drift &amp; play: learn jellyqda by playing, with a skill tree, jellyfish raising, mini games and a code atlas."',
     'content="jellyqda drift &amp; play: jellyqda spielerisch lernen, mit Skill-Tree, Quallen-Aufzucht, Minispielen und Code-Atlas."'),
    ('aria-label="Start page"', 'aria-label="Startseite"'),
    ('aria-label="How drift &amp; play works" title="How drift &amp; play works"',
     'aria-label="So funktioniert drift &amp; play" title="So funktioniert drift &amp; play"'),
    ('aria-label="State of the repository" title="State of the repository"',
     'aria-label="Stand des Repositorys" title="Stand des Repositorys"'),
    ('aria-label="Save progress" title="Save progress"', 'aria-label="Fortschritt sichern" title="Fortschritt sichern"'),
    ('<a class="iconbtn langbtn" id="langbtn" href="de/" hreflang="de" lang="de" aria-label="Deutsche Version" title="Deutsche Version">DE</a>',
     '<a class="iconbtn langbtn" id="langbtn" href="../" hreflang="en" lang="en" aria-label="English version" title="English version">EN</a>'),
    ('aria-label="Switch between light and dark"', 'aria-label="Hell oder dunkel umschalten"'),
    ('aria-label="Areas"', 'aria-label="Bereiche"'),
    ('data-t="baum">Skill reef</a>', 'data-t="baum">Skill-Riff</a>'),
    ('data-t="quallen">Jellyfish <b', 'data-t="quallen">Quallen <b'),
    ('data-t="atlas">Code atlas</a>', 'data-t="atlas">Code-Atlas</a>'),
    ('data-t="spiel">Playground</a>', 'data-t="spiel">Spielwiese</a>'),
    ('data-t="glossar">Glossary</a>', 'data-t="glossar">Glossar</a>'),
    ('aria-label="Main areas"', 'aria-label="Hauptbereiche"'),
    ('<span>Jellyfish</span><b class="nbadge" id="hbadge2"', '<span>Quallen</span><b class="nbadge" id="hbadge2"'),
    ('<span>Play</span>', '<span>Spiel</span>'),
    ('<span>Glossary</span>', '<span>Glossar</span>'),
    ('jellyqda drift &amp; play is loading …', 'jellyqda drift &amp; play wird geladen …'),
    ('jellyqda is free (MIT) and runs fully offline', 'jellyqda ist frei (MIT) und läuft komplett offline'),
    ('href="' + SITE + 'jellyqda/">Project website</a>', 'href="' + SITE + 'jellyqda/de/">Projektseite</a>'),
    ('docs/wiki/Home.md">Wiki</a>', 'docs/wiki/de/Home.md">Wiki</a>'),
    ('href="' + SITE + 'jellyqda-converter/">Converter</a>', 'href="' + SITE + 'jellyqda-converter/de/">Converter</a>'),
    ('href="' + SITE + 'jellyqda-assistant/">Assistant</a>', 'href="' + SITE + 'jellyqda-assistant/de/">Assistenz</a>'),
    ('drift &amp; play on GitHub</a>', 'drift &amp; play auf GitHub</a>'),
    ('id="privbtn">Privacy</button>', 'id="privbtn">Datenschutz</button>'),
    ('<a class="langlink" href="de/" hreflang="de" lang="de">Deutsch</a>', '<a class="langlink" href="../" hreflang="en" lang="en">English</a>'),
]


def main():
    s = SRC.read_text(encoding="utf-8")
    for en, de in TEXTS:
        if s.count(en) != 1:
            sys.exit(f"build_de.py: expected exactly one {en[:70]!r} in index.html, found {s.count(en)}")
        s = s.replace(en, de)
    # the German page does not need the English lessons
    s, n = re.subn(r'<script src="content/en/lektionen-[^"]+"></script>\n', "", s)
    # relative paths one folder up (not: #anchors, absolute URLs, data:, mailto:)
    s = re.sub(r'\b(href|src)="(?!#|[a-z]+:|/|\.\./)([^"]+)"', r'\1="../\2"', s)
    s = s.replace("<!-- jellyqda drift & play", "<!-- ERZEUGT von tools/build_de.py aus ../index.html – bitte dort ändern.\n     jellyqda drift & play", 1)
    OUT.parent.mkdir(exist_ok=True)
    OUT.write_text(s, encoding="utf-8")
    print(f"{OUT.relative_to(ROOT)} written")


if __name__ == "__main__":
    main()
