# vendor/ – third-party libraries, served from this repository

drift & play loads these two libraries from its own address, not from a CDN.
So opening the SQL lab or the R console sends no request to jsDelivr or
Cloudflare, and both work offline.

| Folder | Library | Used by | Licence |
|---|---|---|---|
| `webr-0.5.9/` | [webR](https://docs.r-wasm.org/webr/) 0.5.9: R compiled to WebAssembly | R console (`js/extras/r-konsole.js`) | binaries GPL-3, see `webr-0.5.9/LICENSE.md` (R itself: GPL-2 / GPL-3) |
| `sql.js-1.8.0/` | [sql.js](https://github.com/sql-js/sql.js) 1.8.0: SQLite compiled to JavaScript (asm.js build) | SQL lab (`js/labs/sql.js`) | MIT, see `sql.js-1.8.0/LICENSE` |

**Do not edit these files by hand.** They are made by `tools/vendor_libs.sh`
from the npm registry tarballs, which it checks against a pinned SHA-512
before unpacking. `SHA256SUMS` lists every file:

```bash
(cd vendor && sha256sum -c SHA256SUMS)
```

**Source code** (GPL): webR <https://github.com/r-wasm/webr/tree/v0.5.9>,
R <https://cran.r-project.org/sources.html>, sql.js
<https://github.com/sql-js/sql.js/tree/v1.8.0>. These libraries are only
bundled with drift & play; the licence of drift & play (`LICENSE`) does not
cover them.
