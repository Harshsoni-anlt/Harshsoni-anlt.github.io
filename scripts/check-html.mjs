// JS-off check on the built site (dist/). A recruiter with scripts blocked, or a résumé crawler, must still get
// every route, every system with its number and its limit, and nothing private or forbidden may ship.
// Exits 1 on any failure. Run after `npm run build`.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const DIST = fileURLToPath(new URL('../dist/', import.meta.url))
const QUESTS = fileURLToPath(new URL('../src/content/quests/', import.meta.url))
const walk = d => readdirSync(d).flatMap(f => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]))
const files = walk(DIST)
const pages = files.filter(f => f.endsWith('.html'))
const read = f => readFileSync(f, 'utf8')
const home = read(join(DIST, 'index.html'))
// Hidden decoration (aria-hidden marks, SVG) is dropped; inline tags vanish without adding a space; block tags become one.
const text = h => h.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<svg[\s\S]*?<\/svg>|<sup[^>]*aria-hidden[^>]*>[\s\S]*?<\/sup>/g, '').replace(/<\/?(code|span|b|mark|a|em|strong)\b[^>]*>/g, '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ')
const homeText = text(home)
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const fails = []
const fail = m => fails.push(m)

// Frontmatter of each system, read the dumb way so this script needs no YAML parser.
const quests = readdirSync(QUESTS).map(f => {
  const src = read(join(QUESTS, f))
  const get = k => src.match(new RegExp(`^\\s*${k}: "?(.+?)"?$`, 'm'))?.[1]
  return { id: f.replace(/\.md$/, ''), title: get('title'), status: get('status'), value: get('value'), limit: get('limit')?.replace(/`/g, '') }
})

// 1. Home page, without JS: routes, contacts, the statement, and every system with its number and limit together.
for (const r of [/href="\/resume\/"/, /href="mailto:harshsoni\.hsw@gmail\.com"/, /linkedin\.com\/in\/harsh--soni/, /href="https:\/\/github\.com\/Harshsoni-anlt"/])
  if (!r.test(home)) fail(`home: missing ${r}`)
if (!homeText.includes('I make AI work inside real businesses, and build it to say when it doesn’t know.')) fail('home: H1 statement missing or changed')
for (const q of quests) {
  const strip = home.match(new RegExp(`<article[^>]*id="${q.id}"[\\s\\S]*?</article>`))?.[0]
  if (!strip) { fail(`home: no strip for ${q.id}`); continue }
  const ev = text(strip.match(/<div class="evidence">[\s\S]*?<\/div>/)?.[0] ?? '')
  if (!ev.includes(q.value)) fail(`home: ${q.id} number "${q.value}" not in its evidence block`)
  if (!ev.includes(`Limit: ${q.limit}`)) fail(`home: ${q.id} limit not in the same block as its number`)
  if (!existsSync(join(DIST, 'work', q.id, 'index.html'))) fail(`no case-study page for ${q.id}`)
  else if (!/<h2[^>]*>Limits<\/h2>/.test(read(join(DIST, 'work', q.id, 'index.html')))) fail(`work/${q.id}: no Limits section`)
  if (q.status === 'measuring') {
    if (!text(strip).includes('In progress — measured, not built')) fail(`home: ${q.id} not labelled "In progress — measured, not built"`)
    if (files.some(f => /\.(html|json|txt)$/.test(f) && read(f).includes(`github.com/Harshsoni-anlt/${q.id}`))) fail(`${q.id} links to a repo it doesn't have`)
  }
}

// 2. Nothing forbidden, anywhere the site ships text.
const FORBIDDEN = [
  [/\+91|63785|76653/, 'phone number'],
  [/Confidential/i, 'résumé "Confidential" footer'],
  [/claude|anthropic|chatgpt|co-authored/i, 'AI-assistant attribution'],
  [/nvidia|nemo/i, 'the reference architecture’s vendor'],
  [/one (architecture|platform)|same architecture/i, '"one architecture / platform" claim'],
  [/freelanc|upwork|mercor|cal\.com/i, 'freelancing'],
  [/\b(five|5) (shipped|systems shipped)/i, 'Decision Gate counted as shipped'],
  [/harshsoni\.skha/i, 'the old email'],
  [/tested on real data/i, 'the old field-log promise'],
  // Facts the review corrected: one condition count for FieldNote, calls ≠ messages, one latency figure.
  [/\beleven (synthetic )?conditions|\b11 (noise |synthetic )?conditions/i, 'FieldNote condition count other than 14'],
  [/fewer cloud calls/i, '"fewer cloud calls" (the cloud ran 25-message batches; say messages)'],
  [/0\.65 s/, 'Decision Gate latency other than 633 ms p50'],
]
for (const f of files.filter(f => /\.(html|json|txt)$/.test(f))) {
  const t = read(f)
  for (const [r, why] of FORBIDDEN) if (r.test(t)) fail(`${f.replace(DIST, '')}: ${why} (${r})`)
}

// 3. Structure and accessibility basics on every page.
for (const f of pages) {
  const h = read(f), name = f.replace(DIST, '/')
  if (/http-equiv="refresh"/.test(h)) continue // redirect stub
  if ((h.match(/<h1[\s>]/g) ?? []).length !== 1) fail(`${name}: needs exactly one h1`)
  if (!/<main id="content"/.test(h) || !/class="skip" href="#content"/.test(h)) fail(`${name}: missing skip link or main#content`)
  for (const img of h.match(/<img[^>]*>/g) ?? []) if (!/\balt="/.test(img)) fail(`${name}: img without alt`)
  for (const v of h.match(/<video[^>]*>/g) ?? []) if (!/preload="none"/.test(v)) fail(`${name}: video without preload="none"`)
  // Every internal link resolves to a built file, and every in-page anchor to an id.
  for (const [, href] of h.matchAll(/href="(\/[^"]*|#[^"]*)"/g)) {
    const [path, hash] = href.split('#')
    if (path) {
      const target = path.endsWith('/') ? join(DIST, path, 'index.html') : join(DIST, path)
      if (!existsSync(target)) fail(`${name}: link to ${href} does not resolve`)
    }
    const doc = path ? (existsSync(join(DIST, path, 'index.html')) ? read(join(DIST, path, 'index.html')) : '') : h
    if (hash && doc && !new RegExp(`id="${esc(hash)}"`).test(doc)) fail(`${name}: anchor ${href} has no target`)
  }
}

// 3b. The research page carries every area; the home page links to it; landmarks are labelled.
const researchPage = join(DIST, 'research', 'index.html')
if (!existsSync(researchPage)) fail('no /research/ page')
else {
  const rt = text(read(researchPage))
  for (const area of [...read(new URL('../src/data/research.ts', import.meta.url)).matchAll(/area: '([^']+)'/g)].map(m => m[1].replace('&', '&')))
    if (!rt.includes(area)) fail(`/research/: area "${area}" missing`)
}
if (!/href="\/research\/"/.test(home)) fail('home: no link to /research/')
if (!/<footer[^>]*id="contact"[\s\S]*?href="mailto:/.test(home)) fail('home: contact is not in a <footer> with the email')
for (const f of pages) for (const nav of read(f).match(/<nav[^>]*>/g) ?? []) if (!/aria-label="/.test(nav)) fail(`${f.replace(DIST, '/')}: <nav> without aria-label`)
if (/<video/.test(home)) fail('home: a <video> ships in the HTML (loops must be created on demand, poster first)')

// 4. Content never waits on an animation, and the home page's JS stays small.
const cssFiles = files.filter(f => f.endsWith('.css'))
// Keyframes may start from invisible (that is the animation); resting styles may not.
const resting = css => css.replace(/@keyframes[^{]+\{(?:[^{}]*\{[^}]*\})*[^}]*\}/g, '')
for (const f of cssFiles) if (/(?<![-\w])opacity:\s*0[;}]|visibility:\s*hidden/.test(resting(read(f)))) fail(`${f.replace(DIST, '')}: hides content in CSS`)
const js = [...home.matchAll(/<script(?![^>]*speculationrules)[^>]*>([\s\S]*?)<\/script>/g)].reduce((n, m) => n + Buffer.byteLength(m[1]), 0)
  + [...home.matchAll(/<script[^>]*src="([^"]+)"/g)].reduce((n, m) => n + statSync(join(DIST, m[1])).size, 0)
if (js > 3072) fail(`home: ${js} bytes of JS (budget 3 KB)`)

fails.forEach(m => console.log('FAIL', m))
console.log(fails.length ? `html check failed (${fails.length})` : `html check: ${pages.length} pages, ${quests.length} systems each with number + limit in one block, every link resolves, nothing forbidden, home JS ${js} B`)
process.exit(fails.length ? 1 : 0)
