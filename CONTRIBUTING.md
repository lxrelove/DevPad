# Contributing to DevPad

Thanks for helping DevPad become a real editor for iPad and other tablets. Testers are as important as code contributors: DevPad needs honest reports from real devices, browsers and coursework.

## Try DevPad first

- Demo: https://lxrelove.github.io/DevPad/
- Repository: https://github.com/lxrelove/DevPad

Please try the current demo before reporting a bug or opening a pull request. Include your device, browser, DevPad version and the exact steps that reproduce the problem.

## Good ways to help

- Test DevPad on iPad Safari, Android tablets, desktop browsers and phones.
- Report layout, keyboard, preview, offline, Python or JES problems with screenshots when possible.
- Improve examples, documentation and error messages.
- Pick an open issue labelled `good first issue` or `help wanted`.
- Suggest missing features, but explain the real coursework or work situation where you need them.

## Run DevPad locally

DevPad is a static web app. From the repository root, start any static file server, for example:

```sh
python3 -m http.server 8000
```

Then open `http://localhost:8000/` in your browser.

Before opening a pull request, run:

```sh
./scripts/check.sh
```

This syntax-checks the JavaScript files and runs the headless JES and terminal tests.

## Pull requests

- Keep each pull request focused on one problem or feature.
- Explain what changed, why it matters and how you tested it.
- Mention the device and browser you tested on when the change affects layout, touch, keyboard, preview or offline behaviour.
- Do not add personal data, credentials or unrelated formatting changes.
- If a change is large or changes the product direction, open an issue first so we can agree on the approach.

## Feedback we especially need

1. What broke on your device?
2. What felt confusing, slow or unfinished?
3. What is missing before you would use DevPad for real coursework or work?

Blunt, specific feedback is welcome. “This button is impossible to tap on iPad in landscape” helps much more than “nice app”.
