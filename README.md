# Harsh Soni: portfolio

A question you can poke at. The first screen is a bench: pick a system, move one control through the states that
were actually measured, and watch the model go wrong and the cheap check outside it catch it. Below it the home page
is a front page fed by content files (the question, the newest work, the newest findings, open questions, notes, how
I work), so it holds four systems or twelve without a layout change. The question under all of it: *when does a
model invent instead of saying it can't tell, and can a cheap check outside the model catch it first?*

Every finding carries its number, the sample it was measured on and its limit in the same row. Projects are the
evidence; each one stands alone, and what they share is the question, not a system.

Static [Astro](https://astro.build) site. No UI framework, one stylesheet, about 3 KB of its own JavaScript on the
home page. Every word and every number of the content is in the HTML before any script runs; motion only adds. The
one line a script fills in is the footer's [visitor count](#visitor-count).

## Pages

| URL | What it is | Source |
|---|---|---|
| `/` | Statement and the bench → the question → newest work → newest findings → now, open questions and notes → how I work → contact | `src/pages/index.astro` |
| `/work/` | Every system, shipped first, then measured only | `src/pages/work/index.astro` |
| `/research/` | The question, why it, what's measured, what's open, what would show it wrong, reading, the by-area index | `src/data/research.ts` |
| `/notes/`, `/notes/<slug>/` | Dated notes: Measured · Revision · Reading, not run · Field note · Built in the open | `src/content/notes/*.md` |
| `/notes/rss.xml` | RSS for the notes, written by hand | `src/pages/notes/rss.xml.ts` |
| `/now/` | What I'm measuring, what's next, what I'm reading; newest on top, older kept | `src/content/now/*.md` |
| `/work/<slug>/` | One case study per system | `src/content/quests/*.md` |
| `/about/` | Career, awards, certifications, education | `src/data/profile.ts`, `src/content/work/*.md` |
| `/resume/`, `/profile.json`, `/llms.txt` | Résumé and machine-readable summaries | |
| `/sitemap.xml`, `/robots.txt` | Every indexed page, for search engines; structured data (schema.org Person, WebSite) is in `src/lib/seo.ts` | `src/pages/sitemap.xml.ts` |

## Adding things

- **A note:** one Markdown file in `src/content/notes/`. Frontmatter: `title`, `workDate` (when the work happened),
  `writtenDate`, `type`, optional `n`, `status` (open or settled), optional `question` (an open-question id from
  `src/data/research.ts`) and `system` (a slug), and a one-line `summary`. Both dates always show. Body ≤ 500 words.
- **A now entry:** one file in `src/content/now/` with `date`, `measuring`, `next`, `reading`. The home page prints
  the newest; `/now/` keeps the rest.
- **A finding or an open question:** `src/data/research.ts`. A finding is either measured (number on the
  highlighter, with its sample) or built in the open (a label, no highlighter), and always has a limit.
- **A system:** one file in `src/content/quests/` (the schema in `src/content.config.ts` lists every field). That
  one file gives it a tile on `/work/`, a case study at `/work/<name>/`, and lines in the résumé, `profile.json`
  and `llms.txt`; every count on the site updates by itself. Optional:
  - `featured: true` makes it eligible for the home page: the gallery shows the newest four shipped ones (in-progress
    systems stay on `/work/` and the bench).
  - `media: { w, h, alt, small }` with `public/demos/<name>.jpg` (screenshot, 1280 wide), `<name>.mp4` (case-study
    video) and, with `small: true`, `<name>-640.jpg` for the gallery's `srcset` (`sips -Z 640 -s format jpeg -s
    formatOptions 70 <name>.jpg --out <name>-640.jpg`). Without `media` the tile is set in type from its number.
  - A `demo` block (below) puts it on the home bench as a tab when it is also featured, and gives its case study a
    working figure if it has no hand-drawn one in `src/components/fig/`.
  A system that is only measured stays "Measured, not built" with no repo link, and is never counted
  as shipped.

### Adding a demo to a system

The bench (`src/components/Bench.astro`) has no code for any particular system; it draws whatever the `demo` block
says. Every step must be a state that was measured, transcribed from the system's figure, its quest file or
`the content inventory`. Where no answer text was recorded, the answer is the measured score.

```yaml
featured: true
demo:
  tab: Noisy voice                   # tab label, two words at most
  prompt: Turn up the noise.         # the instruction, six words at most
  control: { kind: range, label: Noise, low: clean, high: louder }   # range = a dial; choice = a row of options
  stimulus: { kind: quote, label: Said, text: "“Aisle four, bay seven.”" }
  #   or { kind: image, src, w, h, alt, credit }   per step: stimulus: { filter: blur(9px) }
  #   or { kind: bar, left: kept local, right: sent to the cloud }   per step: stimulus: { split: [204, 96] }
  labels: { metric: Fields right }   # also answer: (default "The model") and check: (default "My check")
  hint: Drag until it breaks         # optional; beside the control until first touched (defaults shown)
  start: 0                           # a step where the model is not failing; the build refuses otherwise
  steps:
    - { label: clean, name: No added noise, answer: Every field right., verdict: right, metric: 6/6, check: Lets it through., checkVerdict: pass }
    - { label: "−10", name: −10 dB SNR, stimulus: { level: .86 }, answer: "“apartment 4 day care”", verdict: invented, metric: 1/6, check: Refuses the recording., checkVerdict: refuse }
  sample: One note in a synthetic voice.
  limit: Every test used a synthetic voice.
```

Verdicts are `right`, `invented`, `lowered`, `unsure`, `na`, `level`, `same`, `below`; check verdicts are `pass`,
`refuse`, `route`, `strict` (refuses something that was fine), `warn` (flags it and leaves the choice to you). Each
shows as a word with its colour; the table of words and colours is `VERDICT` and `CHECK` in `src/lib/site.ts`. Leave
a verdict out only when nothing was judged.
A failing model verdict, and a check that refuses, turn their read-out into a solid block; that flip is the event.
On a `quote` stimulus, `stimulus: { level: 0–1 }` per step draws noise behind the quote (an ordinal illustration of
the step, never printed). Tabs order themselves: demos where the model fails, then demos where only the check
refuses, then the rest, newest first within each.
Quote any value with a comma in it: the schema is strict, so a stray key fails the build instead of vanishing.

## Motion, and what you get without it

| What | How | Without it (no JS, reduced motion, older browser) |
|---|---|---|
| Annotated statement | SVG strokes revealed once, left to right, with a `clip-path` animation | Strokes already drawn |
| Diagrams draw as you scroll | CSS `animation-timeline: view()` inside `@supports` | Finished diagram |
| The bench | About 1 KB of vanilla JS (shared with the case-study explorables) moves one step at a time; a bad read-out jolts once; the dial's hint nudges until first touched | Every step listed as a row: name, answer, check, number |
| Explorables on case studies | The same script, over the measured rows only | Static chart with every value labelled |
| Demo video on each case study | Poster first, `preload="none"` | Poster and a download link |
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

Type: Newsreader (statements), Inter (text), JetBrains Mono (numbers, dates, kickers), self-hosted, Latin subset
only. Ruled rows and a mono date gutter; no cards, no panel inside a panel.

## Checks (CI runs both after the build; either failing blocks the deploy)

- `node scripts/contrast.mjs`: every colour pair the site uses, light and dark, computed (text ≥ 4.5:1, marks ≥ 3:1).
- `node scripts/check-html.mjs`, on the built site without JS: every finding has a highlighted number or the
  "Built in the open" label, with its sample and its limit in the same block, and links to its note and system;
  `/work/` lists every system, shipped first; every bench tab is a featured system with a demo and has a case study;
  every bench step has an answer (or score) and a check, and the bench starts where the model isn't failing; every
  count on home, `/work/`, `profile.json` and `llms.txt` matches the content; a measured-only system is never
  counted as shipped and has no repo link; home has a dated "now" line; every note page shows both dates and its type and stays ≤ 500 words; `/about/` carries the career;
  `/research/` keeps its six areas; every internal link and anchor resolves; one h1 and ordered headings per page;
  labelled navs; no `<video>` in the home HTML; home JS ≤ 3.5 KB of the site's own (the visitor counter is held to its
  own rules, below); and nothing on the script's forbidden list ships.

`scripts/og.html` is the source of `public/og.jpg`; the command to re-render it is at its top.

## Visitor count

The footer can show a line such as "1,284 visits since 19 Dec 2026". The counting is done by
[GoatCounter](https://www.goatcounter.com): no cookies, and nothing that identifies a visitor is kept. It is the
only thing on the site that talks to another server. A visitor's browser loads GoatCounter's `count.js` (about 9 KB,
async) from `gc.zgo.at`, sends one page view to the account, and asks it for the site's total. A page view carries
the page's path and title, the referrer, the screen width, any query string and a flag for a browser that looks
automated; like every request, it also arrives
with the visitor's IP address and browser name; GoatCounter's documentation says it keeps those in memory for eight
hours to tell visits apart and never writes them to disk. The site sets no
Content-Security-Policy; if one is ever added it has to allow `https://gc.zgo.at` for scripts and
`https://<code>.goatcounter.com` for images and connections.

It is switched off until an account exists. The one place to set it is `COUNTER` in `src/lib/site.ts`:

1. Create a free account at goatcounter.com and pick a code name (the part before `.goatcounter.com`).
2. In GoatCounter, Settings → "Allow adding visitor counts on your website": turn it on. Without it the number
   can't be read and the footer line stays hidden.
3. In `src/lib/site.ts`, put the code name in place of the quoted `'GOATCOUNTER_CODE'` (leave
   `process.env.GOATCOUNTER_CODE` as it is), and set `since` to the day the change goes live, so the line never
   claims days that were not counted.

While the placeholder is there, no script, no request and no line ships. Once set:

- The line stays hidden until the number arrives, and stays hidden when it can't load (a blocker, GoatCounter
  down, scripts off) or while the total is still zero.
- GoatCounter caches the total for up to four hours, so the number runs a little behind.
- A "visit" is GoatCounter's unit: one reader opening one page, counted once per eight hours. A reader who opens
  six pages adds six. It is a count of pages read, not of people.
- To leave your own visits out, open the site once with `#toggle-goatcounter` at the end of the address.
- `GOATCOUNTER_CODE=<code> npm run build` builds with a code name without editing the file, for a local look.
- `check-html.mjs` holds each page to the counter's two script elements exactly as written (`count.js`, and the
  snippet that reads the total, `COUNTER_JS` in `src/lib/site.ts`). It fails on any other `<script src>` that points
  outside the site, on a count line that does not start hidden, on a start date that is not a day or is in the
  future, and on any of the counter's markup in a build with no code name. It reads `src` attributes; it does not
  parse what an inline script imports.

## Run it

```bash
npm install
npm run dev     # http://localhost:4321
npm run build   # static site in dist/
```
