# DevPad

<p align="center"><img src="docs/logo.png" width="160" alt="DevPad logo"></p>

**DevPad is a VS Code-style editor built for iPad and every kind of tablet.** It also works on desktop and the web, installs to the Home Screen, works offline after the first load, and keeps projects on the device. Phone support is improving.

[Open the live demo](https://lxrelove.github.io/DevPad/) · [Roadmap](https://github.com/users/lxrelove/projects/1) · [Releases](https://github.com/lxrelove/DevPad/releases)

![DevPad v1.3 interface](docs/devpad-interface.png)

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

<p align="center"><a href="docs/devpad-demo.mp4"><img src="docs/devpad-demo-poster.jpg" width="960" alt="Watch the DevPad demo video"></a></p>

<p align="center"><a href="docs/devpad-demo.mp4"><strong>Watch the 10-second DevPad demo video</strong></a></p>

## What it does

- **Workspace:** multiple projects, folders, Explorer, tabs, ZIP and `.devpad` import/export.
- **Websites:** linked HTML, CSS and JavaScript tabs with simulated-localhost live preview.
- **Python/JES:** JES image exercises with original/result preview, plus real Python for programs such as the included Sudoku solver.
- **Empty start:** DevPad opens with no file open, just the logo and a **New file** button. `Welcome.md` and the examples wait in Explorer → EXAMPLES.
- **DevPad Projects folder:** projects are mirrored automatically into a private `DevPad Projects` folder in browser storage. On desktop Chrome/Edge, Command Palette can also choose a real folder to sync. On iPad, use Export ZIP/.devpad to copy projects to Files/iCloud.
- **Command Palette:** press `Ctrl/Cmd+K` or `Ctrl/Cmd+Shift+P` to run commands, open files and search text across the whole project.
- **Editor:** clean VS Code-style layout, minimal header, Settings, themes, minimap, word wrap, find and replace, terminal/console, autosave and session restore.
- **Examples:** black and white, negative, red-only, brighten, rainbow gradient and Sudoku, ready from Explorer.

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

## Support DevPad

DevPad is free during the public beta. Optional donations will help cover development time and future hosting for Pro features such as sync, cloud backup and AI error help. You can support development on [Ko-fi](https://ko-fi.com/lxrelove).

## Privacy

Projects, drafts and settings stay in the browser on the device. DevPad does not require an account. Exported ZIP and `.devpad` files are created locally.

## Structure

- `index.html` — interface
- `css/app.css` — base styles
- `css/revamp.css` — v1.3 interface revamp
- `js/core.js` — editor, JES and website preview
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

Versions are published as GitHub releases. This is the first public beta: feedback and bug reports are welcome through GitHub Issues.

## Licence

DevPad is free and open source under the **MIT License**. See [LICENSE](LICENSE).
