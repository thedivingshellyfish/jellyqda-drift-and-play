#!/usr/bin/env bash
# jellyqda drift & play · tools/vendor_libs.sh
#
# Puts the two libraries that used to come from CDNs into vendor/, so the
# SQL lab and the R console load nothing from third parties (no IP address
# to jsDelivr or Cloudflare, works offline, the same files for everyone).
#
#   webR 0.5.9   (R as WebAssembly, for the R console)   -> vendor/webr-0.5.9/
#   sql.js 1.8.0 (SQLite in the browser, for the SQL lab) -> vendor/sql.js-1.8.0/
#
# The files come from the npm registry tarballs and are only unpacked if
# their SHA-512 matches the hash below (the same "integrity" value npm
# shows: npm view webr@0.5.9 dist.integrity). Run from the repository root:
#
#     bash tools/vendor_libs.sh
#
# Then commit vendor/. To update a library: change the version and the hash
# here, the version in js/extras/r-konsole.js or js/labs/sql.js, run again,
# delete the old folder.
set -euo pipefail

ROOT=$(cd "$(dirname "$0")/.." && pwd)
VENDOR="$ROOT/vendor"
TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT

WEBR_VERSION=0.5.9
WEBR_SHA512=Hzg6AK7+GiegMz+nrHZQLWA3q3F5Ku6WNkuUPqQN2yJXYFtRXdikMebfXUXu5MAixvoeXzWXu+bZQhJgxuz1Jg==
SQLJS_VERSION=1.8.0
SQLJS_SHA512=3HD8pSkZL+5YvYUI8nlvNILs61ALqq34xgmF+BHpqxe68yZIJ1H+sIVIODvni25+CcxHUxDyrTJUL0lE/m7afw==

fetch () {   # $1 npm name, $2 version, $3 expected sha512 (base64) -> path of the tarball
  local url="https://registry.npmjs.org/$1/-/$1-$2.tgz" out="$TMP/$1-$2.tgz" got
  echo "Downloading $url" >&2
  curl -fsSL --retry 3 -o "$out" "$url"
  got=$(openssl dgst -sha512 -binary "$out" | base64 | tr -d '\n')
  if [ "$got" != "$3" ]; then
    echo "SHA-512 of $1-$2.tgz does not match. Expected $3, got $got. Nothing changed." >&2
    exit 1
  fi
  echo "$out"
}

# ---- webR: only what the browser loads at run time --------------------------
# webr.js (main thread), webr-worker.js, R.js + R.wasm, the BLAS/LAPACK side
# modules and vfs/ (base R packages, fonts, R's share/ and doc/ files).
# Left out: the Node builds (.cjs/.mjs), source maps, type declarations,
# the REPL demo and the tests.
tgz=$(fetch webr "$WEBR_VERSION" "$WEBR_SHA512")
mkdir -p "$TMP/webr" && tar -xzf "$tgz" -C "$TMP/webr"
dst="$VENDOR/webr-$WEBR_VERSION"
rm -rf "$dst" && mkdir -p "$dst"
for f in webr.js webr-worker.js R.js R.wasm libRblas.so libRlapack.so; do
  cp "$TMP/webr/package/dist/$f" "$dst/"
done
cp -R "$TMP/webr/package/dist/vfs" "$dst/"
cp "$TMP/webr/package/LICENSE.md" "$dst/LICENSE.md"

# ---- sql.js: the asm.js build (one file, works from file:// too) ------------
tgz=$(fetch sql.js "$SQLJS_VERSION" "$SQLJS_SHA512")
mkdir -p "$TMP/sqljs" && tar -xzf "$tgz" -C "$TMP/sqljs"
dst="$VENDOR/sql.js-$SQLJS_VERSION"
rm -rf "$dst" && mkdir -p "$dst"
cp "$TMP/sqljs/package/dist/sql-asm.js" "$dst/"
cp "$TMP/sqljs/package/LICENSE" "$dst/LICENSE"

# ---- checksums of every vendored file, for review and later checks -----------
( cd "$VENDOR" && find . -type f ! -name SHA256SUMS ! -name README.md | LC_ALL=C sort | xargs sha256sum > SHA256SUMS )
du -sh "$VENDOR"/*/ >&2
echo "Done. Check with: (cd vendor && sha256sum -c SHA256SUMS)" >&2
