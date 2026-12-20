# CLAUDE.md

Guidance for Claude Code when working in this repository.

## Overview

Single-page static portfolio for Muhammad Zunair, served by GitHub Pages at `www.zunair.dev` (set in `CNAME`). No build step, no framework, no dependencies — hand-written HTML, CSS and vanilla JS.

The previous Bootstrap/jQuery "iPortfolio" template site is preserved on the `legacy-2026` branch.

## Structure

- `index.html` — all content: hero, selected work, experience timeline, approach/stack, contact, command palette markup
- `assets/site.css` — all styles. Design tokens (colours, fonts, spacing) are CSS variables at the top; dark theme overrides follow (`prefers-color-scheme` plus a `data-theme` attribute set by the toggle)
- `assets/site.js` — Dubai clock, theme toggle (persisted in `localStorage`), scroll reveal, count-up stats, copy-email, and the ⌘K / `/` command palette (the `commands` array; "Hire Zunair" fires confetti)
- `assets/favicon.svg`

Fonts: Instrument Serif (display), Inter Tight (body), JetBrains Mono (labels), loaded from Google Fonts.

## Development

```bash
python3 -m http.server 8080
```

## Deployment

Push to `master`; GitHub Pages deploys automatically.

## Conventions

- Add a project: copy an `<article class="card side">` (or `feature` for a headline product) inside `.work`. The grid is 6 columns: features span 3, side cards span 2.
- Elements with class `reveal` fade in on scroll; hero elements animate on load instead.
- Keep it dependency-free and respect `prefers-reduced-motion`.
- Only state facts about work and employers that are already public.
