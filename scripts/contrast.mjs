// Recomputes WCAG contrast for every text and background pair, for each look in src/styles/looks/ and in both
// themes, from the colour tokens in that look's file (its :root block is the default theme, the
// prefers-color-scheme block the other). Body text needs 4.5:1; large text and marks need 3:1. Hairlines are
// decorative. Exits 1 on any failure.
import { readFileSync, readdirSync } from 'node:fs'

const DIR = new URL('../src/styles/looks/', import.meta.url)
const tokens = block => Object.fromEntries([...(block ?? '').matchAll(/--([\w-]+):\s*(#[0-9a-fA-F]{6})\b/g)].map(m => [m[1], m[2]]))
const NEED = ['bg', 'alt', 'surface', 'mat', 'text', 'muted', 'accent', 'status', 'line']

const lin = c => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
const lum = h => { const [r, g, b] = [1, 3, 5].map(i => lin(parseInt(h.slice(i, i + 2), 16) / 255)); return 0.2126 * r + 0.7152 * g + 0.0722 * b }
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05) }
// Self-check against known values, so a broken formula can't pass everything.
if (ratio('#000000', '#ffffff').toFixed(1) !== '21.0' || ratio('#777777', '#ffffff').toFixed(2) !== '4.48') { console.log('FAIL: contrast formula'); process.exit(1) }

// site.css maps --holds to --text and --breaks to --status, so those two are covered by the pairs below.
const GROUNDS = ['bg', 'alt', 'surface', 'mat']
const PAIRS = [
  // [foreground, background, minimum, what]
  ...['text', 'muted', 'accent', 'status'].flatMap(fg => GROUNDS.map(bg => [fg, bg, 4.5, 'text'])),
  ['bg', 'text', 4.5, 'text selection, skip link'],
  ...['text', 'muted', 'accent', 'status'].flatMap(fg => ['bg', 'surface'].map(bg => [fg, bg, 3, 'large text, slider track and thumb, chart marks, dots'])),
]

let failed = 0, themes = 0
const looks = readdirSync(DIR).filter(f => f.endsWith('.css')).sort()
const WANT = ['s1', 's1-r3', 's2', 's2-r3', 's3', 's3-r3'].map(l => l + '.css').sort()
if (looks.join() !== WANT.join()) { console.log(`FAIL: expected ${WANT.join(', ')} in src/styles/looks/, found ${looks.join(', ')}`); process.exit(1) }
for (const file of looks) {
  const css = readFileSync(new URL(file, DIR), 'utf8')
  const first = css.match(/^:root \{([\s\S]*?)\n\}/m)?.[1]
  const [, otherName, other] = css.match(/prefers-color-scheme: (light|dark)\) \{\s*:root \{([\s\S]*?)\}/) ?? []
  const firstName = first?.match(/color-scheme: (light|dark)/)?.[1]
  // A parse miss would make every comparison NaN; fail loudly instead.
  if (!firstName || !otherName || firstName === otherName) { console.log(`FAIL ${file}: could not read a light and a dark token block`); process.exit(1) }
  for (const [name, t] of [[firstName, tokens(first)], [otherName, tokens(other)]]) {
    const missing = NEED.filter(k => !t[k])
    if (missing.length) { console.log(`FAIL ${file} ${name}: missing tokens ${missing.join(', ')}`); process.exit(1) }
    themes++
    for (const [fg, bg, min, what] of PAIRS) {
      const r = ratio(t[fg], t[bg])
      // !(r >= min), not r < min: NaN must fail.
      if (!(r >= min)) { failed++; console.log(`FAIL ${file} ${name}: ${fg} on ${bg} = ${r.toFixed(2)} (needs ${min}, ${what})`) }
    }
    const low = Math.min(...PAIRS.filter(p => p[2] === 4.5).map(([fg, bg]) => ratio(t[fg], t[bg])))
    console.log(`${file.replace('.css', '')} ${name}${name === firstName ? ' (default)' : ''}: lowest text pair ${low.toFixed(2)}:1`)
  }
}
console.log(failed ? `${failed} contrast failure(s)` : `contrast: ${PAIRS.length} pairs pass in ${themes} themes (s1, s2, s3 and their -r3 versions × light, dark; text ≥ 4.5:1, large text and marks ≥ 3:1)`)
process.exit(failed ? 1 : 0)
