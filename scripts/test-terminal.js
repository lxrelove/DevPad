/* Headless test for the DevPad JES terminal (command area).
   Loads js/core.js + js/jes.js + js/editor.js in a vm with a minimal DOM
   stub, simulates Run of a file that only defines coolPic(), then typing
   show(coolPic()) in the terminal like in JES.
   Run: node scripts/test-terminal.js */
'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

class FakeImageData {
  constructor(width, height) {
    this.width = width;
    this.height = height;
    this.data = new Uint8ClampedArray(width * height * 4);
  }
}

function makeCtx(canvas) {
  return {
    canvas,
    fillStyle: '', font: '',
    putImageDataCalls: [],
    createLinearGradient: () => ({ addColorStop() {} }),
    fillRect() {}, clearRect() {}, strokeRect() {}, beginPath() {}, arc() {}, fill() {},
    moveTo() {}, lineTo() {}, closePath() {}, fillText() {}, drawImage() {},
    getImageData: (x, y, w, h) => new FakeImageData(w, h),
    putImageData(data, x, y) { this.putImageDataCalls.push({ data, x, y }); }
  };
}

class FakeElement {
  constructor(tag) {
    this.tagName = String(tag || 'div').toUpperCase();
    this.children = [];
    this.style = {};
    this.dataset = {};
    this.value = '';
    this.textContent = '';
    this.innerHTML = '';
    this.className = '';
    this.title = '';
    this.id = '';
    this.width = 300;
    this.height = 150;
    this.scrollTop = 0;
    this.scrollHeight = 0;
    this.clientHeight = 100;
    this.selectionStart = 0;
    this.selectionEnd = 0;
    this.disabled = false;
    this._listeners = {};
    this._ctx = null;
    const classes = new Set();
    this.classList = {
      add: (...c) => c.forEach(x => classes.add(x)),
      remove: (...c) => c.forEach(x => classes.delete(x)),
      toggle: (c, force) => { if (force === undefined) { classes.has(c) ? classes.delete(c) : classes.add(c); } else if (force) classes.add(c); else classes.delete(c); },
      contains: c => classes.has(c)
    };
  }
  appendChild(child) { this.children.push(child); return child; }
  remove() {}
  setAttribute() {}
  getAttribute() { return null; }
  addEventListener(type, fn) { (this._listeners[type] = this._listeners[type] || []).push(fn); }
  dispatch(type, event) { (this._listeners[type] || []).forEach(fn => fn(event || {})); }
  click() { if (this.onclick) this.onclick({ stopPropagation() {} }); this.dispatch('click', {}); }
  focus() {}
  select() {}
  setSelectionRange(a, b) { this.selectionStart = a; this.selectionEnd = b; }
  setRangeText() {}
  scrollIntoView() {}
  querySelector() { return null; }
  getContext() { if (!this._ctx) this._ctx = makeCtx(this); return this._ctx; }
  toBlob(cb) { cb(null); }
}

const elements = new Map();
function el(id) {
  if (!elements.has(id)) { const e = new FakeElement('div'); e.id = id; elements.set(id, e); }
  return elements.get(id);
}
const canvas = el('canvas'); canvas.width = 640; canvas.height = 420;
const editor = el('editor');
const output = el('output');
const terminalInput = el('terminalInput');

const storage = new Map();
const sandbox = {
  console,
  setTimeout, clearTimeout, setInterval, clearInterval,
  ImageData: FakeImageData,
  localStorage: {
    getItem: k => (storage.has(k) ? storage.get(k) : null),
    setItem: (k, v) => storage.set(k, String(v)),
    removeItem: k => storage.delete(k)
  },
  document: {
    title: '',
    body: new FakeElement('body'),
    documentElement: Object.assign(new FakeElement('html'), { style: { setProperty() {} } }),
    getElementById: id => (id === 'themeSelect' || id === 'minimap' ? null : el(id)),
    createElement: tag => new FakeElement(tag),
    querySelector: () => new FakeElement('header'),
    querySelectorAll: () => [],
    addEventListener() {}
  },
  getComputedStyle: () => ({ backgroundColor: '#000' }),
  URL: { createObjectURL: () => 'blob:fake', revokeObjectURL() {} },
  Blob: class Blob {},
  Image: class Image {},
  prompt: () => null,
  alert: () => {},
  addEventListener() {},
  innerWidth: 1200
};
sandbox.window = sandbox;
sandbox.globalThis = sandbox;
let previewOpened = null;
sandbox.togglePreview = force => { previewOpened = force; };
vm.createContext(sandbox);

const root = path.join(__dirname, '..');
for (const file of ['js/core.js', 'js/jes.js', 'js/editor.js']) {
  vm.runInContext(fs.readFileSync(path.join(root, file), 'utf8'), sandbox, { filename: file });
}

const runtime = sandbox.DevPadRuntime;
assert.ok(runtime, 'window.DevPadRuntime exposed by core.js');

function typeInTerminal(line) {
  terminalInput.value = line;
  terminalInput.dispatch('keydown', { key: 'Enter', preventDefault() {} });
}
function nonWhiteCount(pic) {
  let n = 0;
  for (let i = 0; i < pic.data.data.length; i += 4) {
    if (pic.data.data[i] !== 255 || pic.data.data[i + 1] !== 255 || pic.data.data[i + 2] !== 255) n++;
  }
  return n;
}

/* 1) Run a file that ONLY defines coolPic() (JES Load), then call it
      from the terminal: show(coolPic()) must draw in the preview. */
const files = runtime.getFiles();
assert.ok(files.length > 0, 'files exposed to terminal');
const pyFile = files.find(f => f.name.endsWith('.py'));
assert.ok(pyFile, 'a .py file exists');
// Activate the .py tab through the same global the UI uses.
vm.runInContext('switchTo(' + pyFile.id + ')', sandbox);
editor.value = [
  'def coolPic():',
  '    pic = makeEmptyPicture(640, 480)',
  '    for index in range(25, 1, -1):',
  '        color = makeColor(index * 10, index * 5, index)',
  '        addRectFilled(pic, 0, 0, index * 10, index * 10, color)',
  '    return pic',
  ''
].join('\n');
previewOpened = null;
vm.runInContext('run()', sandbox);
assert.match(output.textContent, /Run completato/, 'run completes');
assert.strictEqual(runtime.getLastPic(), null, 'def only: nothing drawn yet');

typeInTerminal('show(coolPic())');
const pic = runtime.getLastPic();
assert.ok(pic && pic.width === 640 && pic.height === 480, 'terminal show(coolPic()) creates the picture');
assert.ok(nonWhiteCount(pic) > 10000, 'coolPic rectangles drawn from terminal');
assert.strictEqual(canvas.width, 640, 'preview canvas resized to picture');
assert.ok(canvas.getContext('2d').putImageDataCalls.length > 0, 'preview canvas painted');
assert.strictEqual(previewOpened, true, 'preview panel opened');
assert.match(output.textContent, />>> show\(coolPic\(\)\)/, 'command echoed with >>> prompt');
assert.match(output.textContent, /Picture\(640x480\)/, 'picture result echoed readably');

/* 2) Direct JES commands without a previous Run definition. */
typeInTerminal('pic2 = makeEmptyPicture(200, 200)');
typeInTerminal('addRectFilled(pic2, 0, 0, 50, 50, red)');
typeInTerminal('show(pic2)');
assert.strictEqual(runtime.getLastPic().width, 200, 'direct terminal JES works');
assert.ok(nonWhiteCount(runtime.getLastPic()) >= 2500, 'red rect drawn from terminal');

/* 3) Expression echo, print, None without echo. */
typeInTerminal('1+2');
assert.match(output.textContent, />>> 1\+2\n3\n/, 'expression result echoed');
typeInTerminal('print(1+2)');
assert.match(output.textContent, />>> print\(1\+2\)\n3\n/, 'print output shown');
typeInTerminal('[1, "a", True, None]');
assert.match(output.textContent, /\[1, 'a', True, None\]/, 'list echoed Python-style');
const beforeNone = output.textContent;
typeInTerminal('None');
assert.strictEqual(output.textContent, beforeNone + '>>> None\n', 'None gives no echo');

/* 4) Multiline block in the terminal with ... prompt. */
typeInTerminal('def doppio(n):');
assert.match(terminalInput.placeholder, /\.\.\./, 'continuation placeholder');
typeInTerminal('    return n * 2');
typeInTerminal('');
typeInTerminal('doppio(21)');
assert.match(output.textContent, />>> doppio\(21\)\n42\n/, 'multiline def defined and called');

/* 5) Error does not break the session. */
typeInTerminal('show(nonEsiste())');
assert.match(output.textContent, /Error: .*nonEsiste.*not defined/, 'clear error');
assert.match(output.textContent, /press Run to load the file first/, 'helpful hint');
typeInTerminal('2+2');
assert.match(output.textContent, />>> 2\+2\n4\n/, 'session alive after error');

/* 6) Shell commands still work. */
typeInTerminal('help');
assert.match(output.textContent, /JES command area/, 'help explains terminal');
assert.match(output.textContent, /Shell: help/, 'help lists shell commands');
typeInTerminal('ls');
assert.ok(output.textContent.includes(pyFile.name), 'ls lists files');
typeInTerminal('cat ' + pyFile.name);
assert.ok(output.textContent.includes('coolPic'), 'cat shows file content');
typeInTerminal('clear');
assert.strictEqual(output.textContent, '', 'clear empties output');

console.log('DevPad terminal test OK');
