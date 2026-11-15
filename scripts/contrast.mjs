// Recomputes WCAG contrast for every colour pair the site uses, in both schemes, from the tokens in
// src/styles/site.css (light :root block + the prefers-color-scheme: dark block), and the inverse band's two token
// sets (.b-inv, top level and inside the dark block). Exits 1 on any failure.
// Text needs 4.5:1. Diagram marks and control borders (WCAG 1.4.11) need 3:1. Rules are decorative.
import { readFileSync } from 'node:fs'

const css = readFileSync(new URL('../src/styles/site.css', import.meta.url), 'utf8')
const tokens = block => Object.fromEntries([...(block ?? '').matchAll(/--([\w-]+):\s*(#[0-9a-fA-F]{6})/g)].map(m => [m[1], m[2]]))
const light = tokens(css.match(/^:root \{([\s\S]*?)\n\}/m)?.[1])
const dark = tokens(css.match(/prefers-color-scheme: dark\) \{\s*:root \{([\s\S]*?)\}/)?.[1])
// The inverse band (systems gallery, one exhibit) swaps in the other theme's set; checked as two more themes.
const invLight = tokens(css.match(/^\.b-inv \{([\s\S]*?)\n\}/m)?.[1])
const invDark = tokens(css.match(/prefers-color-scheme: dark\) \{\s*:root \{[\s\S]*?\}\s*\.b-inv \{([\s\S]*?)\}/)?.[1])
const THEMES = [['light', light], ['dark', dark], ['inverse band, light page', invLight], ['inverse band, dark page', invDark]]

const NEED = ['bg', 'surface', 'text', 'muted', 'rule', 'accent', 'mark', 'mark-fg', 'holds', 'breaks']
for (const [name, t] of THEMES) {
  const missing = NEED.filter(k => !t[k])
  // A parse miss would make every comparison NaN and "pass" silently.
  if (missing.length) { console.log(`FAIL: could not read ${name} tokens: ${missing.join(', ')}`); process.exit(1) }
}

// Colours the CSS mixes from two tokens with color-mix(in srgb, a p%, b), recomputed here the same way.
const mix = (a, b, p) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * p + parseInt(b.slice(i, i + 2), 16) * (1 - p)).toString(16).padStart(2, '0')).join('')
for (const [, t] of THEMES) t.track = mix(t.muted, t.surface, 0.7) // the dial's unfilled track (--track in site.css)

const lin = c => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
const lum = h => { const [r, g, b] = [1, 3, 5].map(i => lin(parseInt(h.slice(i, i + 2), 16) / 255)); return 0.2126 * r + 0.7152 * g + 0.0722 * b }
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05) }
// Self-check against known values, so a broken formula can't pass everything.
if (ratio('#000000', '#ffffff').toFixed(1) !== '21.0' || ratio('#777777', '#ffffff').toFixed(2) !== '4.48') { console.log('FAIL: contrast formula'); process.exit(1) }

const PAIRS = [
  // [foreground, background, minimum, what]
  ...['text', 'muted', 'accent', 'holds', 'breaks'].flatMap(fg => ['bg', 'surface'].map(bg => [fg, bg, 4.5, 'text'])),
  ['mark-fg', 'mark', 4.5, 'number on the highlighter'],
  ['bg', 'text', 4.5, 'selected control (inverted)'],
  ['bg', 'accent', 4.5, 'text selection'],
  ...['muted', 'accent', 'breaks', 'text'].map(fg => [fg, 'bg', 3, 'chart mark / control border']),
  ['muted', 'surface', 3, 'meter fill on its track'],
  ['accent', 'surface', 3, 'selected meter fill on its track'],
  // Bands (the art direction). Accent band: every child re-points text, muted and accent to --bg.
  ['bg', 'accent', 4.5, 'accent band: question, close, links'],
  ['bg', 'accent', 3, 'accent band: focus ring, link underline, rules'],
  // Marker band: children re-point text, muted, accent to --mark-fg and bg, surface to --mark.
  ['mark-fg', 'mark', 4.5, 'marker band: all text'],
  ['mark', 'mark-fg', 4.5, 'marker band: label inside the kept-local bar'],
  ['mark-fg', 'mark', 3, 'marker band: chart bars, stepper, focus ring'],
  // The bench (src/components/Bench.astro) sits on --surface; its tabs sit on --bg with the selected one on --surface.
  ['surface', 'text', 4.5, 'bench: selected option (inverted)'],
  ['holds', 'surface', 4.5, 'bench: a read-out that holds (word, answer, check)'],
  ['breaks', 'surface', 4.5, 'bench: a read-out that breaks (word, answer, check)'],
  ['accent', 'surface', 4.5, 'bench: the "drag" hint'],
  ['muted', 'bg', 4.5, 'bench: an unselected tab'],
  ['accent', 'surface', 3, 'bench: dial fill, thumb, selected tab rule, focus ring'],
  ['breaks', 'surface', 3, 'bench: dial fill, thumb and tick on a failing step'],
  ['track', 'surface', 3, 'bench: the dial\'s unfilled track (muted mixed 70% into surface)'],
  ['muted', 'surface', 3, 'bench: tick marks'],
  ['bg', 'breaks', 4.5, 'bench: a loud read-out where the model fails (label, word, answer), a failing option'],
  ['bg', 'holds', 4.5, 'bench: a loud read-out where the check refuses (label, word, check)'],
  ['text', 'surface', 3, 'bench: the split bar and the option borders'],
  // Already covered above: answers, checks and labels on the panel (text, muted on surface), the measured number on
  // the highlighter (mark-fg on mark), the type-set gallery tile (text, muted on the inverse band's surface).
]

let failed = 0
for (const [name, t] of THEMES) {
  for (const [fg, bg, min, what] of PAIRS) {
    const r = ratio(t[fg], t[bg])
    // !(r >= min), not r < min: a colour that failed to parse gives NaN, which must fail rather than pass.
    if (!(r >= min)) { failed++; console.log(`FAIL ${name}: ${fg} on ${bg} = ${r.toFixed(2)} (needs ${min}, ${what})`) }
  }
  const low = Math.min(...PAIRS.filter(p => p[2] === 4.5).map(([fg, bg]) => ratio(t[fg], t[bg])))
  console.log(`${name}: lowest text pair ${low.toFixed(2)}:1`)
}
console.log(failed ? `${failed} contrast failure(s)` : `contrast: ${PAIRS.length} pairs pass in light, dark and both inverse bands (text ≥ 4.5:1, marks ≥ 3:1)`)
process.exit(failed ? 1 : 0)
