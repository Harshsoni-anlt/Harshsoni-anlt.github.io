// Recomputes WCAG contrast for every colour pair the site uses, in both schemes, from the tokens in
// src/styles/site.css (light :root block + the prefers-color-scheme: dark block). Exits 1 on any failure.
// Text needs 4.5:1. Diagram marks and control borders (WCAG 1.4.11) need 3:1. Rules are decorative.
import { readFileSync } from 'node:fs'

const css = readFileSync(new URL('../src/styles/site.css', import.meta.url), 'utf8')
const tokens = block => Object.fromEntries([...(block ?? '').matchAll(/--([\w-]+):\s*(#[0-9a-fA-F]{6})/g)].map(m => [m[1], m[2]]))
const light = tokens(css.match(/^:root \{([\s\S]*?)\n\}/m)?.[1])
const dark = tokens(css.match(/prefers-color-scheme: dark\) \{\s*:root \{([\s\S]*?)\}/)?.[1])

const NEED = ['bg', 'surface', 'text', 'muted', 'rule', 'accent', 'mark', 'mark-fg', 'holds', 'breaks']
for (const [name, t] of [['light', light], ['dark', dark]]) {
  const missing = NEED.filter(k => !t[k])
  // A parse miss would make every comparison NaN and "pass" silently.
  if (missing.length) { console.log(`FAIL: could not read ${name} tokens: ${missing.join(', ')}`); process.exit(1) }
}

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
]

let failed = 0
for (const [name, t] of [['light', light], ['dark', dark]]) {
  for (const [fg, bg, min, what] of PAIRS) {
    const r = ratio(t[fg], t[bg])
    if (r < min) { failed++; console.log(`FAIL ${name}: ${fg} on ${bg} = ${r.toFixed(2)} (needs ${min}, ${what})`) }
  }
  const low = Math.min(...PAIRS.filter(p => p[2] === 4.5).map(([fg, bg]) => ratio(t[fg], t[bg])))
  console.log(`${name}: lowest text pair ${low.toFixed(2)}:1`)
}
console.log(failed ? `${failed} contrast failure(s)` : `contrast: ${PAIRS.length} pairs pass in light + dark (text ≥ 4.5:1, marks ≥ 3:1)`)
process.exit(failed ? 1 : 0)
