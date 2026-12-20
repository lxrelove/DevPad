# DevPad

**DevPad is a VS Code-style editor for iPad.** It runs in the browser, installs to the Home Screen, works offline after the first load, and keeps projects on the device.

[Open the live demo](https://lxrelove.github.io/DevPad/) · [Roadmap](https://github.com/users/lxrelove/projects/1) · [Releases](https://github.com/lxrelove/DevPad/releases)

![DevPad interface](docs/preview.svg)

## What it is

- **Workspace:** multiple projects, folders, Explorer, tabs, ZIP and `.devpad` import/export.
- **Websites:** linked HTML, CSS and JavaScript tabs with simulated-localhost live preview.
- **Python/JES:** image exercises in the browser with original/result preview.
- **Editor:** themes, minimap, find and replace, keyboard shortcuts, autosave and session restore.

## How it works

Open the demo, create or import a project, edit files in tabs, and watch the website or image preview update. Save a single file, export a ZIP, or export the whole workspace as `.devpad`. On iPad, use Safari → Share → Add to Home Screen for an app-like offline experience.

## Structure

- `index.html` — interface
- `css/app.css` — styles and themes
- `js/core.js` — editor, Python/JES and website preview
- `js/workspace.js` — projects, folders and Explorer
- `js/zip.js` — ZIP and `.devpad` import/export
- `js/boot.js` — startup and offline registration
- `js/editor.js` — themes, minimap and shortcuts
