#!/bin/sh
set -eu
for f in js/core.js js/jes.js js/workspace.js js/zip.js js/boot.js js/editor.js js/python.js js/settings.js js/palette.js js/welcome.js js/projects-folder.js sw.js scripts/test-jes.js scripts/test-terminal.js; do node --check "$f"; done
node scripts/test-jes.js
node scripts/test-terminal.js
test -s index.html && test -s css/app.css && test -s manifest.webmanifest && test -s sw.js && test -s icon.svg
grep -q 'css/app.css' index.html
grep -q 'js/core.js' index.html
grep -q 'js/jes.js' index.html
grep -q 'js/jes.js' sw.js
grep -q 'js/python.js' sw.js
grep -q 'js/settings.js' sw.js
grep -q 'v1.3.3 beta' index.html
grep -q 'js/core.js?v=v1.3.3-beta' index.html
grep -q 'js/core.js?v=v1.3.3-beta' sw.js
grep -q 'show(coolPic())' index.html
test -s LICENSE
grep -q 'rainbow_gradient.py' js/core.js
grep -q 'drawing.py' js/core.js
grep -q 'sudoku.py' js/core.js
echo 'DevPad check OK'
