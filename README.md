# ThreeJSASCIIAurora

**Live demo:** https://aurora-three.sudarshantechlabs.com

![License: MIT](https://img.shields.io/badge/license-MIT-green) ![three.js r170](https://img.shields.io/badge/three.js-r170-black) ![WebGL](https://img.shields.io/badge/platform-WebGL-blue)

> Northern lights drawn as coloured ASCII characters over a starry sky, a dark treeline and a frozen lake that mirrors them, rendered live with three.js.

ThreeJSASCIIAurora is a single-page WebGL piece. Three aurora curtains ripple and fold above a spruce treeline, stars and shooting stars fill the sky, and a frozen lake with snow drifts and cracks reflects it all. Every part of the picture is a coloured character on a grid. It is for anyone who wants a calm northern night in a browser tab.

## Screenshots

![ThreeJSASCIIAurora screenshot 1](screenshots/screenshot-1.jpg)
![ThreeJSASCIIAurora screenshot 2](screenshots/screenshot-2.jpg)
![ThreeJSASCIIAurora screenshot 3](screenshots/screenshot-3.jpg)
![ThreeJSASCIIAurora screenshot 4](screenshots/screenshot-4.jpg)
![ThreeJSASCIIAurora screenshot 5](screenshots/screenshot-5.jpg)

## Overview

The scene is worked out once per grid cell, not once per pixel, and each cell is then drawn as a character picked by what the cell shows and how bright it is: thin rays for aurora, `M` and `H` for the bright lower edge, `^` and `A` for trees, `~` and `=` for snow. The aurora's strength drifts over a 32-second loop, from quiet arcs through a breakup surge to active curtains with pink crowns, then fades. A small readout shows the aurora strength, a kp index and how many stars are visible. There is no model, no image file, no npm install and no build step.

## Features

- Three aurora curtains, each with a wavy lower edge, folds that travel along it, and rays of different heights above it. Colour runs from green at the base through teal to violet at the top, with blue patches and, during strong pulses, pink crowns and a pink lower edge.
- A breakup surge early in each loop: a bright knot runs along the middle curtain.
- A starry sky with twinkling stars, hidden where the aurora outshines them, and a shooting star every 5.5 seconds.
- A low far ridge and clusters of spruce trees on the horizon.
- A frozen lake that mirrors the sky and trees, with snow drifts and thin cracks laid out in perspective.
- A readout bottom-left (aurora %, kp, stars) and the clock and grid size top-right.
- A hamburger button opens the settings: **Playback** (Play, Pause, Restart), **Cell size** (4 to 12 px) and **Speed** (0 to 3×, the scene clock).
- Keyboard shortcuts: `Space` pauses, `H` steps through the cell sizes, `R` restarts the loop.
- Reduced-motion support: with `prefers-reduced-motion`, the page opens paused on an active moment; Play or `Space` starts it.
- A plain message instead of a blank screen when WebGL is not available.

## Usage

Open the page through any static file server:

```sh
git clone https://github.com/SUDARSHANCHAUDHARI/ThreeJSASCIIAurora.git
cd ThreeJSASCIIAurora
python3 -m http.server 8080
# open http://localhost:8080
```

Add `?t=9` to the address to start at a given second of the loop.

Requirements: a current browser with WebGL 2 and an internet connection. three.js and the fonts load from a CDN. Small cell sizes mean more cells; pick a larger **Cell size** on slower machines.

## How It Works

- **Two passes.** The first pass renders the scene into a small render target with one texel per cell (for example 288 × 106 cells on a wide screen). Each texel holds the cell's colour and, in its alpha, the cell's class: sky, star, aurora ray, aurora edge, trees, ice, snow, shooting star, crack or tree reflection. The second pass draws every screen pixel: it finds its cell, picks a glyph from a character atlas (ten classes, eight brightness levels each, at level `floor(v^0.75 · 8)`), tints it with the cell's colour and lays it over a soft glow from the neighbouring cells.
- **Aurora.** Each curtain's lower edge is a sum of slow sine waves and noise, plus two folds that slide along it in opposite directions. Above the edge, rays come from one-dimensional noise at three scales, so they flicker and drift sideways. The edge itself is a thin bright line that grows stronger where the curtain turns steep.
- **Timeline.** `activity(t)` sets the strength on a 32-second loop: 0.42 for the quiet arcs, a smooth ramp to about 1.14 from 1.5 to 4 seconds, a surge peaking at 3.6 seconds, crowns at 9 and 16.5 seconds, a pink edge at 12.5 seconds, and a fade from 21 to 28 seconds. The readout shows `min(100, round(strength · 100))` as aurora % and `round(strength · 7 - 1.2 + 1.5 · surge)`, clamped to 0..9, as kp.
- **Sky and land.** Stars sit on a jittered grid in scene space, one cell each. The treeline is a far ridge from layered noise plus spruce triangles grouped into clusters with gaps.
- **Frozen lake.** Below the horizon each cell maps to a point on the ice in perspective. The ice shows the mirrored sky, dimmed and streaked; snow drifts come from layered noise above a threshold; cracks are thin ridges of a low-frequency noise field, only on bare ice.
- **Star count.** Every 400 ms the page reads the cell grid back from the GPU and counts the cells marked as stars.

## Tech Stack

- [three.js](https://threejs.org/) r170, loaded as ES modules from jsDelivr through an import map
- `ShaderMaterial`, `WebGLRenderTarget` and `CanvasTexture` (the character atlas) from three.js
- WebGL 2 and GLSL
- HTML and CSS, no framework and no build step
- Fonts: Chakra Petch and IBM Plex Mono from Google Fonts
- Node checks: three.js r170 (MIT), fetched into `checks/vendor/` and not committed

## Deployment

Served by the shared **threejs-sites** Cloudflare Worker at
**https://aurora-three.sudarshantechlabs.com**. A push to `main` does not deploy: after a change, redeploy from the `stl-edge` repo.

| Setting | Value |
| --- | --- |
| Production branch | `main` |
| Framework preset | None |
| Build command | (empty, there is no build) |
| Build output directory | `/` |

`_headers` adds the security headers. There is no `_redirects`: it is one page with no routes.

**Visit counter.** `functions/api/visits.js` is a Cloudflare Pages Function at `/api/visits` (GET reads, POST adds one). The page counts one visit per browser per day and shows the total in the top-left corner. The count is stored in the shared D1 database `sudarshantechlabs-visits`, bound to the Pages project as `DB`, in the row `aurora`; the table creates itself. Without the binding, or on a local server, the counter simply stays hidden.

## License

MIT © 2026 Sudarshan Kishor Chaudhari (SudarshanTechLabs) — see [LICENSE](LICENSE).

---

## About

I'm Sudarshan Kishor Chaudhari, a Senior Quality Engineer, Test Automation specialist, and AI systems builder based in Bangkok, Thailand.

I have 13+ years of experience in software quality engineering, working across SaaS, fintech, gaming, web, mobile, cloud, and digital signage platforms. My background combines hands-on test automation with QA leadership, test strategy, CI/CD, release quality, production investigation, and cross-platform validation.

Alongside my professional QA career, I run [SudarshanTechLabs](https://sudarshantechlabs.com/), my independent engineering and product lab where I design, build, test, and ship software across Android, web, AI, cybersecurity, developer tooling, and cross-platform applications.

### What I work on

- ⚙️ **Quality Engineering & Test Automation** — Playwright, Selenium, Cypress, Appium, API testing, automation frameworks, end-to-end testing, CI/CD, release gates, GitHub Actions, risk-based testing, and production validation
- 🤖 **AI Systems & Automation** — AI agents, multi-agent orchestration, MCP servers, AI-assisted QA, prompt tooling, developer workflows, automation systems, and Claude Code plugins
- 📱 **Mobile & Cross-Platform Applications** — Android applications built with Kotlin and Jetpack Compose, Google Play releases, automated build and publishing pipelines, and cross-platform development spanning iOS, web, Windows, and macOS
- 🌐 **Web Applications & Platforms** — Full-stack applications using Next.js, TypeScript, Firebase, Cloudflare, REST APIs, and modern web infrastructure
- 🛠️ **Developer Tooling & CLI Engineering** — Rust, Python, TypeScript, CLI utilities, multi-repository tooling, build automation, release tooling, and engineering productivity systems
- 🛡️ **Cybersecurity & Observability** — Threat detection, log analysis, security auditing, vulnerability assessment, monitoring, and security-focused developer tools
- 📺 **Digital Signage & Device Platforms** — Content validation, playback testing, device compatibility, production investigation, monitoring, and QA across diverse hardware and operating-system environments

My work sits at the intersection of quality engineering, automation, AI, and software development. I approach products with a QA mindset from the beginning: understanding failure modes, designing for testability, automating repetitive work, and building release confidence into the engineering process.

Through SudarshanTechLabs, I also build products and tools from idea to production, covering architecture, development, testing, CI/CD, release automation, monitoring, and ongoing maintenance.

🌐 [sudarshantechlabs.com](https://sudarshantechlabs.com/) · 💼 [LinkedIn](https://linkedin.com/in/sudarshan-chaudhari) · 🐙 [GitHub](https://github.com/SUDARSHANCHAUDHARI) · ✉️ [sunny.sudarshan@gmail.com](mailto:sunny.sudarshan@gmail.com)
