/* DevPad JES API: the documented JES functions, implemented for the browser.
   Loaded after core.js; install(env, hooks) adds every JES function and
   constant to the interpreter environment created by makeEnv() in core.js.
   Also loadable in Node (module.exports) for scripts/test-jes.js.
   Pictures are {width, height, data: ImageData} with alpha always 255.
   Drawing is direct ImageData rasterisation, so it behaves the same in the
   browser and in headless tests. Sounds are {samples: Int16Array,
   samplingRate}; playback uses WebAudio when available. */
(function (global) {
  'use strict';

  var COLOR_CONSTANTS = {
    black: [0, 0, 0], white: [255, 255, 255], red: [255, 0, 0],
    orange: [255, 165, 0], yellow: [255, 255, 0], green: [0, 255, 0],
    blue: [0, 0, 255], pink: [255, 175, 175], magenta: [255, 0, 255],
    cyan: [0, 255, 255], gray: [128, 128, 128], grey: [128, 128, 128],
    lightGray: [192, 192, 192], lightGrey: [192, 192, 192],
    darkGray: [64, 64, 64], darkGrey: [64, 64, 64]
  };

  /* Tiny 5x7 bitmap font for addText / addTextWithStyle (uppercase glyphs). */
  var FONT = {
    ' ': ['     ', '     ', '     ', '     ', '     ', '     ', '     '],
    'A': [' ### ', '#   #', '#   #', '#####', '#   #', '#   #', '#   #'],
    'B': ['#### ', '#   #', '#   #', '#### ', '#   #', '#   #', '#### '],
    'C': [' ####', '#    ', '#    ', '#    ', '#    ', '#    ', ' ####'],
    'D': ['#### ', '#   #', '#   #', '#   #', '#   #', '#   #', '#### '],
    'E': ['#####', '#    ', '#    ', '#### ', '#    ', '#    ', '#####'],
    'F': ['#####', '#    ', '#    ', '#### ', '#    ', '#    ', '#    '],
    'G': [' ####', '#    ', '#    ', '#  ##', '#   #', '#   #', ' ### '],
    'H': ['#   #', '#   #', '#   #', '#####', '#   #', '#   #', '#   #'],
    'I': ['#####', '  #  ', '  #  ', '  #  ', '  #  ', '  #  ', '#####'],
    'J': ['#####', '    #', '    #', '    #', '    #', '#   #', ' ### '],
    'K': ['#   #', '#  # ', '# #  ', '##   ', '# #  ', '#  # ', '#   #'],
    'L': ['#    ', '#    ', '#    ', '#    ', '#    ', '#    ', '#####'],
    'M': ['#   #', '## ##', '# # #', '# # #', '#   #', '#   #', '#   #'],
    'N': ['#   #', '##  #', '# # #', '#  ##', '#   #', '#   #', '#   #'],
    'O': [' ### ', '#   #', '#   #', '#   #', '#   #', '#   #', ' ### '],
    'P': ['#### ', '#   #', '#   #', '#### ', '#    ', '#    ', '#    '],
    'Q': [' ### ', '#   #', '#   #', '#   #', '# # #', '#  # ', ' ## #'],
    'R': ['#### ', '#   #', '#   #', '#### ', '# #  ', '#  # ', '#   #'],
    'S': [' ####', '#    ', '#    ', ' ### ', '    #', '    #', '#### '],
    'T': ['#####', '  #  ', '  #  ', '  #  ', '  #  ', '  #  ', '  #  '],
    'U': ['#   #', '#   #', '#   #', '#   #', '#   #', '#   #', ' ### '],
    'V': ['#   #', '#   #', '#   #', '#   #', '#   #', ' # # ', '  #  '],
    'W': ['#   #', '#   #', '#   #', '# # #', '# # #', '## ##', '#   #'],
    'X': ['#   #', ' # # ', '  #  ', '  #  ', '  #  ', ' # # ', '#   #'],
    'Y': ['#   #', '#   #', ' # # ', '  #  ', '  #  ', '  #  ', '  #  '],
    'Z': ['#####', '    #', '   # ', '  #  ', ' #   ', '#    ', '#####'],
    '0': [' ### ', '#  ##', '# # #', '##  #', '#   #', '#   #', ' ### '],
    '1': ['  #  ', ' ##  ', '# #  ', '  #  ', '  #  ', '  #  ', '#####'],
    '2': [' ### ', '#   #', '    #', '   # ', '  #  ', ' #   ', '#####'],
    '3': ['#####', '   # ', '  #  ', '   # ', '    #', '#   #', ' ### '],
    '4': ['   # ', '  ## ', ' # # ', '#  # ', '#####', '   # ', '   # '],
    '5': ['#####', '#    ', '#### ', '    #', '    #', '#   #', ' ### '],
    '6': [' ### ', '#    ', '#    ', '#### ', '#   #', '#   #', ' ### '],
    '7': ['#####', '    #', '   # ', '  #  ', ' #   ', ' #   ', ' #   '],
    '8': [' ### ', '#   #', '#   #', ' ### ', '#   #', '#   #', ' ### '],
    '9': [' ### ', '#   #', '#   #', ' ####', '    #', '    #', ' ### '],
    '.': ['     ', '     ', '     ', '     ', '     ', ' ##  ', ' ##  '],
    ',': ['     ', '     ', '     ', '     ', ' ##  ', ' ##  ', '#    '],
    ':': ['     ', ' ##  ', ' ##  ', '     ', ' ##  ', ' ##  ', '     '],
    ';': ['     ', ' ##  ', ' ##  ', '     ', ' ##  ', ' ##  ', '#    '],
    '!': ['  #  ', '  #  ', '  #  ', '  #  ', '  #  ', '     ', '  #  '],
    '?': [' ### ', '#   #', '    #', '   # ', '  #  ', '     ', '  #  '],
    '-': ['     ', '     ', '     ', '#####', '     ', '     ', '     '],
    '_': ['     ', '     ', '     ', '     ', '     ', '     ', '#####'],
    '+': ['     ', '  #  ', '  #  ', '#####', '  #  ', '  #  ', '     '],
    '=': ['     ', '     ', '#####', '     ', '#####', '     ', '     '],
    '/': ['    #', '    #', '   # ', '  #  ', ' #   ', '#    ', '#    '],
    '\\': ['#    ', '#    ', ' #   ', '  #  ', '   # ', '    #', '    #'],
    '(': ['   ##', '  #  ', ' #   ', ' #   ', ' #   ', '  #  ', '   ##'],
    ')': ['##   ', '  #  ', '   # ', '   # ', '   # ', '  #  ', '##   '],
    '[': ['  ###', '  #  ', '  #  ', '  #  ', '  #  ', '  #  ', '  ###'],
    ']': ['###  ', '  #  ', '  #  ', '  #  ', '  #  ', '  #  ', '###  '],
    '<': ['   # ', '  #  ', ' #   ', '#    ', ' #   ', '  #  ', '   # '],
    '>': [' #   ', '  #  ', '   # ', '    #', '   # ', '  #  ', ' #   '],
    '*': ['     ', '# # #', ' ### ', '#####', ' ### ', '# # #', '     '],
    '#': [' # # ', ' # # ', '#####', ' # # ', '#####', ' # # ', ' # # '],
    '%': ['##   #', '##  # ', '    #', '   # ', '  #  ', ' #  ##', '#   ##'],
    '@': [' ### ', '#   #', '# ###', '# # #', '# ###', '#    ', ' ####'],
    '&': [' ##  ', '#  # ', '# #  ', ' #   ', '# # #', '#  # ', ' ## #'],
    '$': ['  #  ', ' ####', '# #  ', ' ### ', '  # #', '#### ', '  #  '],
    "'": ['  #  ', '  #  ', ' #   ', '     ', '     ', '     ', '     '],
    '"': [' # # ', ' # # ', ' # # ', '     ', '     ', '     ', '     ']
  };

  function install(env, hooks) {
    hooks = hooks || {};
    var log = hooks.log || function () {};
    var download = hooks.download || function () {};
    var showPicture = hooks.showPicture || function () {};
    var touchPicture = hooks.touchPicture || function () {};
    var getSourceData = hooks.getSourceData || function () { return null; };
    var promptFn = hooks.prompt || (typeof global.prompt === 'function' ? global.prompt.bind(global) : null);
    var alertFn = hooks.alert || (typeof global.alert === 'function' ? global.alert.bind(global) : null);
    var ImageDataCtor = hooks.ImageData || global.ImageData;
    var setIntervalFn = hooks.setInterval || global.setInterval;
    var clearIntervalFn = hooks.clearInterval || global.clearInterval;

    var state = {
      colorWrapAround: false,
      mediaPath: '',
      libPath: '',
      audioContext: null,
      playingSources: [],
      pickAFileWarned: false
    };

    function fail(fn, expected) {
      throw new Error(fn + ': expected ' + expected);
    }
    function num(fn, value, what) {
      var n = Number(value);
      if (!isFinite(n)) fail(fn, what || 'a number');
      return n;
    }
    function int(fn, value, what) { return Math.trunc(num(fn, value, what)); }

    /* ---------- Color ---------- */
    function channel(value) {
      var n = Math.round(Number(value) || 0);
      if (state.colorWrapAround) return ((n % 256) + 256) % 256;
      return Math.max(0, Math.min(255, n));
    }
    function makeColorObject(r, g, b) {
      var color = { __jesColor: true };
      Object.defineProperties(color, {
        r: { value: channel(r), enumerable: true },
        g: { value: channel(g), enumerable: true },
        b: { value: channel(b), enumerable: true }
      });
      color.red = color.r; color.green = color.g; color.blue = color.b;
      color.getRed = function () { return color.r; };
      color.getGreen = function () { return color.g; };
      color.getBlue = function () { return color.b; };
      color.toString = function () {
        return 'Color(' + color.r + ', ' + color.g + ', ' + color.b + ')';
      };
      return color;
    }
    function isColor(v) {
      return !!v && typeof v === 'object' &&
        (v.__jesColor === true ||
          (isFinite(v.r) && isFinite(v.g) && isFinite(v.b)) ||
          (isFinite(v.red) && isFinite(v.green) && isFinite(v.blue)));
    }
    function toColor(fn, value) {
      if (value === undefined || value === null) return makeColorObject(0, 0, 0);
      if (typeof value === 'string') {
        var named = COLOR_CONSTANTS[value];
        if (named) return makeColorObject(named[0], named[1], named[2]);
        var hex = value.trim().replace(/^#/, '');
        if (/^[0-9a-fA-F]{6}$/.test(hex)) {
          return makeColorObject(parseInt(hex.slice(0, 2), 16),
            parseInt(hex.slice(2, 4), 16), parseInt(hex.slice(4, 6), 16));
        }
        if (/^[0-9a-fA-F]{3}$/.test(hex)) {
          return makeColorObject(parseInt(hex[0] + hex[0], 16),
            parseInt(hex[1] + hex[1], 16), parseInt(hex[2] + hex[2], 16));
        }
        fail(fn, 'a color (makeColor(r, g, b), a color constant, or "#rrggbb")');
      }
      if (isColor(value)) {
        return makeColorObject(
          value.r !== undefined ? value.r : value.red,
          value.g !== undefined ? value.g : value.green,
          value.b !== undefined ? value.b : value.blue);
      }
      if (typeof value === 'number') return makeColorObject(value, value, value);
      fail(fn, 'a color (makeColor(r, g, b) or a color constant)');
    }

    env.makeColor = function (r, g, b) {
      if (arguments.length === 0) fail('makeColor', 'makeColor(red, green, blue)');
      if (arguments.length === 1) return toColor('makeColor', r);
      if (arguments.length === 2) fail('makeColor', 'makeColor(red, green, blue), or one gray value');
      return makeColorObject(num('makeColor', r, 'red 0-255'),
        num('makeColor', g, 'green 0-255'), num('makeColor', b, 'blue 0-255'));
    };
    Object.keys(COLOR_CONSTANTS).forEach(function (name) {
      var c = COLOR_CONSTANTS[name];
      env[name] = makeColorObject(c[0], c[1], c[2]);
    });
    env.sansSerif = 'SansSerif'; env.serif = 'Serif'; env.mono = 'Monospaced';
    env.monospaced = 'Monospaced';
    env.plain = 'plain'; env.bold = 'bold'; env.italic = 'italic';

    env.setColorWrapAround = function (value) {
      state.colorWrapAround = !!value;
      return state.colorWrapAround;
    };
    env.getColorWrapAround = function () { return state.colorWrapAround; };
    env.distance = function (a, b, c, d) {
      if (arguments.length === 4) {
        var dx = num('distance', c) - num('distance', a);
        var dy = num('distance', d) - num('distance', b);
        return Math.sqrt(dx * dx + dy * dy);
      }
      var c1 = toColor('distance', a), c2 = toColor('distance', b);
      var dr = c1.r - c2.r, dg = c1.g - c2.g, db = c1.b - c2.b;
      return Math.sqrt(dr * dr + dg * dg + db * db);
    };
    function scaleColor(color, factor) {
      var c = toColor('makeBrighter', color);
      return makeColorObject(c.r * factor, c.g * factor, c.b * factor);
    }
    env.makeBrighter = function (color) { return scaleColor(color, 1 / 0.7); };
    env.makeLighter = function (color) {
      var c = toColor('makeLighter', color);
      return makeColorObject(c.r + (255 - c.r) * 0.3,
        c.g + (255 - c.g) * 0.3, c.b + (255 - c.b) * 0.3);
    };
    env.makeDarker = function (color) { return scaleColor(color, 0.7); };
    env.makeStyle = function (font, style, size) {
      return {
        __jesStyle: true,
        font: font === undefined ? 'SansSerif' : String(font),
        style: style === undefined ? 'plain' : String(style),
        size: size === undefined ? 12 : Math.max(1, num('makeStyle', size, 'a font size'))
      };
    };
    env.pickAColor = function () {
      if (!promptFn) { log('pickAColor: no color picker available here, using black.'); return env.black; }
      var answer = promptFn('Pick a color: type a name (red, blue, ...) or a hex value like #ff8800', '#000000');
      if (answer === null || answer === undefined || String(answer).trim() === '') return env.black;
      try { return toColor('pickAColor', String(answer).trim()); }
      catch (e) { log('pickAColor: "' + answer + '" is not a color, using black.'); return env.black; }
    };

    /* ---------- Picture ---------- */
    function newImageData(width, height) {
      if (ImageDataCtor) return new ImageDataCtor(width, height);
      return { width: width, height: height, data: new Uint8ClampedArray(width * height * 4) };
    }
    function isPicture(v) {
      return !!v && typeof v === 'object' && v.data && v.data.data &&
        isFinite(v.width) && isFinite(v.height);
    }
    function assertPicture(fn, pic) {
      if (!isPicture(pic)) fail(fn, 'a picture (from makePicture or makeEmptyPicture)');
      return pic;
    }
    function fillPicture(pic, color) {
      var d = pic.data.data;
      for (var i = 0; i < d.length; i += 4) {
        d[i] = color.r; d[i + 1] = color.g; d[i + 2] = color.b; d[i + 3] = 255;
      }
    }
    function makePictureObject(width, height, color) {
      width = Math.max(1, Math.trunc(width));
      height = Math.max(1, Math.trunc(height));
      var pic = { __jesPicture: true, width: width, height: height, data: newImageData(width, height) };
      fillPicture(pic, color || env.white);
      pic.getWidth = function () { return pic.width; };
      pic.getHeight = function () { return pic.height; };
      pic.getPixel = function (x, y) { return env.getPixel(pic, x, y); };
      pic.show = function () { return env.show(pic); };
      pic.explore = function () { return env.explore(pic); };
      pic.repaint = function () { return env.repaint(pic); };
      pic.writePictureTo = function (path) { return env.writePictureTo(pic, path); };
      pic.toString = function () { return 'Picture(' + pic.width + 'x' + pic.height + ')'; };
      return pic;
    }
    function touch(pic) { touchPicture(pic); }
    function setRaw(pic, x, y, color) {
      x = Math.round(x); y = Math.round(y);
      if (x < 0 || y < 0 || x >= pic.width || y >= pic.height) return;
      var i = (y * pic.width + x) * 4, d = pic.data.data;
      d[i] = color.r; d[i + 1] = color.g; d[i + 2] = color.b; d[i + 3] = 255;
    }
    function getRaw(pic, x, y) {
      var i = (y * pic.width + x) * 4, d = pic.data.data;
      return makeColorObject(d[i], d[i + 1], d[i + 2]);
    }

    env.makeEmptyPicture = function (width, height, color) {
      if (arguments.length < 2) fail('makeEmptyPicture', 'makeEmptyPicture(width, height) or makeEmptyPicture(width, height, color)');
      var pic = makePictureObject(
        int('makeEmptyPicture', width, 'a width'),
        int('makeEmptyPicture', height, 'a height'),
        color === undefined ? env.white : toColor('makeEmptyPicture', color));
      touch(pic);
      return pic;
    };
    env.makePicture = function (path) {
      var source = getSourceData();
      if (!source) {
        log('makePicture: no photo loaded in the preview, using a blank 640x480 picture. Upload a photo or press "Demo photo".');
        var blank = makePictureObject(640, 480, env.white);
        touch(blank);
        return blank;
      }
      var pic = makePictureObject(source.width, source.height, env.white);
      pic.data.data.set(source.data);
      for (var i = 3; i < pic.data.data.length; i += 4) pic.data.data[i] = 255;
      touch(pic);
      return pic;
    };
    env.duplicatePicture = function (pic) {
      assertPicture('duplicatePicture', pic);
      var copy = makePictureObject(pic.width, pic.height, env.white);
      copy.data.data.set(pic.data.data);
      touch(copy);
      return copy;
    };
    env.copyInto = function (source, target, x, y) {
      assertPicture('copyInto', source);
      assertPicture('copyInto', target);
      var ox = x === undefined ? 0 : int('copyInto', x, 'the target x position');
      var oy = y === undefined ? 0 : int('copyInto', y, 'the target y position');
      for (var sy = 0; sy < source.height; sy++) {
        for (var sx = 0; sx < source.width; sx++) {
          var tx = ox + sx, ty = oy + sy;
          if (tx < 0 || ty < 0 || tx >= target.width || ty >= target.height) continue;
          var si = (sy * source.width + sx) * 4;
          var ti = (ty * target.width + tx) * 4;
          target.data.data[ti] = source.data.data[si];
          target.data.data[ti + 1] = source.data.data[si + 1];
          target.data.data[ti + 2] = source.data.data[si + 2];
          target.data.data[ti + 3] = 255;
        }
      }
      touch(target);
      return target;
    };
    env.getWidth = function (pic) { return assertPicture('getWidth', pic).width; };
    env.getHeight = function (pic) { return assertPicture('getHeight', pic).height; };

    function makePixel(pic, x, y) {
      var pixel = { __jesPixel: true, pic: pic, picture: pic, x: x, y: y, i: y * pic.width + x };
      pixel.getX = function () { return pixel.x; };
      pixel.getY = function () { return pixel.y; };
      pixel.getRed = function () { return env.getRed(pixel); };
      pixel.getGreen = function () { return env.getGreen(pixel); };
      pixel.getBlue = function () { return env.getBlue(pixel); };
      pixel.setRed = function (v) { env.setRed(pixel, v); };
      pixel.setGreen = function (v) { env.setGreen(pixel, v); };
      pixel.setBlue = function (v) { env.setBlue(pixel, v); };
      pixel.getColor = function () { return env.getColor(pixel); };
      pixel.setColor = function (c) { env.setColor(pixel, c); };
      pixel.toString = function () {
        return 'Pixel(' + pixel.x + ', ' + pixel.y + ') ' + env.getColor(pixel).toString();
      };
      return pixel;
    }
    function assertPixel(fn, pixel) {
      if (!pixel || !isPicture(pixel.pic) || !isFinite(pixel.i)) {
        fail(fn, 'a pixel (from getPixel or getPixels)');
      }
      return pixel;
    }
    env.getPixel = function (pic, x, y) {
      assertPicture('getPixel', pic);
      x = int('getPixel', x, 'an x position');
      y = int('getPixel', y, 'a y position');
      if (x < 0 || y < 0 || x >= pic.width || y >= pic.height) {
        fail('getPixel', 'x between 0 and ' + (pic.width - 1) + ' and y between 0 and ' +
          (pic.height - 1) + ' for this picture (got ' + x + ', ' + y + ')');
      }
      return makePixel(pic, x, y);
    };
    env.getPixelAt = env.getPixel;
    env.getPixels = function (pic) {
      assertPicture('getPixels', pic);
      var out = [];
      for (var y = 0; y < pic.height; y++) {
        for (var x = 0; x < pic.width; x++) out.push(makePixel(pic, x, y));
      }
      return out;
    };
    env.getAllPixels = env.getPixels;
    env.getX = function (pixel) { return assertPixel('getX', pixel).x; };
    env.getY = function (pixel) { return assertPixel('getY', pixel).y; };
    env.getRed = function (pixel) {
      assertPixel('getRed', pixel);
      return pixel.pic.data.data[pixel.i * 4];
    };
    env.getGreen = function (pixel) {
      assertPixel('getGreen', pixel);
      return pixel.pic.data.data[pixel.i * 4 + 1];
    };
    env.getBlue = function (pixel) {
      assertPixel('getBlue', pixel);
      return pixel.pic.data.data[pixel.i * 4 + 2];
    };
    function setChannel(fn, pixel, value, offset) {
      assertPixel(fn, pixel);
      pixel.pic.data.data[pixel.i * 4 + offset] = channel(num(fn, value, 'a value 0-255'));
      pixel.pic.data.data[pixel.i * 4 + 3] = 255;
      touch(pixel.pic);
    }
    env.setRed = function (pixel, value) { setChannel('setRed', pixel, value, 0); };
    env.setGreen = function (pixel, value) { setChannel('setGreen', pixel, value, 1); };
    env.setBlue = function (pixel, value) { setChannel('setBlue', pixel, value, 2); };
    env.getColor = function (thing) {
      if (thing && thing.__jesTurtle) return thing.penColor;
      assertPixel('getColor', thing);
      return getRaw(thing.pic, thing.x, thing.y);
    };
    env.setColor = function (thing, color) {
      if (thing && thing.__jesTurtle) { thing.penColor = toColor('setColor', color); return; }
      assertPixel('setColor', thing);
      setRaw(thing.pic, thing.x, thing.y, toColor('setColor', color));
      touch(thing.pic);
    };
    env.setAllPixelsToAColor = function (pic, color) {
      assertPicture('setAllPixelsToAColor', pic);
      fillPicture(pic, toColor('setAllPixelsToAColor', color));
      touch(pic);
      return pic;
    };

    /* ---------- Drawing ---------- */
    function drawColor(fn, value) {
      return value === undefined ? env.black : toColor(fn, value);
    }
    function stamp(pic, x, y, color, width) {
      var half = Math.floor((width || 1) / 2);
      for (var dy = -half; dy <= half; dy++) {
        for (var dx = -half; dx <= half; dx++) setRaw(pic, x + dx, y + dy, color);
      }
    }
    function drawLine(pic, x1, y1, x2, y2, color, width) {
      var steps = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1), 1);
      for (var s = 0; s <= steps; s++) {
        stamp(pic, x1 + (x2 - x1) * s / steps, y1 + (y2 - y1) * s / steps, color, width);
      }
    }
    env.addLine = function (pic, x1, y1, x2, y2, color) {
      assertPicture('addLine', pic);
      drawLine(pic, num('addLine', x1), num('addLine', y1),
        num('addLine', x2), num('addLine', y2), drawColor('addLine', color), 1);
      touch(pic);
    };
    function rectArgs(fn, pic, x, y, w, h) {
      assertPicture(fn, pic);
      return [num(fn, x, 'an x position'), num(fn, y, 'a y position'),
        num(fn, w, 'a width'), num(fn, h, 'a height')];
    }
    env.addRectFilled = function (pic, x, y, w, h, color) {
      var a = rectArgs('addRectFilled', pic, x, y, w, h);
      var c = drawColor('addRectFilled', color);
      for (var yy = Math.round(a[1]); yy < Math.round(a[1] + a[3]); yy++) {
        for (var xx = Math.round(a[0]); xx < Math.round(a[0] + a[2]); xx++) setRaw(pic, xx, yy, c);
      }
      touch(pic);
    };
    env.addRect = function (pic, x, y, w, h, color) {
      var a = rectArgs('addRect', pic, x, y, w, h);
      var c = drawColor('addRect', color);
      drawLine(pic, a[0], a[1], a[0] + a[2] - 1, a[1], c, 1);
      drawLine(pic, a[0], a[1] + a[3] - 1, a[0] + a[2] - 1, a[1] + a[3] - 1, c, 1);
      drawLine(pic, a[0], a[1], a[0], a[1] + a[3] - 1, c, 1);
      drawLine(pic, a[0] + a[2] - 1, a[1], a[0] + a[2] - 1, a[1] + a[3] - 1, c, 1);
      touch(pic);
    };
    function ovalTest(px, py, x, y, w, h) {
      var rx = w / 2, ry = h / 2;
      if (rx <= 0 || ry <= 0) return false;
      var dx = (px + 0.5 - (x + rx)) / rx;
      var dy = (py + 0.5 - (y + ry)) / ry;
      return dx * dx + dy * dy <= 1;
    }
    env.addOvalFilled = function (pic, x, y, w, h, color) {
      var a = rectArgs('addOvalFilled', pic, x, y, w, h);
      var c = drawColor('addOvalFilled', color);
      for (var yy = Math.floor(a[1]); yy < a[1] + a[3]; yy++) {
        for (var xx = Math.floor(a[0]); xx < a[0] + a[2]; xx++) {
          if (ovalTest(xx, yy, a[0], a[1], a[2], a[3])) setRaw(pic, xx, yy, c);
        }
      }
      touch(pic);
    };
    env.addOval = function (pic, x, y, w, h, color) {
      var a = rectArgs('addOval', pic, x, y, w, h);
      var c = drawColor('addOval', color);
      var steps = Math.max(24, Math.round(Math.PI * Math.max(a[2], a[3])));
      for (var s = 0; s <= steps; s++) {
        var t = s / steps * Math.PI * 2;
        setRaw(pic, a[0] + a[2] / 2 + Math.cos(t) * (a[2] / 2 - 0.5),
          a[1] + a[3] / 2 + Math.sin(t) * (a[3] / 2 - 0.5), c);
      }
      touch(pic);
    };
    function arcContains(px, py, x, y, w, h, startAngle, arcAngle) {
      if (!ovalTest(px, py, x, y, w, h)) return false;
      var dx = px + 0.5 - (x + w / 2), dy = py + 0.5 - (y + h / 2);
      if (dx === 0 && dy === 0) return true;
      /* JES/Java angles: 0 degrees at 3 o'clock, positive counter-clockwise. */
      var angle = Math.atan2(-dy, dx) * 180 / Math.PI;
      var rel = ((angle - startAngle) % 360 + 360) % 360;
      if (arcAngle >= 360) return true;
      if (arcAngle >= 0) return rel <= arcAngle;
      return rel >= 360 + arcAngle;
    }
    function arcArgs(fn, pic, x, y, w, h, startAngle, arcAngle) {
      var a = rectArgs(fn, pic, x, y, w, h);
      a.push(num(fn, startAngle, 'a start angle in degrees'));
      a.push(num(fn, arcAngle, 'an arc angle in degrees'));
      return a;
    }
    env.addArcFilled = function (pic, x, y, w, h, startAngle, arcAngle, color) {
      var a = arcArgs('addArcFilled', pic, x, y, w, h, startAngle, arcAngle);
      var c = drawColor('addArcFilled', color);
      for (var yy = Math.floor(a[1]); yy < a[1] + a[3]; yy++) {
        for (var xx = Math.floor(a[0]); xx < a[0] + a[2]; xx++) {
          if (arcContains(xx, yy, a[0], a[1], a[2], a[3], a[4], a[5])) setRaw(pic, xx, yy, c);
        }
      }
      touch(pic);
    };
    env.addArc = function (pic, x, y, w, h, startAngle, arcAngle, color) {
      var a = arcArgs('addArc', pic, x, y, w, h, startAngle, arcAngle);
      var c = drawColor('addArc', color);
      var steps = Math.max(24, Math.round(Math.abs(a[5]) / 360 * Math.PI * Math.max(a[2], a[3])));
      for (var s = 0; s <= steps; s++) {
        var deg = a[4] + a[5] * s / steps;
        var t = -deg * Math.PI / 180;
        setRaw(pic, a[0] + a[2] / 2 + Math.cos(t) * (a[2] / 2 - 0.5),
          a[1] + a[3] / 2 + Math.sin(t) * (a[3] / 2 - 0.5), c);
      }
      touch(pic);
    };
    function drawText(pic, x, y, text, color, style) {
      var size = style && style.size ? style.size : 14;
      var scale = Math.max(1, Math.round(size / 7));
      var bold = !!(style && /bold/i.test(style.style || ''));
      var italic = !!(style && /italic/i.test(style.style || ''));
      var cursorX = Math.round(x);
      var baseY = Math.round(y);
      String(text).split('').forEach(function (ch) {
        if (ch === '\n') { cursorX = Math.round(x); baseY += 8 * scale; return; }
        var glyph = FONT[ch.toUpperCase()] || FONT['?'];
        for (var row = 0; row < 7; row++) {
          for (var col = 0; col < 5; col++) {
            if (glyph[row][col] !== '#') continue;
            var skew = italic ? Math.round((6 - row) * scale / 3) : 0;
            for (var dy = 0; dy < scale; dy++) {
              for (var dx = 0; dx < scale + (bold ? 1 : 0); dx++) {
                setRaw(pic, cursorX + col * scale + dx + skew,
                  baseY - 7 * scale + row * scale + dy, color);
              }
            }
          }
        }
        cursorX += 6 * scale;
      });
    }
    env.addText = function (pic, x, y, text, color) {
      assertPicture('addText', pic);
      drawText(pic, num('addText', x), num('addText', y), text,
        drawColor('addText', color), null);
      touch(pic);
    };
    env.addTextWithStyle = function (pic, x, y, text, style, color) {
      assertPicture('addTextWithStyle', pic);
      var actualStyle = style, actualColor = color;
      if (isColor(style) && color && color.__jesStyle) {
        actualStyle = color; actualColor = style;
      }
      if (!actualStyle || !actualStyle.__jesStyle) {
        fail('addTextWithStyle', 'addTextWithStyle(picture, x, y, text, makeStyle(sansSerif, bold, 24), color)');
      }
      drawText(pic, num('addTextWithStyle', x), num('addTextWithStyle', y), text,
        drawColor('addTextWithStyle', actualColor), actualStyle);
      touch(pic);
    };

    /* ---------- PNG / WAV encoding (pure JS, no canvas needed) ---------- */
    var CRC_TABLE = null;
    function crc32(bytes) {
      if (!CRC_TABLE) {
        CRC_TABLE = [];
        for (var n = 0; n < 256; n++) {
          var c = n;
          for (var k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
          CRC_TABLE[n] = c >>> 0;
        }
      }
      var crc = 0xFFFFFFFF;
      for (var i = 0; i < bytes.length; i++) {
        crc = CRC_TABLE[(crc ^ bytes[i]) & 0xFF] ^ (crc >>> 8);
      }
      return (crc ^ 0xFFFFFFFF) >>> 0;
    }
    function adler32(bytes) {
      var a = 1, b = 0;
      for (var i = 0; i < bytes.length; i++) {
        a = (a + bytes[i]) % 65521;
        b = (b + a) % 65521;
      }
      return ((b << 16) | a) >>> 0;
    }
    function pngChunk(type, data) {
      var out = new Uint8Array(12 + data.length);
      var view = new DataView(out.buffer);
      view.setUint32(0, data.length);
      for (var i = 0; i < 4; i++) out[4 + i] = type.charCodeAt(i);
      out.set(data, 8);
      view.setUint32(8 + data.length, crc32(out.subarray(4, 8 + data.length)));
      return out;
    }
    function encodePNG(pic) {
      var raw = new Uint8Array(pic.height * (1 + pic.width * 4));
      var p = 0;
      for (var y = 0; y < pic.height; y++) {
        raw[p++] = 0;
        raw.set(pic.data.data.subarray(y * pic.width * 4, (y + 1) * pic.width * 4), p);
        p += pic.width * 4;
      }
      var blocks = [];
      var offset = 0;
      while (offset < raw.length || blocks.length === 0) {
        var len = Math.min(65535, raw.length - offset);
        var last = offset + len >= raw.length;
        var block = new Uint8Array(5 + len);
        block[0] = last ? 1 : 0;
        block[1] = len & 0xFF; block[2] = (len >> 8) & 0xFF;
        block[3] = (~len) & 0xFF; block[4] = ((~len) >> 8) & 0xFF;
        block.set(raw.subarray(offset, offset + len), 5);
        blocks.push(block);
        offset += len;
        if (last) break;
      }
      var idatLen = 2 + 4;
      blocks.forEach(function (b) { idatLen += b.length; });
      var idat = new Uint8Array(idatLen);
      idat[0] = 0x78; idat[1] = 0x01;
      var pos = 2;
      blocks.forEach(function (b) { idat.set(b, pos); pos += b.length; });
      new DataView(idat.buffer).setUint32(pos, adler32(raw));
      var ihdr = new Uint8Array(13);
      var ihdrView = new DataView(ihdr.buffer);
      ihdrView.setUint32(0, pic.width);
      ihdrView.setUint32(4, pic.height);
      ihdr[8] = 8; ihdr[9] = 6;
      var parts = [
        new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]),
        pngChunk('IHDR', ihdr), pngChunk('IDAT', idat), pngChunk('IEND', new Uint8Array(0))
      ];
      var total = 0;
      parts.forEach(function (part) { total += part.length; });
      var png = new Uint8Array(total);
      pos = 0;
      parts.forEach(function (part) { png.set(part, pos); pos += part.length; });
      return png;
    }
    function encodeWAV(sound) {
      var samples = sound.samples;
      var bytes = new Uint8Array(44 + samples.length * 2);
      var view = new DataView(bytes.buffer);
      function writeString(offset, text) {
        for (var i = 0; i < text.length; i++) bytes[offset + i] = text.charCodeAt(i);
      }
      writeString(0, 'RIFF');
      view.setUint32(4, 36 + samples.length * 2, true);
      writeString(8, 'WAVE');
      writeString(12, 'fmt ');
      view.setUint32(16, 16, true);
      view.setUint16(20, 1, true);
      view.setUint16(22, 1, true);
      view.setUint32(24, sound.samplingRate, true);
      view.setUint32(28, sound.samplingRate * 2, true);
      view.setUint16(32, 2, true);
      view.setUint16(34, 16, true);
      writeString(36, 'data');
      view.setUint32(40, samples.length * 2, true);
      for (var i = 0; i < samples.length; i++) view.setInt16(44 + i * 2, samples[i], true);
      return bytes;
    }
    function asBlob(bytes, type) {
      if (typeof Blob !== 'undefined') return new Blob([bytes], { type: type });
      return bytes;
    }
    function baseName(path, fallback) {
      var name = String(path || fallback || 'devpad-file').split(/[\\/]/).pop();
      return name || fallback || 'devpad-file';
    }

    env.writePictureTo = function (pic, path) {
      assertPicture('writePictureTo', pic);
      var name = baseName(path, 'picture.png');
      var isJpeg = /\.jpe?g$/i.test(name);
      if (isJpeg && hooks.encodeJPEG) {
        hooks.encodeJPEG(pic, function (blob) {
          if (blob) { download(name, blob, 'image/jpeg'); log('writePictureTo: downloaded ' + name); }
        });
        return path;
      }
      if (isJpeg) {
        name = name.replace(/\.jpe?g$/i, '.png');
        log('writePictureTo: JPEG encoding is not available here, downloading PNG as ' + name + ' instead.');
      }
      if (!/\.png$/i.test(name)) name += '.png';
      download(name, asBlob(encodePNG(pic), 'image/png'), 'image/png');
      log('writePictureTo: downloaded ' + name);
      return path;
    };

    /* ---------- Show / explore ---------- */
    env.show = function (pic) {
      assertPicture('show', pic);
      showPicture(pic);
      touch(pic);
      return pic;
    };
    env.repaint = function (pic) {
      assertPicture('repaint', pic);
      showPicture(pic);
      touch(pic);
      return pic;
    };
    env.explore = function (thing) {
      if (isPicture(thing)) {
        showPicture(thing); touch(thing);
        log('explore: picture ' + thing.width + 'x' + thing.height + ' shown in the preview.');
        return thing;
      }
      if (thing && thing.__jesSound) return env.openSoundTool(thing);
      if (thing && thing.__jesMovie) return env.playMovie(thing);
      if (thing && thing.__jesWorld) { showPicture(thing.picture); touch(thing.picture); return thing; }
      fail('explore', 'explore(picture), explore(sound) or explore(movie)');
    };
    env.openPictureTool = env.explore;

    /* ---------- Sound ---------- */
    function isSound(v) { return !!v && typeof v === 'object' && v.__jesSound === true; }
    function assertSound(fn, sound) {
      if (!isSound(sound)) fail(fn, 'a sound (from makeEmptySound, makeEmptySoundBySeconds or makeSound)');
      return sound;
    }
    function makeSoundObject(samples, samplingRate) {
      var sound = {
        __jesSound: true,
        samples: samples,
        samplingRate: samplingRate || 22050
      };
      sound.getLength = function () { return env.getLength(sound); };
      sound.getDuration = function () { return env.getDuration(sound); };
      sound.getSamplingRate = function () { return env.getSamplingRate(sound); };
      sound.play = function () { return env.play(sound); };
      sound.blockingPlay = function () { return env.blockingPlay(sound); };
      sound.stopPlaying = function () { return env.stopPlaying(sound); };
      sound.writeSoundTo = function (path) { return env.writeSoundTo(sound, path); };
      sound.toString = function () {
        return 'Sound(' + sound.samples.length + ' samples at ' + sound.samplingRate + ' Hz)';
      };
      return sound;
    }
    env.makeEmptySound = function (numSamples, samplingRate) {
      var count = Math.max(0, int('makeEmptySound', numSamples, 'a number of samples'));
      var rate = samplingRate === undefined ? 22050 :
        Math.max(1, int('makeEmptySound', samplingRate, 'a sampling rate'));
      return makeSoundObject(new Int16Array(count), rate);
    };
    env.makeEmptySoundBySeconds = function (seconds, samplingRate) {
      var secs = Math.max(0, num('makeEmptySoundBySeconds', seconds, 'a number of seconds'));
      var rate = samplingRate === undefined ? 22050 :
        Math.max(1, int('makeEmptySoundBySeconds', samplingRate, 'a sampling rate'));
      return makeSoundObject(new Int16Array(Math.round(secs * rate)), rate);
    };
    env.makeSound = function (path) {
      log('makeSound: a browser page cannot load "' + String(path || '') +
        '" from disk synchronously, so this returns a silent 1-second sound. ' +
        'Build sounds with makeEmptySoundBySeconds + setSampleValueAt, or use playNote.');
      return makeSoundObject(new Int16Array(22050), 22050);
    };
    env.getSound = env.makeSound;
    env.duplicateSound = function (sound) {
      assertSound('duplicateSound', sound);
      return makeSoundObject(new Int16Array(sound.samples), sound.samplingRate);
    };
    env.getLength = function (sound) { return assertSound('getLength', sound).samples.length; };
    env.getNumSamples = env.getLength;
    env.getDuration = function (sound) {
      assertSound('getDuration', sound);
      return sound.samples.length / sound.samplingRate;
    };
    env.getSamplingRate = function (sound) {
      return assertSound('getSamplingRate', sound).samplingRate;
    };
    function clampSample(value) {
      return Math.max(-32768, Math.min(32767, Math.round(Number(value) || 0)));
    }
    function makeSampleObject(sound, index) {
      var sample = { __jesSample: true, sound: sound, index: index };
      sample.getValue = function () { return sound.samples[index]; };
      sample.setValue = function (v) { sound.samples[index] = clampSample(v); };
      sample.toString = function () { return 'Sample(' + index + ') = ' + sound.samples[index]; };
      return sample;
    }
    function sampleIndex(fn, sound, index) {
      var i = int(fn, index, 'a sample index');
      if (i < 0 || i >= sound.samples.length) {
        fail(fn, 'a sample index between 0 and ' + (sound.samples.length - 1) +
          ' for this sound (got ' + i + ')');
      }
      return i;
    }
    env.getSamples = function (sound) {
      assertSound('getSamples', sound);
      var out = [];
      for (var i = 0; i < sound.samples.length; i++) out.push(makeSampleObject(sound, i));
      return out;
    };
    env.getSampleObjectAt = function (sound, index) {
      assertSound('getSampleObjectAt', sound);
      return makeSampleObject(sound, sampleIndex('getSampleObjectAt', sound, index));
    };
    env.getSampleValue = function (sample) {
      if (!sample || !sample.__jesSample) fail('getSampleValue', 'a sample object (from getSamples or getSampleObjectAt)');
      return sample.sound.samples[sample.index];
    };
    env.getSampleValueAt = function (sound, index) {
      assertSound('getSampleValueAt', sound);
      return sound.samples[sampleIndex('getSampleValueAt', sound, index)];
    };
    env.setSampleValue = function (sample, value) {
      if (!sample || !sample.__jesSample) fail('setSampleValue', 'a sample object (from getSamples or getSampleObjectAt)');
      sample.sound.samples[sample.index] = clampSample(num('setSampleValue', value, 'a sample value'));
    };
    env.setSampleValueAt = function (sound, index, value) {
      assertSound('setSampleValueAt', sound);
      sound.samples[sampleIndex('setSampleValueAt', sound, index)] =
        clampSample(num('setSampleValueAt', value, 'a sample value'));
    };
    function audioContext() {
      if (state.audioContext) return state.audioContext;
      var Ctor = hooks.AudioContext || global.AudioContext || global.webkitAudioContext;
      if (!Ctor) return null;
      state.audioContext = new Ctor();
      return state.audioContext;
    }
    function playSound(sound, fn) {
      var ctx = audioContext();
      if (!ctx) {
        log(fn + ': WebAudio is not available here, so the sound was not played (' +
          env.getDuration(sound).toFixed(2) + ' seconds).');
        return sound;
      }
      if (ctx.resume) ctx.resume();
      var buffer = ctx.createBuffer(1, Math.max(1, sound.samples.length), sound.samplingRate);
      var data = buffer.getChannelData(0);
      for (var i = 0; i < sound.samples.length; i++) data[i] = sound.samples[i] / 32768;
      var source = ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(ctx.destination);
      state.playingSources.push(source);
      source.onended = function () {
        var at = state.playingSources.indexOf(source);
        if (at >= 0) state.playingSources.splice(at, 1);
      };
      source.start();
      return sound;
    }
    env.play = function (sound) {
      assertSound('play', sound);
      return playSound(sound, 'play');
    };
    env.blockingPlay = function (sound) {
      assertSound('blockingPlay', sound);
      log('blockingPlay: playing ' + env.getDuration(sound).toFixed(2) +
        ' seconds. A browser cannot pause the program while it plays, so the next lines run right away.');
      return playSound(sound, 'blockingPlay');
    };
    env.stopPlaying = function (sound) {
      state.playingSources.slice().forEach(function (source) {
        try { source.stop(); } catch (e) {}
      });
      state.playingSources = [];
      return sound || null;
    };
    env.playNote = function (note, duration, intensity) {
      var midi = num('playNote', note, 'a MIDI note number (60 is middle C)');
      var ms = duration === undefined ? 500 : num('playNote', duration, 'a duration in milliseconds');
      var velocity = intensity === undefined ? 127 :
        Math.max(0, Math.min(127, num('playNote', intensity, 'an intensity 0-127')));
      var ctx = audioContext();
      if (!ctx) {
        log('playNote: WebAudio is not available here, so note ' + midi + ' was not played.');
        return null;
      }
      if (ctx.resume) ctx.resume();
      var osc = ctx.createOscillator();
      var gain = ctx.createGain();
      osc.frequency.value = 440 * Math.pow(2, (midi - 69) / 12);
      gain.gain.value = velocity / 127 * 0.25;
      osc.connect(gain);
      gain.connect(ctx.destination);
      state.playingSources.push(osc);
      osc.onended = function () {
        var at = state.playingSources.indexOf(osc);
        if (at >= 0) state.playingSources.splice(at, 1);
      };
      osc.start();
      osc.stop(ctx.currentTime + Math.max(0.01, ms / 1000));
      return null;
    };
    env.writeSoundTo = function (sound, path) {
      assertSound('writeSoundTo', sound);
      var name = baseName(path, 'sound.wav');
      if (!/\.wav$/i.test(name)) name += '.wav';
      download(name, asBlob(encodeWAV(sound), 'audio/wav'), 'audio/wav');
      log('writeSoundTo: downloaded ' + name);
      return path;
    };
    env.openSoundTool = function (sound) {
      assertSound('openSoundTool', sound);
      var pic = makePictureObject(640, 200, env.white);
      drawLine(pic, 0, 100, 639, 100, env.lightGray, 1);
      var n = sound.samples.length;
      for (var x = 0; x < 640 && n > 0; x++) {
        var start = Math.floor(x * n / 640);
        var end = Math.max(start + 1, Math.floor((x + 1) * n / 640));
        var min = 32767, max = -32768;
        for (var i = start; i < end && i < n; i++) {
          if (sound.samples[i] < min) min = sound.samples[i];
          if (sound.samples[i] > max) max = sound.samples[i];
        }
        var y1 = 100 - Math.round(max / 32768 * 95);
        var y2 = 100 - Math.round(min / 32768 * 95);
        drawLine(pic, x, y1, x, Math.max(y1, y2), env.blue, 1);
      }
      showPicture(pic);
      touch(pic);
      log('openSoundTool: waveform shown in the preview (' + n + ' samples, ' +
        env.getDuration(sound).toFixed(2) + ' seconds at ' + sound.samplingRate + ' Hz).');
      return sound;
    };

    /* ---------- Turtle / World ---------- */
    function makeWorldObject(width, height, color) {
      var world = {
        __jesWorld: true,
        width: width, height: height,
        picture: makePictureObject(width, height, color || env.white),
        turtles: []
      };
      world.getPicture = function () { return world.picture; };
      world.getTurtleList = function () { return world.turtles.slice(); };
      world.toString = function () { return 'World(' + width + 'x' + height + ')'; };
      return world;
    }
    env.makeWorld = function (width, height) {
      var world;
      if (arguments.length === 0) world = makeWorldObject(640, 480, env.white);
      else if (arguments.length === 1 && isColor(width)) world = makeWorldObject(640, 480, toColor('makeWorld', width));
      else if (arguments.length === 2) {
        world = makeWorldObject(
          Math.max(1, int('makeWorld', width, 'a width')),
          Math.max(1, int('makeWorld', height, 'a height')), env.white);
      } else fail('makeWorld', 'makeWorld(), makeWorld(color) or makeWorld(width, height)');
      showPicture(world.picture);
      touch(world.picture);
      return world;
    };
    function assertTurtle(fn, turtle) {
      if (!turtle || !turtle.__jesTurtle) fail(fn, 'a turtle (from makeTurtle)');
      return turtle;
    }
    env.makeTurtle = function (world) {
      if (world === undefined || world === null) world = env.makeWorld();
      if (!world.__jesWorld) fail('makeTurtle', 'makeTurtle(world) or makeTurtle()');
      var turtle = {
        __jesTurtle: true,
        world: world,
        x: world.width / 2,
        y: world.height / 2,
        heading: 0,
        penDown: true,
        penColor: env.black,
        penWidth: 1
      };
      turtle.forward = function (d) { return env.forward(turtle, d); };
      turtle.backward = function (d) { return env.backward(turtle, d); };
      turtle.turnLeft = function (d) { return env.turnLeft(turtle, d); };
      turtle.turnRight = function (d) { return env.turnRight(turtle, d); };
      turtle.turn = function (d) { return env.turn(turtle, d); };
      turtle.moveTo = function (x, y) { return env.moveTo(turtle, x, y); };
      turtle.turnToFace = function (x, y) { return env.turnToFace(turtle, x, y); };
      turtle.penUp = function () { return env.penUp(turtle); };
      turtle.penDown = function () { return env.penDown(turtle); };
      turtle.drop = function () { return env.drop(turtle); };
      turtle.getHeading = function () { return env.getHeading(turtle); };
      turtle.getXPos = function () { return env.getXPos(turtle); };
      turtle.getYPos = function () { return env.getYPos(turtle); };
      turtle.setPenColor = function (c) { return env.setPenColor(turtle, c); };
      turtle.getPenColor = function () { return env.getPenColor(turtle); };
      turtle.setPenWidth = function (w) { return env.setPenWidth(turtle, w); };
      turtle.toString = function () {
        return 'Turtle at (' + Math.round(turtle.x) + ', ' + Math.round(turtle.y) +
          ') heading ' + Math.round(turtle.heading);
      };
      world.turtles.push(turtle);
      return turtle;
    };
    function turtleMoveTo(turtle, x, y) {
      if (turtle.penDown) {
        drawLine(turtle.world.picture, turtle.x, turtle.y, x, y,
          turtle.penColor, turtle.penWidth);
      }
      turtle.x = x; turtle.y = y;
      showPicture(turtle.world.picture);
      touch(turtle.world.picture);
      return turtle;
    }
    env.forward = function (turtle, distance) {
      assertTurtle('forward', turtle);
      var d = distance === undefined ? 100 : num('forward', distance, 'a distance in pixels');
      var rad = turtle.heading * Math.PI / 180;
      return turtleMoveTo(turtle, turtle.x + Math.sin(rad) * d, turtle.y - Math.cos(rad) * d);
    };
    env.backward = function (turtle, distance) {
      assertTurtle('backward', turtle);
      var d = distance === undefined ? 100 : num('backward', distance, 'a distance in pixels');
      return env.forward(turtle, -d);
    };
    function normalizeHeading(turtle) {
      turtle.heading = ((turtle.heading % 360) + 360) % 360;
      return turtle;
    }
    env.turnRight = function (turtle, degrees) {
      assertTurtle('turnRight', turtle);
      turtle.heading += degrees === undefined ? 90 : num('turnRight', degrees, 'degrees');
      return normalizeHeading(turtle);
    };
    env.turnLeft = function (turtle, degrees) {
      assertTurtle('turnLeft', turtle);
      turtle.heading -= degrees === undefined ? 90 : num('turnLeft', degrees, 'degrees');
      return normalizeHeading(turtle);
    };
    env.turn = function (turtle, degrees) {
      assertTurtle('turn', turtle);
      turtle.heading += degrees === undefined ? 90 : num('turn', degrees, 'degrees');
      return normalizeHeading(turtle);
    };
    env.moveTo = function (turtle, x, y) {
      assertTurtle('moveTo', turtle);
      return turtleMoveTo(turtle, num('moveTo', x, 'an x position'), num('moveTo', y, 'a y position'));
    };
    env.turnToFace = function (turtle, x, y) {
      assertTurtle('turnToFace', turtle);
      var tx, ty;
      if (x && x.__jesTurtle) { tx = x.x; ty = x.y; }
      else { tx = num('turnToFace', x, 'an x position'); ty = num('turnToFace', y, 'a y position'); }
      turtle.heading = Math.atan2(tx - turtle.x, -(ty - turtle.y)) * 180 / Math.PI;
      return normalizeHeading(turtle);
    };
    env.penUp = function (turtle) { assertTurtle('penUp', turtle); turtle.penDown = false; return turtle; };
    env.penDown = function (turtle) { assertTurtle('penDown', turtle); turtle.penDown = true; return turtle; };
    env.drop = function (turtle) {
      assertTurtle('drop', turtle);
      var rad = turtle.heading * Math.PI / 180;
      var tipX = turtle.x + Math.sin(rad) * 14, tipY = turtle.y - Math.cos(rad) * 14;
      var leftRad = (turtle.heading + 140) * Math.PI / 180;
      var rightRad = (turtle.heading - 140) * Math.PI / 180;
      var pic = turtle.world.picture;
      drawLine(pic, tipX, tipY, turtle.x + Math.sin(leftRad) * 10,
        turtle.y - Math.cos(leftRad) * 10, turtle.penColor, turtle.penWidth);
      drawLine(pic, tipX, tipY, turtle.x + Math.sin(rightRad) * 10,
        turtle.y - Math.cos(rightRad) * 10, turtle.penColor, turtle.penWidth);
      drawLine(pic, turtle.x + Math.sin(leftRad) * 10, turtle.y - Math.cos(leftRad) * 10,
        turtle.x + Math.sin(rightRad) * 10, turtle.y - Math.cos(rightRad) * 10,
        turtle.penColor, turtle.penWidth);
      showPicture(pic);
      touch(pic);
      return turtle;
    };
    env.getHeading = function (turtle) { return assertTurtle('getHeading', turtle).heading; };
    env.getXPos = function (turtle) { return assertTurtle('getXPos', turtle).x; };
    env.getYPos = function (turtle) { return assertTurtle('getYPos', turtle).y; };
    env.getTurtleList = function (world) {
      if (!world || !world.__jesWorld) fail('getTurtleList', 'getTurtleList(world)');
      return world.turtles.slice();
    };
    env.setPenColor = function (turtle, color) {
      assertTurtle('setPenColor', turtle);
      turtle.penColor = toColor('setPenColor', color);
      return turtle;
    };
    env.getPenColor = function (turtle) { return assertTurtle('getPenColor', turtle).penColor; };
    env.setPenWidth = function (turtle, width) {
      assertTurtle('setPenWidth', turtle);
      turtle.penWidth = Math.max(1, int('setPenWidth', width, 'a pen width'));
      return turtle;
    };
    env.getPenWidth = function (turtle) { return assertTurtle('getPenWidth', turtle).penWidth; };

    /* ---------- Movie ---------- */
    function isMovie(v) { return !!v && typeof v === 'object' && v.__jesMovie === true; }
    function assertMovie(fn, movie) {
      if (!isMovie(movie)) fail(fn, 'a movie (from makeMovie or makeMovieFromInitialFile)');
      return movie;
    }
    function makeMovieObject(frames) {
      var movie = { __jesMovie: true, frames: frames || [] };
      movie.addFrameToMovie = function (frame) { return env.addFrameToMovie(movie, frame); };
      movie.getFrame = function (i) { return env.getFrame(movie, i); };
      movie.playMovie = function (fps) { return env.playMovie(movie, fps); };
      movie.toString = function () { return 'Movie(' + movie.frames.length + ' frames)'; };
      return movie;
    }
    env.makeMovie = function () { return makeMovieObject([]); };
    env.makeMovieFromInitialFile = function (path) {
      var movie = makeMovieObject([]);
      var source = getSourceData();
      if (source) {
        var first = makePictureObject(source.width, source.height, env.white);
        first.data.data.set(source.data);
        for (var i = 3; i < first.data.data.length; i += 4) first.data.data[i] = 255;
        movie.frames.push(first);
        log('makeMovieFromInitialFile: a browser cannot read "' + String(path || '') +
          '" from disk, so the first frame is the photo/demo image in the preview. Add more frames with addFrameToMovie.');
      } else {
        log('makeMovieFromInitialFile: no photo loaded and a browser cannot read "' +
          String(path || '') + '" from disk, so this movie starts empty. Add frames with addFrameToMovie.');
      }
      return movie;
    };
    env.addFrameToMovie = function (movie, frame) {
      assertMovie('addFrameToMovie', movie);
      assertPicture('addFrameToMovie', frame);
      movie.frames.push(env.duplicatePicture(frame));
      return movie;
    };
    env.getFrame = function (movie, index) {
      assertMovie('getFrame', movie);
      var i = int('getFrame', index, 'a frame number');
      if (i < 0 || i >= movie.frames.length) {
        fail('getFrame', 'a frame number between 0 and ' + (movie.frames.length - 1) +
          ' for this movie (got ' + i + ')');
      }
      return movie.frames[i];
    };
    env.playMovie = function (movie, framesPerSecond) {
      assertMovie('playMovie', movie);
      if (!movie.frames.length) {
        log('playMovie: this movie has no frames yet. Add some with addFrameToMovie.');
        return movie;
      }
      var fps = framesPerSecond === undefined ? 12 :
        Math.max(1, num('playMovie', framesPerSecond, 'frames per second'));
      if (global.__devpadJesMovieTimer != null && clearIntervalFn) clearIntervalFn(global.__devpadJesMovieTimer);
      var index = 0;
      showPicture(movie.frames[0]);
      touch(movie.frames[0]);
      if (setIntervalFn && movie.frames.length > 1) {
        global.__devpadJesMovieTimer = setIntervalFn(function () {
          index = (index + 1) % movie.frames.length;
          showPicture(movie.frames[index]);
          touch(movie.frames[index]);
        }, Math.round(1000 / fps));
      }
      log('playMovie: playing ' + movie.frames.length + ' frames at ' + fps +
        ' fps in the preview. Run again or press Run on another file to stop it.');
      return movie;
    };
    env.stopMovie = function () {
      if (global.__devpadJesMovieTimer != null && clearIntervalFn) clearIntervalFn(global.__devpadJesMovieTimer);
      global.__devpadJesMovieTimer = null;
      return null;
    };
    env.openFrameSequencerTool = function (movie) {
      assertMovie('openFrameSequencerTool', movie);
      if (movie.frames.length) {
        showPicture(movie.frames[0]);
        touch(movie.frames[0]);
      }
      log('openFrameSequencerTool: movie with ' + movie.frames.length +
        ' frame(s). Use playMovie(movie) to play it and getFrame(movie, n) to inspect a frame.');
      return movie;
    };
    env.writeFramesToDirectory = function (movie, path) {
      assertMovie('writeFramesToDirectory', movie);
      var limit = Math.min(movie.frames.length, 60);
      for (var i = 0; i < limit; i++) {
        var name = 'frame' + ('000' + i).slice(-3) + '.png';
        download(name, asBlob(encodePNG(movie.frames[i]), 'image/png'), 'image/png');
      }
      log('writeFramesToDirectory: downloaded ' + limit + ' frame(s) as PNG files' +
        (movie.frames.length > limit
          ? ' (only the first ' + limit + ' of ' + movie.frames.length + ', to avoid flooding downloads).'
          : '.') +
        ' A browser cannot write into the folder "' + String(path || '') + '" directly.');
      return path;
    };

    /* ---------- Files / media path ---------- */
    function withSlash(path) {
      path = String(path || '');
      if (path && !/[\\/]$/.test(path)) path += '/';
      return path;
    }
    env.pickAFile = function () {
      if (!state.pickAFileWarned) {
        state.pickAFileWarned = true;
        log('pickAFile: in the browser this uses the photo/demo image in the preview ' +
          '(upload a photo there to change it). It returns that photo path for makePicture/makeSound.');
      }
      return state.mediaPath + 'photo.jpg';
    };
    env.pickAFolder = function () {
      log('pickAFolder: a browser page cannot open a folder picker synchronously, ' +
        'so this returns the current media folder.');
      return state.mediaPath || 'devpad-media/';
    };
    env.setMediaPath = function (path) { state.mediaPath = withSlash(path); return state.mediaPath; };
    env.setMediaFolder = env.setMediaPath;
    env.getMediaPath = function () { return state.mediaPath; };
    env.getMediaFolder = env.getMediaPath;
    env.getShortPath = function (path) { return baseName(path, ''); };
    env.setLibPath = function (path) { state.libPath = withSlash(path); return state.libPath; };
    env.getLibPath = function () { return state.libPath; };

    /* ---------- Input / output ---------- */
    function ask(fn, message, fallback) {
      if (!promptFn) {
        log(fn + ': no input dialog available here, using ' + JSON.stringify(fallback) + '.');
        return null;
      }
      var answer = promptFn(String(message || ''), String(fallback));
      return answer === null || answer === undefined ? null : String(answer);
    }
    env.requestString = function (message) {
      var answer = ask('requestString', message, '');
      return answer === null ? '' : answer;
    };
    env.requestNumber = function (message) {
      var answer = ask('requestNumber', message, '0');
      var value = answer === null ? 0 : Number(answer);
      return isFinite(value) ? value : 0;
    };
    env.requestInteger = function (message) {
      return Math.trunc(env.requestNumber(message));
    };
    env.requestIntegerInRange = function (message, min, max) {
      var lo = int('requestIntegerInRange', min, 'a minimum');
      var hi = int('requestIntegerInRange', max, 'a maximum');
      if (hi < lo) { var tmp = lo; lo = hi; hi = tmp; }
      var value = env.requestInteger(message);
      return Math.max(lo, Math.min(hi, value));
    };
    env.input = env.requestString;
    env.raw_input = env.requestString;
    function showMessage(fn, message) {
      log(fn + ': ' + String(message));
      if (alertFn) alertFn(String(message));
      return null;
    }
    env.showWarning = function (message) { return showMessage('showWarning', message); };
    env.showInformation = function (message) { return showMessage('showInformation', message); };
    env.showError = function (message) { return showMessage('showError', message); };
    env.printNow = function () {
      log(Array.prototype.map.call(arguments, function (v) {
        return v === null ? 'None' : String(v);
      }).join(' '));
    };

    return { state: state, env: env };
  }

  function createEnv(hooks) {
    hooks = hooks || {};
    var env = {
      True: true, False: false, None: null,
      min: Math.min, max: Math.max, abs: Math.abs, round: Math.round,
      int: function (v) { return Math.trunc(Number(v)); },
      float: Number, str: String,
      len: function (v) { return v.length; },
      range: function (a, b, c) {
        var start = 0, end = a, step = c || 1, out = [];
        if (b !== undefined) { start = a; end = b; }
        if (step > 0) { for (var i = start; i < end; i += step) out.push(i); }
        else if (step < 0) { for (var j = start; j > end; j += step) out.push(j); }
        return out;
      },
      print: function () {
        (hooks.log || function () {})(Array.prototype.map.call(arguments, function (v) {
          return v === null ? 'None' : String(v);
        }).join(' '));
      }
    };
    install(env, hooks);
    return env;
  }

  var api = { install: install, createEnv: createEnv };
  global.DevPadJES = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
