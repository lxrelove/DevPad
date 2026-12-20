#!/bin/sh
set -eu
for f in js/core.js js/workspace.js js/zip.js js/boot.js; do node --check "$f"; done
test -s index.html && test -s css/app.css
grep -q 'css/app.css' index.html
grep -q 'js/core.js' index.html
echo 'DevPad check OK'
