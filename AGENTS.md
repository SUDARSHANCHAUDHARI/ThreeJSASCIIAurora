# ThreeJSASCIIAurora Repository Instructions

## Scope

ThreeJSASCIIAurora is a single static page, `index.html`, with no build step and no image files: the character atlas is drawn on a canvas at load. Node checks live in `checks/`. Its runtime is three.js r170 (ES modules from jsDelivr through an import map, pinned to an exact version) and Google Fonts. Do not add a framework, bundler, backend or analytics unless the project owner explicitly asks.

## Behavior contracts

- Two passes. The scene pass runs once per cell into a `cols × rows` render target and stores the cell class in alpha as `(cls + 0.5) / NCLS`; the glyph pass and `countStars()` read it back with `floor(a · NCLS)`. `NCLS` is `GLYPHS.length` (10 classes), and every `GLYPHS` row has exactly 8 glyphs, one per brightness level. Add a class only by adding a row, and keep the class comment above `GLYPHS` in step.
- `activity(t)` drives the whole show on a 32 s loop and wraps negative time with `((t % LOOP) + LOOP) % LOOP`. Strength is exactly 0.42 in the quiet arcs (aurora 42%, kp 2), stays within 1.14 ± 0.17 from 4 to 21 s, and the surge peaks at 3.6 s (value 1, x 0.81, kp 7). Crowns peak at 9 and 16.5 s, the pink lower edge at 12.5 s.
- The HUD shows aurora `min(100, round(act · 100))` %, kp `round(act · 7 - 1.2 + 1.5 · surge)` clamped to 0..9, and the number of star-class cells, read back from the GPU every 400 ms.
- A shooting star starts 0.8 s into each 5.5 s slot and lives 0.9 s; its start and heading come from a seeded hash of its slot number, so the same second always shows the same star.
- Cells are 1.5 times taller than wide; cell widths are 4, 5, 6, 8, 10 and 12 CSS px, default 6. The grid is anchored to the top-left corner.
- The terminal version in `PythonProjects/PythonASCIIAuroraTerminal/aurora.py` uses the same timeline formulas and the same `GLYPHS` table. If one changes, change the other.
- `Space` pauses, `H` steps the cell size, `R` restarts. The panel's **Playback** (Play, Pause, Restart), **Cell size** and **Speed** (0 to 3×, scales the scene clock) stay in sync with the keys through `aria-pressed`. Shortcuts ignore keys held with Cmd, Ctrl or Alt, and `Space` on a focused button or slider belongs to that control.
- `window.__app` (`state`, `activity`, `drawAt(t)`) is the test hook. `drawAt(t)` draws that exact moment synchronously, pauses, and returns the HUD line. `?t=` sets the start time.
- The hamburger button opens and closes the settings with correct `aria-expanded`. Elements with `hidden` stay hidden: the `[hidden] { display: none !important; }` rule beats the `display: grid` on `.panel` and `.nogl`.
- `prefers-reduced-motion` opens the page paused at `STILL_T` (9 s, an active moment); Play or `Space` starts it.
- When WebGL is unavailable, the page shows the `#nogl` message instead of a blank screen.
- Keep the current look. Change it only when asked, one part at a time.

## Verification

Syntax-check the module script before committing:

```sh
awk '/<script type="module">/{f=1;next}/<\/script>/{f=0}f' index.html > /tmp/asciiaurora-check.mjs && node --check /tmp/asciiaurora-check.mjs
```

The Node checks live in `checks/`. Run everything below from `checks/`. First fetch the vendor file into `checks/vendor/` (ignored by Git):

```sh
curl --create-dirs -fsSLo vendor/three.module.js https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js
```

Then run each check and its control:

```sh
node timeline-check.mjs     # exit 0: quiet arcs 0.42 (42%, kp 2), plateau 0.97..1.31, surge peak 1 at 3.6 s with kp 7, 32 s loop incl. negative time, shooting-star window and path, GLYPHS 10 x 8, class survives the 8-bit alpha
node control-timeline.mjs   # exit 1: same check with the loop wrap reduced to t % LOOP
node api-check.mjs          # exit 0: import map pinned to r170, every THREE.* name the page uses is exported by r170, r170 still maps gl_FragColor and texture2D
node control-api.mjs        # exit 1: same check with THREE.sRGBEncoding (removed in r162) added
```

`timeline-check.mjs` cuts `activity`, `shootingStar` and `GLYPHS` out of `index.html`, so it follows the page. Run `api-check.mjs` whenever the three.js version or a `THREE.*` call changes.

A shader or WebGL error does not show up in these checks. It only appears in the browser console, so serve the folder (`python3 -m http.server -b 127.0.0.1`) and ask the owner to confirm the render. The bind address is not optional: `http.server` listens on every interface by default and serves dot-directories, so without it anyone on the same network can read the whole repository folder, generated local state and caches included. Do not use browser automation, screenshots, recordings or traces unless the project owner explicitly authorizes that exact action in the current request.

## Repository safety

- Use `SUDARSHANCHAUDHARI <sunny.sudarshan@gmail.com>` for Git operations.
- Stage files explicitly; do not use `git add .`.
- Never commit `.env*`, credentials, private keys, host-local state, or generated caches.
- This repository is **public**: the project owner approved public visibility on 2026-12-04. Everything committed here is world-readable, so never add anything that should not be.
- Do not add GitHub Actions workflows.
