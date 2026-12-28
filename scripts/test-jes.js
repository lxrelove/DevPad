/* Headless test for the DevPad JES API (js/jes.js).
   Run: node scripts/test-jes.js */
'use strict';
const assert = require('assert');
const DevPadJES = require('../js/jes.js');

class FakeImageData {
  constructor(width, height) {
    this.width = width;
    this.height = height;
    this.data = new Uint8ClampedArray(width * height * 4);
  }
}

const logs = [];
const downloads = [];
let shown = null;
let touched = null;
let intervalCallback = null;
const promptAnswers = ['42', 'hello', '#ff8800', '7'];
const source = new FakeImageData(4, 3);
for (let i = 0; i < source.data.length; i += 4) {
  source.data[i] = 10; source.data[i + 1] = 20; source.data[i + 2] = 30; source.data[i + 3] = 255;
}

const env = DevPadJES.createEnv({
  log: msg => logs.push(String(msg)),
  download: (name, content, type) => downloads.push({ name, content, type }),
  showPicture: pic => { shown = pic; },
  touchPicture: pic => { touched = pic; },
  getSourceData: () => source,
  ImageData: FakeImageData,
  prompt: () => promptAnswers.shift(),
  alert: () => {},
  setInterval: cb => { intervalCallback = cb; return 1; },
  clearInterval: () => { intervalCallback = null; }
});

function pixel(pic, x, y) {
  const i = (y * pic.width + x) * 4;
  return [pic.data.data[i], pic.data.data[i + 1], pic.data.data[i + 2], pic.data.data[i + 3]];
}
function nonWhiteCount(pic) {
  let n = 0;
  for (let i = 0; i < pic.data.data.length; i += 4) {
    if (pic.data.data[i] !== 255 || pic.data.data[i + 1] !== 255 || pic.data.data[i + 2] !== 255) n++;
    assert.strictEqual(pic.data.data[i + 3], 255, 'alpha must stay 255');
  }
  return n;
}

/* Every documented function and constant exists. */
const expectedFunctions = [
  // Picture / Color / Pixel
  'addArc', 'addArcFilled', 'addLine', 'addOval', 'addOvalFilled', 'addRect',
  'addRectFilled', 'addText', 'addTextWithStyle', 'copyInto', 'distance',
  'duplicatePicture', 'getColor', 'getRed', 'getGreen', 'getBlue', 'getHeight',
  'getPixels', 'getAllPixels', 'getPixel', 'getPixelAt', 'getWidth', 'getX',
  'getY', 'makeBrighter', 'makeDarker', 'makeLighter', 'makeColor',
  'makeEmptyPicture', 'makePicture', 'makeStyle', 'pickAColor', 'pickAFile',
  'setColor', 'repaint', 'setAllPixelsToAColor', 'setRed', 'setGreen',
  'setBlue', 'setColorWrapAround', 'getColorWrapAround', 'show', 'explore',
  'writePictureTo',
  // Sound
  'blockingPlay', 'duplicateSound', 'getDuration', 'getLength', 'getNumSamples',
  'getSampleObjectAt', 'getSamples', 'getSampleValue', 'getSampleValueAt',
  'getSamplingRate', 'getSound', 'makeEmptySound', 'makeEmptySoundBySeconds',
  'makeSound', 'play', 'playNote', 'setSampleValue', 'setSampleValueAt',
  'stopPlaying', 'writeSoundTo', 'openSoundTool',
  // Turtle / World
  'makeWorld', 'makeTurtle', 'forward', 'backward', 'turnLeft', 'turnRight',
  'turn', 'moveTo', 'turnToFace', 'penUp', 'penDown', 'drop', 'getHeading',
  'getTurtleList', 'getXPos', 'getYPos', 'setPenColor', 'getPenColor',
  'setPenWidth', 'getPenWidth',
  // Movie
  'playMovie', 'makeMovie', 'makeMovieFromInitialFile', 'writeFramesToDirectory',
  'addFrameToMovie', 'openFrameSequencerTool', 'getFrame',
  // Files
  'pickAFolder', 'setMediaPath', 'setMediaFolder', 'getMediaPath',
  'getMediaFolder', 'getShortPath', 'setLibPath', 'getLibPath',
  // Input / output
  'requestNumber', 'requestInteger', 'requestIntegerInRange', 'requestString',
  'showWarning', 'showInformation', 'showError', 'printNow'
];
expectedFunctions.forEach(name => {
  assert.strictEqual(typeof env[name], 'function', name + ' must be a function');
});
['black', 'white', 'red', 'orange', 'yellow', 'green', 'blue', 'pink',
 'magenta', 'cyan', 'gray', 'lightGray', 'darkGray', 'grey', 'lightGrey',
 'darkGrey'].forEach(name => {
  assert.ok(env[name] && isFinite(env[name].r), name + ' color constant');
});
['sansSerif', 'serif', 'mono', 'italic', 'bold', 'plain'].forEach(name => {
  assert.ok(env[name], name + ' style constant');
});

/* coolPic: the exact example that used to give no output. */
function coolPic() {
  const canvas = env.makeEmptyPicture(640, 480);
  for (let index = 25; index > 1; index--) {
    const color = env.makeColor(index * 10, index * 5, index);
    env.addRectFilled(canvas, 0, 0, index * 10, index * 10, color);
  }
  return canvas;
}
const cool = coolPic();
assert.strictEqual(touched, cool, 'drawing touches the picture so Run shows it without show()');
assert.ok(nonWhiteCount(cool) > 10000, 'coolPic draws non-white pixels');
assert.deepStrictEqual(pixel(cool, 5, 5), [20, 10, 2, 255]);
env.show(cool);
assert.strictEqual(shown, cool);

/* Drawing primitives do not crash and leave marks. */
const pic = env.makeEmptyPicture(200, 160, env.white);
assert.deepStrictEqual(pixel(pic, 0, 0), [255, 255, 255, 255], 'empty picture is white');
env.addLine(pic, 0, 0, 199, 159, env.red);
env.addRect(pic, 10, 10, 50, 40, env.blue);
env.addOval(pic, 80, 10, 60, 40, env.green);
env.addOvalFilled(pic, 80, 70, 60, 40, env.magenta);
env.addArc(pic, 10, 70, 60, 60, 0, 180, env.cyan);
env.addArcFilled(pic, 10, 70, 60, 60, 180, 180, env.orange);
env.addText(pic, 10, 150, 'Hello 123', env.black);
env.addTextWithStyle(pic, 100, 150, 'JES', env.makeStyle(env.sansSerif, env.bold, 28), env.red);
assert.ok(nonWhiteCount(pic) > 1000, 'drawing primitives leave marks');
assert.deepStrictEqual(pixel(pic, 0, 0), [255, 0, 0, 255], 'addLine start pixel');

/* Color helpers. */
assert.strictEqual(env.distance(env.black, env.white).toFixed(1), '441.7');
assert.ok(env.makeDarker(env.white).r < 255);
assert.ok(env.makeBrighter(env.makeColor(100, 100, 100)).r > 100);
assert.ok(env.makeLighter(env.black).r > 0);
assert.deepStrictEqual(
  [env.makeColor(128).r, env.makeColor(128).g, env.makeColor(128).b], [128, 128, 128]);
env.setColorWrapAround(true);
assert.strictEqual(env.getColorWrapAround(), true);
assert.strictEqual(env.makeColor(300, -1, 0).r, 44);
env.setColorWrapAround(false);
assert.strictEqual(env.makeColor(300, -1, 0).r, 255);

/* Pixels, copyInto, duplicatePicture, setAllPixelsToAColor. */
const photo = env.makePicture(env.pickAFile());
assert.strictEqual(env.getWidth(photo), 4);
assert.strictEqual(env.getHeight(photo), 3);
const px = env.getPixelAt(photo, 1, 1);
assert.strictEqual(env.getX(px), 1);
assert.strictEqual(env.getRed(px), 10);
env.setColor(px, env.red);
assert.deepStrictEqual(pixel(photo, 1, 1), [255, 0, 0, 255]);
assert.strictEqual(env.getPixels(photo).length, 12);
assert.strictEqual(env.getAllPixels(photo).length, 12);
const copy = env.duplicatePicture(photo);
env.setAllPixelsToAColor(copy, env.blue);
assert.deepStrictEqual(pixel(photo, 1, 1), [255, 0, 0, 255], 'duplicate is independent');
const target = env.makeEmptyPicture(10, 10);
env.copyInto(photo, target, 2, 3);
assert.deepStrictEqual(pixel(target, 3, 4), [255, 0, 0, 255]);
assert.throws(() => env.getPixel(photo, 99, 0), /getPixel: expected/);
env.repaint(photo);
assert.strictEqual(shown, photo);
env.explore(photo);
assert.strictEqual(shown, photo);

/* writePictureTo downloads a real PNG. */
env.writePictureTo(photo, 'result.png');
const pngDownload = downloads[downloads.length - 1];
assert.strictEqual(pngDownload.name, 'result.png');
return pngDownload.content.arrayBuffer().then(buffer => {
  const bytes = new Uint8Array(buffer);
  assert.deepStrictEqual(Array.from(bytes.slice(0, 8)),
    [137, 80, 78, 71, 13, 10, 26, 10], 'PNG signature');

  /* Sound. */
  const sound = env.makeEmptySoundBySeconds(0.5, 22050);
  assert.strictEqual(env.getLength(sound), 11025);
  assert.strictEqual(env.getNumSamples(sound), 11025);
  assert.strictEqual(env.getDuration(sound), 0.5);
  assert.strictEqual(env.getSamplingRate(sound), 22050);
  env.setSampleValueAt(sound, 0, 12000);
  env.setSampleValueAt(sound, 1, 99999);
  assert.strictEqual(env.getSampleValueAt(sound, 0), 12000);
  assert.strictEqual(env.getSampleValueAt(sound, 1), 32767, 'samples clamp');
  const sample = env.getSampleObjectAt(sound, 2);
  env.setSampleValue(sample, -5000);
  assert.strictEqual(env.getSampleValue(sample), -5000);
  assert.strictEqual(env.getSamples(sound).length, 11025);
  const dup = env.duplicateSound(sound);
  env.setSampleValueAt(dup, 0, 1);
  assert.strictEqual(env.getSampleValueAt(sound, 0), 12000, 'duplicate sound is independent');
  assert.strictEqual(env.getLength(env.makeEmptySound(100)), 100);
  assert.ok(env.makeSound('song.wav').samples.length > 0, 'makeSound degrades gracefully');
  env.play(sound);            // no WebAudio in Node: logs, does not crash
  env.blockingPlay(sound);
  env.playNote(60, 500, 127);
  env.stopPlaying(sound);
  env.openSoundTool(sound);
  assert.ok(shown && shown.width === 640, 'openSoundTool shows a waveform');
  env.explore(sound);

  env.writeSoundTo(sound, 'tone.wav');
  const wavDownload = downloads[downloads.length - 1];
  assert.strictEqual(wavDownload.name, 'tone.wav');
  return wavDownload.content.arrayBuffer();
}).then(buffer => {
  const bytes = new Uint8Array(buffer);
  const text = String.fromCharCode.apply(null, Array.from(bytes.slice(0, 44)));
  assert.ok(text.startsWith('RIFF'), 'WAV RIFF header');
  assert.ok(text.includes('WAVE'), 'WAV WAVE header');
  assert.ok(text.includes('data'), 'WAV data chunk');
  assert.strictEqual(bytes.length, 44 + 11025 * 2);

  /* Turtle / world: heading 0 is up, clockwise. */
  const world = env.makeWorld();
  assert.strictEqual(world.width, 640);
  assert.strictEqual(world.height, 480);
  const turtle = env.makeTurtle(world);
  assert.strictEqual(env.getTurtleList(world).length, 1);
  assert.strictEqual(env.getXPos(turtle), 320);
  assert.strictEqual(env.getYPos(turtle), 240);
  env.setPenColor(turtle, env.red);
  assert.strictEqual(env.getPenColor(turtle).r, 255);
  env.setPenWidth(turtle, 3);
  assert.strictEqual(env.getPenWidth(turtle), 3);
  env.forward(turtle, 100);
  assert.strictEqual(Math.round(env.getXPos(turtle)), 320);
  assert.strictEqual(Math.round(env.getYPos(turtle)), 140);
  assert.deepStrictEqual(pixel(world.picture, 320, 200), [255, 0, 0, 255],
    'turtle draws on the world picture');
  env.turnRight(turtle, 90);
  assert.strictEqual(env.getHeading(turtle), 90);
  env.forward(turtle, 50);
  assert.strictEqual(Math.round(env.getXPos(turtle)), 370);
  env.turnLeft(turtle);
  assert.strictEqual(env.getHeading(turtle), 0);
  env.backward(turtle, 40);
  assert.strictEqual(Math.round(env.getYPos(turtle)), 180);
  env.penUp(turtle);
  env.moveTo(turtle, 100, 100);
  env.penDown(turtle);
  env.turnToFace(turtle, 100, 0);
  assert.strictEqual(Math.round(env.getHeading(turtle)), 0);
  env.turn(turtle, 180);
  assert.strictEqual(Math.round(env.getHeading(turtle)), 180);
  env.drop(turtle);
  assert.ok(nonWhiteCount(world.picture) > 100, 'turtle marks on world');
  const lone = env.makeTurtle();
  assert.ok(lone.world, 'makeTurtle() creates a world');

  /* Movie. */
  const movie = env.makeMovie();
  const frame1 = env.makeEmptyPicture(20, 20, env.red);
  const frame2 = env.makeEmptyPicture(20, 20, env.blue);
  env.addFrameToMovie(movie, frame1);
  env.addFrameToMovie(movie, frame2);
  assert.strictEqual(movie.frames.length, 2);
  assert.deepStrictEqual(pixel(env.getFrame(movie, 0), 0, 0), [255, 0, 0, 255]);
  env.playMovie(movie, 12);
  assert.deepStrictEqual(pixel(shown, 0, 0), [255, 0, 0, 255]);
  assert.ok(intervalCallback, 'playMovie schedules frames');
  intervalCallback();
  assert.deepStrictEqual(pixel(shown, 0, 0), [0, 0, 255, 255], 'playMovie advances');
  env.openFrameSequencerTool(movie);
  const before = downloads.length;
  env.writeFramesToDirectory(movie, 'frames/');
  assert.strictEqual(downloads.length, before + 2, 'frames download as PNGs');
  const fromFile = env.makeMovieFromInitialFile('frame001.jpg');
  assert.strictEqual(fromFile.frames.length, 1, 'first frame from preview photo');

  /* Files / media path. */
  env.setMediaPath('/media/pics');
  assert.strictEqual(env.getMediaPath(), '/media/pics/');
  assert.strictEqual(env.getMediaFolder(), '/media/pics/');
  env.setMediaFolder('/media/other/');
  assert.strictEqual(env.getMediaPath(), '/media/other/');
  assert.strictEqual(env.pickAFile(), '/media/other/photo.jpg');
  assert.ok(env.pickAFolder().length > 0);
  assert.strictEqual(env.getShortPath('/a/b/c.jpg'), 'c.jpg');
  env.setLibPath('/lib');
  assert.strictEqual(env.getLibPath(), '/lib/');

  /* Input / output (prompt answers queued above). */
  assert.strictEqual(env.requestInteger('How many?'), 42);
  assert.strictEqual(env.requestString('Name?'), 'hello');
  const picked = env.pickAColor();
  assert.deepStrictEqual([picked.r, picked.g, picked.b], [255, 136, 0]);
  assert.strictEqual(env.requestIntegerInRange('Pick', 1, 5), 5, 'range clamps');
  env.showWarning('careful');
  env.showInformation('done');
  env.showError('oops');
  env.printNow('now', 1);
  assert.ok(logs.some(line => line.includes('now 1')));

  console.log('DevPad JES test OK (' + expectedFunctions.length + ' functions checked)');
}).catch(err => {
  console.error(err);
  process.exit(1);
});
