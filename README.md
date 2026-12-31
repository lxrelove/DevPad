# DevPad

<p align="center"><img src="docs/logo.png" width="160" alt="DevPad logo"></p>

**DevPad is a VS Code-style editor built for iPad and every kind of tablet.** It also works on desktop and the web, installs to the Home Screen, works offline after the first load, and keeps projects on the device. Phone support is improving.

[Open the live demo](https://lxrelove.github.io/DevPad/) · [Roadmap](https://github.com/users/lxrelove/projects/1) · [Releases](https://github.com/lxrelove/DevPad/releases)

![DevPad v1.3 interface](docs/devpad-interface.png)

## v1.3.3-beta — JES command-area terminal

The terminal is now a real JES command area: press Run to load a Python/JES file, then type commands in the terminal exactly like in JES — for example define `coolPic()` in the file, Run it, then type `show(coolPic())` in the terminal and the drawing appears in the preview. The environment stays alive between commands, expressions echo their result (`1 + 2` prints `3`), and multi-line `def`/`for`/`if`/`while` blocks continue with a `...` prompt until a blank line. Shell commands (`help`, `ls`, `cat`, `run`, `clear`) still work. This release also fixes stale-preview/cache issues: the version badge is always visible in the status bar, assets are versioned, open tabs check for updates, and JES Run always brings the image preview forward.

## v1.3.2-beta — complete JES API

DevPad now implements the full documented JES function library in the browser: picture/color/pixel with drawing (`addRectFilled`, `addLine`, ovals, arcs, text), sound with WebAudio playback and real WAV download, turtle/world, movies, files/media path and input/output — 108 functions, covered by a headless test (`scripts/test-jes.js`). The last picture created or changed is shown in the preview after Run, even without `show()`, and a new `drawing.py` example shows JES drawing. Browser limits are documented honestly below (no synchronous file picker or disk reads). Autocomplete remains the next release, v1.4.

## v1.3.1-beta — interface revamp

DevPad just got a full interface revamp, rebuilt for a 1:1 VS Code experience on iPad and every tablet:

- **Activity bar + Explorer:** the familiar VS Code left rail, with a toggleable Explorer, file-type icons, OUTLINE and TIMELINE sections.
- **Floating Command Palette:** centred, glowing, exactly where your fingers expect it.
- **Empty start:** DevPad opens clean, with the logo and a **New file** button. Examples live in Explorer → EXAMPLES, never pre-opened.
- **Preview in the layout:** the website/image preview takes real space and shrinks the editor instead of covering your project, in fullscreen and in split view alike.
- **Themes and preview size:** four background themes (Video Black, VS Code Dark, Midnight Blue, Light) and a Large/Small preview setting.
- **Faithful sessions:** close everything and DevPad reopens empty; leave a file open and it is still there.

Autocomplete, previously planned as v1.3, moves to the next release so this revamp could ship first.

## Demo video

<p align="center"><a href="docs/devpad-demo.mp4"><img src="docs/devpad-demo-autoplay.webp" width="960" alt="DevPad demo video"></a></p>

<p align="center"><a href="docs/devpad-demo.mp4"><strong>Watch the 10-second DevPad demo video</strong></a></p>

## What it does

- **Workspace:** multiple projects, folders, Explorer, tabs, ZIP and `.devpad` import/export.
- **Websites:** linked HTML, CSS and JavaScript tabs with simulated-localhost live preview.
- **Python/JES:** the full documented JES API (picture/color, sound, turtle/world, movies, files and input) with original/result preview, plus real Python for programs such as the included Sudoku solver.
- **Empty start:** DevPad opens with no file open, just the logo and a **New file** button. `Welcome.md` and the examples wait in Explorer → EXAMPLES.
- **DevPad Projects folder:** projects are mirrored automatically into a private `DevPad Projects` folder in browser storage. On desktop Chrome/Edge, Command Palette can also choose a real folder to sync. On iPad, use Export ZIP/.devpad to copy projects to Files/iCloud.
- **Command Palette:** press `Ctrl/Cmd+K` or `Ctrl/Cmd+Shift+P` to run commands, open files and search text across the whole project.
- **Editor:** clean VS Code-style layout, minimal header, Settings, themes, minimap, word wrap, find and replace, terminal/console, autosave and session restore.
- **Examples:** black and white, negative, red-only, brighten, rainbow gradient, JES drawing (`drawing.py`) and Sudoku, ready from Explorer.

## Python / JES

DevPad implements the documented JES function library in the browser (`js/jes.js`), so classic JES exercises run as they are:

- **Picture & color:** `makePicture`, `makeEmptyPicture`, `duplicatePicture`, `copyInto`, `getPixels`/`getAllPixels`, `getPixel`/`getPixelAt`, `getWidth`, `getHeight`, `getX`, `getY`, `getRed`/`getGreen`/`getBlue`, `setRed`/`setGreen`/`setBlue`, `getColor`, `setColor`, `setAllPixelsToAColor`, `makeColor`, `distance`, `makeBrighter`, `makeDarker`, `makeLighter`, `setColorWrapAround`, `getColorWrapAround`, `pickAColor`, `makeStyle`, drawing with `addLine`, `addRect`, `addRectFilled`, `addOval`, `addOvalFilled`, `addArc`, `addArcFilled`, `addText`, `addTextWithStyle`, plus `show`, `repaint`, `explore` and `writePictureTo` (downloads a PNG, or JPEG when the path ends in `.jpg`). Color constants (`black`, `white`, `red`, `orange`, `yellow`, `green`, `blue`, `pink`, `magenta`, `cyan`, `gray`, `lightGray`, `darkGray`) and style constants (`sansSerif`, `serif`, `mono`, `plain`, `bold`, `italic`) are included. The last picture created or changed is shown in the preview after Run, even without `show()`.
- **Sound:** `makeEmptySound`, `makeEmptySoundBySeconds`, `makeSound`, `getSound`, `duplicateSound`, `getLength`, `getNumSamples`, `getDuration`, `getSamplingRate`, `getSamples`, `getSampleObjectAt`, `getSampleValue`, `getSampleValueAt`, `setSampleValue`, `setSampleValueAt`, `play`, `blockingPlay`, `stopPlaying`, `playNote`, `writeSoundTo` (downloads a real WAV file) and `openSoundTool` (waveform in the preview). Playback uses WebAudio.
- **Turtle & world:** `makeWorld`, `makeTurtle`, `forward`, `backward`, `turnLeft`, `turnRight`, `turn`, `moveTo`, `turnToFace`, `penUp`, `penDown`, `drop`, `getHeading`, `getTurtleList`, `getXPos`, `getYPos`, `setPenColor`, `getPenColor`, `setPenWidth`, `getPenWidth`. Heading 0 points up and turns clockwise; turtles draw on the world picture in the preview.
- **Movies:** `makeMovie`, `makeMovieFromInitialFile`, `addFrameToMovie`, `getFrame`, `playMovie`, `openFrameSequencerTool`, `writeFramesToDirectory` (downloads the frames as PNG files).
- **Files & media path:** `pickAFile`, `pickAFolder`, `setMediaPath`, `setMediaFolder`, `getMediaPath`, `getMediaFolder`, `getShortPath`, `setLibPath`, `getLibPath`.
- **Input & output:** `requestNumber`, `requestInteger`, `requestIntegerInRange`, `requestString`, `showWarning`, `showInformation`, `showError`, `printNow`.

Browser limits, honestly: a web page cannot open a synchronous file picker or read files from disk, so `pickAFile()` uses the photo/demo image in the preview (upload a photo there to change it), `makeSound(path)` returns a silent sound you can fill with `setSampleValueAt`, `makeMovieFromInitialFile` starts from the preview photo, `blockingPlay` plays without pausing the program, and `writePictureTo` / `writeSoundTo` / `writeFramesToDirectory` download files instead of writing into a folder. Code that uses JES functions runs in the built-in JES interpreter; other Python runs as real Python.

## Install on iPad

1. Open the [live demo](https://lxrelove.github.io/DevPad/) in Safari.
2. Tap **Share**.
3. Tap **Add to Home Screen**.
4. Open DevPad from its Home Screen icon.

After the first load, the editor, JES images and website preview work offline. Real Python downloads its engine the first time it runs, so run the Sudoku example once while online if you want to prepare it.

On desktop, open the demo in a modern browser. A downloadable desktop setup is planned for later.

## Quick start

- Tap **Explorer** in the left activity bar to open files, actions and examples.
- Use **Preview** in the top bar to show or hide the website/image preview.
- Use **Run** in Explorer or the activity bar to execute Python/JES.
- Open **Settings** to change editor and terminal themes, font size, tab size, word wrap, minimap and line numbers.
- Export a ZIP or `.devpad` project before clearing browser data: drafts are stored locally in the browser.

## Known limits before the public beta

- iPadOS does not allow a normal web page to use true fullscreen; fullscreen is reserved for video. The installed PWA can therefore still show a softened strip at the top.
- Real Python needs one online first run to download its engine.
- Phone layout stability and a downloadable desktop setup are future work.
- A native iOS app is not planned at this stage.

## Feedback

Found a bug or missing a feature? [Open a GitHub issue](https://github.com/lxrelove/DevPad/issues/new/choose). Please include your device, browser, DevPad version and the steps to reproduce the problem.

## Looking for testers and contributors

DevPad is a public beta, so honest testing is more useful than compliments. If you code on an iPad or another tablet, please try the demo for a few minutes and tell us:

1. What broke on your device?
2. What felt confusing, slow or unfinished?
3. What is missing before you would use DevPad for real coursework or work?

Start from the open [`help wanted`](https://github.com/lxrelove/DevPad/issues?q=is%3Aissue+is%3Aopen+label%3A%22help+wanted%22) and [`good first issue`](https://github.com/lxrelove/DevPad/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22) tasks, then read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request.

## Support DevPad

DevPad is free during the public beta. Optional donations will help cover development time and future hosting for Pro features such as sync, cloud backup and AI error help. You can support development on [Ko-fi](https://ko-fi.com/lxrelove).

## Privacy

Projects, drafts and settings stay in the browser on the device. DevPad does not require an account. Exported ZIP and `.devpad` files are created locally.

## Structure

- `index.html` — interface
- `css/app.css` — base styles
- `css/revamp.css` — v1.3 interface revamp
- `js/core.js` — editor and website preview
- `js/jes.js` — full JES API (picture/color, sound, turtle, movie, files, input)
- `js/workspace.js` — projects, folders and Explorer
- `js/zip.js` — ZIP and `.devpad` import/export
- `js/boot.js` — startup and offline registration
- `js/editor.js` — editor behaviour and shortcuts
- `js/python.js` — real Python through Pyodide
- `js/settings.js` — Settings, guide and minimal-header actions
- `sw.js` — offline cache

## Development check

```sh
./scripts/check.sh
```

This syntax-checks every JavaScript file and runs the headless JES API test in `scripts/test-jes.js`.

Versions are published as GitHub releases. This is the first public beta: feedback and bug reports are welcome through GitHub Issues.

## Licence

DevPad is free and open source under the **MIT License**. See [LICENSE](LICENSE).
