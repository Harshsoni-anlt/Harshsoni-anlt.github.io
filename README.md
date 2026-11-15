# Harsh Soni: portfolio

A lab notebook, not a résumé. One page says what I do and what I hold myself to, then puts a real object next to
every claim: each belief links to the system that obeys it, and each system shows its measured number, the sample it
was measured on, and its limit, in the same block. One case-study page per system at `/work/<name>/`.

Static [Astro](https://astro.build) site. No UI framework, one stylesheet, about 1 KB of JavaScript on the home page.
Every word and every number is in the HTML before any script runs; motion only adds.

## Motion, and what you get without it

| What | How | Without it (no JS, reduced motion, older browser) |
|---|---|---|
| Annotated statement | SVG strokes revealed once, left to right, with a `clip-path` animation | Strokes already drawn |
| Diagrams draw as you scroll | CSS `animation-timeline: view()` inside `@supports` | Finished diagram |
| One explorable per system | ~1 KB of vanilla JS over the measured rows only | Static chart with every value labelled |
| Demo loops | Poster first; video created only when half in view | Poster; full demo on the case-study page |
| Home ↔ case study | Cross-document view transitions, opt-in inlined in `<head>` | Normal page load |

## Palette

Graphite paper, blue-black ink, a highlighter used only behind measured numbers. Green and red appear only as
status, always with a word.

| Token | Light | Dark |
|---|---|---|
| bg / surface | `#F5F5F1` / `#EBEAE4` | `#101114` / `#18191E` |
| text / muted | `#14151A` / `#55565E` | `#ECEBE6` / `#A09FA6` |
| accent (ink) | `#2F3C9E` | `#8DA4F0` |
| marker | `#FAE29B` | `#DCC27A` |
| holds / breaks | `#1C6E43` / `#AD2A1F` | `#62C08A` / `#F0897C` |

Type: Newsreader (statements), Inter (text), JetBrains Mono (numbers), self-hosted, Latin subset only.

## Adding a system

Add one Markdown file to `src/content/quests/` (the schema in `src/content.config.ts` lists every field: the number,
its sample, its limit, the case-study sections). Add its figure to `src/components/fig/` and register it in
`src/components/Figure.astro`. Demo files go in `public/demos/<name>{.mp4,.jpg,-loop.mp4,-loop.jpg}`.
Day-job work goes in `src/content/work/` (no client names); career facts live in `src/data/profile.ts`.

## Checks (CI runs both after the build; either failing blocks the deploy)

- `node scripts/contrast.mjs`: every colour pair the site uses, light and dark, computed (text ≥ 4.5:1, marks ≥ 3:1).
- `node scripts/check-html.mjs`: on the built site, without JS: every system's number and limit in one block,
  every internal link and anchor resolves, one h1 and a skip link per page, alt text, `preload="none"` on video,
  nothing hidden in CSS, home JS ≤ 3 KB, and nothing forbidden (phone, AI-assistant mentions, the reference
  architecture's vendor, "one platform", freelancing, Decision Gate counted as shipped).

`scripts/og.html` is the source of `public/og.jpg`; the command to re-render it is at its top.

## Run it

```bash
npm install
npm run dev     # http://localhost:4321
npm run build   # static site in dist/
```
