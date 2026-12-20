#!/bin/sh
set -eu
for f in js/core.js js/workspace.js js/zip.js js/boot.js js/editor.js js/python.js js/settings.js; do node --check "$f"; done
test -s index.html && test -s css/app.css && test -s manifest.webmanifest && test -s sw.js && test -s icon.svg
grep -q 'css/app.css' index.html
grep -q 'js/core.js' index.html
echo 'DevPad check OK'
