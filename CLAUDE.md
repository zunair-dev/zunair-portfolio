# CLAUDE.md

Guidance for Claude Code when working in this repository.

## Overview

Single-page static portfolio for Muhammad Zunair, served by GitHub Pages at `www.zunair.dev` (set in `CNAME`). No build step, no framework, hand-written HTML, CSS and JS. The only external code is Three.js, loaded as an ES module from unpkg for the hero.

Earlier designs live in git history; the original Bootstrap template site is on the `legacy-2026` branch.

## Structure

- `index.html` — all content: floating pill nav, hero (copy + 3D canvas), outcomes, about (swinging badge + word-reveal statement), work (berto.ai and HappyTenant case studies, Zplitwise phone mockup, Terminal log mockup), agent demo, experience timeline, toolbox, earlier-work gallery, contact, command palette, lightbox
- `assets/site.css` — all styles. Light theme by default; dark via the toggle (`data-theme` on `<html>`, saved in `localStorage`). Tokens at the top
- `assets/site.js` — clock, theme toggle (fires a `themechange` event), scroll progress, nav hide/active, reveal, count-up, rotating word, word-by-word statement, badge spring physics, screenshot tilt, terminal feed, agent demo (`TASKS`), lightbox, copy email, command palette (`commands`)
- `assets/core3d.js` — Three.js hero: shader core, orbit rings with hoverable nodes (`RINGS` labels), lead particles, drag to orbit, click the core for a burst. Pauses off-screen. A CSS fallback shows if WebGL fails
- `assets/img/` — `zunair-2026.webp` (photo), `berto-home.webp`, `happytenant.webp` (product screenshots), `work/*.webp` (earlier client work)

Fonts: Bricolage Grotesque (display), Inter (body), JetBrains Mono (labels), from Google Fonts.

## Development

```bash
python3 -m http.server 8080
```

## Deployment

Push to `master`; GitHub Pages deploys automatically.

## Conventions

- When changing `site.css`, `site.js` or `core3d.js`, bump the `?v=` tag on their links in `index.html` (Pages caches assets for 10 minutes). Rename image files when replacing them.
- The agent demo and hero counters are illustrative; keep them labelled as such and never present them as real customer data.
- Respect `prefers-reduced-motion`.
- Only state facts about work and employers that are already public.
