#!/bin/sh
set -eu
for f in js/core.js js/workspace.js js/zip.js js/boot.js js/editor.js js/python.js js/settings.js; do node --check "$f"; done
test -s index.html && test -s css/app.css && test -s manifest.webmanifest && test -s sw.js && test -s icon.svg
grep -q 'css/app.css' index.html
grep -q 'js/core.js' index.html
grep -q 'js/python.js' sw.js
grep -q 'js/settings.js' sw.js
grep -q 'v1.2.1 beta' index.html
test -s LICENSE
grep -q 'rainbow_gradient.py' js/core.js
grep -q 'sudoku.py' js/core.js
echo 'DevPad check OK'
