# CLAUDE.md

Guidance for Claude Code when working in this repository.

## Overview

Single-page static portfolio for Muhammad Zunair, served by GitHub Pages at `www.zunair.dev` (set in `CNAME`). No build step, no framework, no dependencies — hand-written HTML, CSS and vanilla JS.

The previous Bootstrap/jQuery template site is preserved on the `legacy-2026` branch.

## Structure

- `index.html` — all content. Two-column layout: a sticky left `header.side` (name, role, section nav, socials) and a scrolling right `main` (About, "What I build" agent demo, Experience, Projects, Contact), plus the command palette markup
- `assets/site.css` — all styles; dark only. Tokens at the top (`--acc` lime, `--acc-2` violet). Collapses to one column under 960px
- `assets/site.js` — Dubai clock, cursor spotlight, active-section nav, scroll reveal, count-up stats, copy email, the scripted agent demo (`TASKS` array: each task has `ask`, `tools`, `answer`, `bullets`), and the ⌘K / `/` command palette (`commands` array; "Hire Zunair" fires confetti)
- `assets/img/` — `zunair.webp` (photo), `berto-home.webp` and `happytenant.webp` (product screenshots, 1400px WebP), `work/*.webp` (earlier client work, 960x540)
- `assets/favicon.svg`

Fonts: Geist and Geist Mono from Google Fonts.

## Development

```bash
python3 -m http.server 8080
```

## Deployment

Push to `master`; GitHub Pages deploys automatically.

## Conventions

- Add a role or project: copy an `<li class="item">` in the Experience or Projects list.
- The agent demo is illustrative; keep it labelled as such and don't present its numbers as real customer data.
- Keep it dependency-free and respect `prefers-reduced-motion`.
- Only state facts about work and employers that are already public.

- When changing `site.css` or `site.js`, bump the `?v=` tag on their links in `index.html` (Pages caches assets for 10 minutes).
