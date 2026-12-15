#!/usr/bin/env bash
# Audit every route of a running template for console errors, clipping/overflow,
# unnamed controls, duplicate ids and a missing h1.
#   usage: scripts/audit/audit.sh http://localhost:4173/#   [outdir]   (vanilla: hash routes)
#          scripts/audit/audit.sh http://localhost:3000    [outdir]   (react / next: path routes)
# Needs Node 22+ and a Chromium/Chrome binary on PATH as `chromium`.
set -u
B=${1:?base url}; OUT=${2:-./audit-shots}; D="$(cd "$(dirname "$0")" && pwd)"
mkdir -p "$OUT"
OV=$(cat "$D/overflow.js"); AY=$(cat "$D/a11y.js"); fail=0
for r in / /analytics /orders /products /customers /messages /calendar /tasks /components /settings /help /signin /does-not-exist; do
  n=$(echo "$r" | tr -d /); n=${n:-dashboard}
  for w in 360 1024 1440; do
    res=$(node "$D/cdp.mjs" "$B$r" "$OUT/$n-$w.png" $w 1000 2500 "JSON.stringify([...($OV),...($AY)])" 2>&1 | tr '\n' ' ')
    case "$res" in *'eval: "[]" no console errors'*) ;; *) echo "[$n@$w] $res"; fail=1;; esac
  done
done
[ $fail = 0 ] && echo "✓ all routes clean" || echo "⚠ findings above (horizontal scrollers and decorative shapes are expected OUT/CLIP hits)"
