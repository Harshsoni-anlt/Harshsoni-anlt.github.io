// JS-off check on the built site (dist/). A recruiter with scripts blocked, or a résumé crawler, must still get
// every route, every finding with its number (or label) and its limit, every system, every note with both dates,
// and nothing private or forbidden may ship. Exits 1 on any failure. Run after `npm run build`.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const DIST = fileURLToPath(new URL('../dist/', import.meta.url))
const SRC = fileURLToPath(new URL('../src/', import.meta.url))
const walk = d => readdirSync(d).flatMap(f => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]))
const files = walk(DIST)
const pages = files.filter(f => f.endsWith('.html'))
const read = f => readFileSync(f, 'utf8')
const page = p => (existsSync(join(DIST, p, 'index.html')) ? read(join(DIST, p, 'index.html')) : '')
const home = read(join(DIST, 'index.html'))
// Hidden decoration (aria-hidden marks, SVG) is dropped; inline tags vanish without adding a space; block tags become one.
const text = h => h.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<svg[\s\S]*?<\/svg>|<sup[^>]*aria-hidden[^>]*>[\s\S]*?<\/sup>/g, '').replace(/<\/?(code|span|b|mark|a|em|strong|time)\b[^>]*>/g, '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ')
const homeText = text(home)
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const fails = []
const fail = m => fails.push(m)

// Frontmatter read the dumb way, so this script needs no YAML parser.
const front = (dir, f) => {
  const src = read(join(SRC, 'content', dir, f))
  const get = k => src.match(new RegExp(`^${k}: "?(.+?)"?$`, 'm'))?.[1]
  return { id: f.replace(/\.md$/, ''), src, get }
}
const quests = readdirSync(join(SRC, 'content/quests')).map(f => {
  const { id, get, src } = front('quests', f)
  return { id, title: get('title'), status: get('status'), date: get('date'), featured: get('featured') === 'true', demo: /^demo:$/m.test(src), value: src.match(/^\s+value: "?(.+?)"?$/m)?.[1] }
})
const notes = readdirSync(join(SRC, 'content/notes')).map(f => {
  const { id, get, src } = front('notes', f)
  return { id, title: get('title'), workDate: get('workDate'), writtenDate: get('writtenDate'), type: get('type'), body: src.split(/^---$/m).slice(2).join('---') }
})
const WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine']
const word = n => WORDS[n] ?? String(n)
const shipped = quests.filter(q => q.status === 'shipped').length
const measuring = quests.length - shipped
// Findings and open questions live in a TS module; their ids are counted the same dumb way.
const researchSrc = read(join(SRC, 'data/research.ts'))
const nFindings = (researchSrc.match(/\bid: 'f-/g) ?? []).length
const nOpen = (researchSrc.match(/\bid: 'q-/g) ?? []).length

// 0. Every page the site promises exists.
for (const p of ['index.html', 'work/index.html', 'about/index.html', 'notes/index.html', 'now/index.html', 'research/index.html', 'resume/index.html', 'notes/rss.xml', 'profile.json', 'llms.txt', '404.html', ...quests.map(q => `work/${q.id}/index.html`)])
  if (!existsSync(join(DIST, p))) fail(`required page missing: /${p.replace(/index\.html$/, '')}`)

// 1. Home page, without JS: routes, contacts, the statement and the question, a dated "now".
for (const r of [/href="\/resume\/"/, /href="\/about\/"/, /href="\/notes\/"/, /href="\/research\/"/, /href="mailto:harshsoni\.hsw@gmail\.com"/, /linkedin\.com\/in\/harsh--soni/, /href="https:\/\/github\.com\/Harshsoni-anlt"/])
  if (!r.test(home)) fail(`home: missing ${r}`)
if (!homeText.includes('I make AI work inside real businesses, and build it to say when it doesn’t know.')) fail('home: H1 statement missing or changed')
if (!homeText.includes('The question under all of it: when does a model invent')) fail('home: the question is not the sentence after the statement')
if (!/id="now"[\s\S]*?<time datetime="\d{4}-\d\d-\d\d"/.test(home.match(/<section[^>]*id="now"[\s\S]*?<\/section>/)?.[0] ?? '')) fail('home: no dated "now" line')
for (const label of ['Measuring', 'Next', 'Reading']) if (!new RegExp(`id="now"[\\s\\S]*?<dt>${label}</dt>`).test(home)) fail(`home: now has no ${label} line`)
if (!/href="\/work\/"/.test(home)) fail('home: no link to /work/')

// 2. Findings (home tiles and /research/ rows): each has a highlighted number, or the "Built in the open" label and
//    no highlighter; its sample and its limit sit in the same evidence block as the number; it links its note and
//    its system. Home shows the newest four (fewer if there are fewer); /research/ shows every one.
for (const [name, h, want] of [['home', home, Math.min(4, nFindings)], ['/research/', page('research'), nFindings]]) {
  const rows = [...h.matchAll(/<article class="finding[^"]*" id="([^"]+)"[\s\S]*?<\/article>/g)]
  if (rows.length !== want) fail(`${name}: ${rows.length} findings, expected ${want}`)
  for (const [row, id] of rows) {
    const t = text(row)
    const ev = row.match(/<div class="evidence">[\s\S]*?<\/div>/)?.[0] ?? ''
    const measured = /<mark>/.test(ev)
    const built = t.includes('Built in the open')
    if (!/class="num[^"]*">[^<]*(<mark>)?[^<\s]/.test(ev)) fail(`${name}: finding ${id} has no number or label in its evidence block`)
    if (!measured && !built) fail(`${name}: finding ${id} has neither a measured number nor a label`)
    if (measured && built) fail(`${name}: finding ${id} is labelled built but highlights a number`)
    if (!/class="ev-n"[^>]*>[^<]+</.test(ev)) fail(`${name}: finding ${id}: its number has no sample in the same block`)
    if (!/Limit: \S/.test(text(ev))) fail(`${name}: finding ${id}: its limit is not in the same block as its number`)
    if (!/href="\/notes\/[^"]+\/"/.test(row) || !/href="\/work\/[^"]+\/"/.test(row)) fail(`${name}: finding ${id} doesn't link its note and its system`)
  }
}

// 3. Systems. /work/ lists every one (shipped first), each with a case study that has a Limits section; home's
//    gallery shows the newest four shipped, featured ones; a measured-only system is labelled, never has a repo link, is never
//    counted as shipped. Every count printed on home, /work/, profile.json and llms.txt matches the content.
const m = homeText.match(/\b(\w+) shipped systems and (\w+) measurements? so far/i)
if (!m || m[1].toLowerCase() !== word(shipped) || m[2].toLowerCase() !== word(measuring)) fail(`home: the count line doesn't match ${shipped} shipped / ${measuring} measured`)
const workIndex = page('work')
const tile = (h, id) => h.match(new RegExp(`<li id="${id}">[\\s\\S]*?</li>\\s*</ul>\\s*</li>`))?.[0]
const gallery = home.match(/<ol class="gallery">[\s\S]*?<\/ol>/)?.[0] ?? ''
const homeTiles = [...gallery.matchAll(/<li id="([^"]+)">/g)].map(x => x[1])
const galleryWant = quests.filter(q => q.featured && q.status === 'shipped').sort((a, b) => b.date.localeCompare(a.date)).slice(0, 4).map(q => q.id)
if (homeTiles.join() !== galleryWant.join()) fail(`home: gallery shows ${homeTiles.join()}, expected the newest shipped featured ${galleryWant.join()}`)
const order = [...workIndex.matchAll(/<li id="([^"]+)">/g)].map(x => quests.find(q => q.id === x[1])?.status)
if (order.lastIndexOf('shipped') > order.indexOf('measuring') && order.includes('measuring')) fail('/work/: an in-progress system is listed before a shipped one')
for (const q of quests) {
  const row = tile(workIndex, q.id)
  if (!row) fail(`/work/: no tile for ${q.id}`)
  else if (!row.includes(`href="/work/${q.id}/"`)) fail(`/work/: ${q.id} doesn't link its case study`)
  if (!page(`work/${q.id}`)) fail(`no case-study page for ${q.id}`)
  else if (!/<h2[^>]*>Limits<\/h2>/.test(page(`work/${q.id}`))) fail(`work/${q.id}: no Limits section`)
  if (q.status === 'measuring') {
    for (const [where, r] of [['/work/', row], ['home', tile(home, q.id)]]) {
      if (r && !text(r).includes('In progress: measured, not built')) fail(`${where}: ${q.id} not labelled "In progress: measured, not built"`)
      if (r && /Repo/.test(text(r))) fail(`${where}: ${q.id} has a repo link in its tile`)
    }
    if (files.some(f => /\.(html|json|txt|xml)$/.test(f) && read(f).includes(`github.com/Harshsoni-anlt/${q.id}`))) fail(`${q.id} links to a repo it doesn't have`)
    if (new RegExp(`"title": "${esc(q.title)}",\\s*"status": "shipped"`).test(read(join(DIST, 'profile.json')))) fail(`profile.json: ${q.id} counted as shipped`)
  }
}
const llms = read(join(DIST, 'llms.txt')), profileJson = read(join(DIST, 'profile.json'))
for (const [where, t] of [['home', homeText], ['/work/', text(workIndex)], ['profile.json', profileJson], ['llms.txt', llms]]) {
  for (const [, n] of t.matchAll(/shipped (\w+) AI systems/g)) if (n !== word(shipped)) fail(`${where}: "shipped ${n} AI systems", content has ${shipped}`)
  for (const [, n] of t.matchAll(/with (\w+) more being measured/g)) if (n !== word(measuring)) fail(`${where}: "${n} more being measured", content has ${measuring}`)
  for (const [, a, b] of t.matchAll(/\((\w+) shipped, (\w+) measured but not built\)/g)) if (a !== word(shipped) || b !== word(measuring)) fail(`${where}: "(${a} shipped, ${b} measured…)" doesn't match the content`)
}
for (const [label, n] of [['All work', quests.length], ['All findings', nFindings], ['All notes', notes.length], ['All open questions', nOpen]]) {
  const got = homeText.match(new RegExp(`${label} \\((\\d+)\\)`))?.[1]
  if (+got !== n) fail(`home: "${label} (${got})", content has ${n}`)
}

// 3b. The bench: one tab per featured system with a demo, each with a case study; every step shown without JS, each
//     with an answer (or score) and a check; it starts on a step where the model isn't failing; sample and limit
//     sit under each panel; controls are labelled and the read-outs are a polite live region.
const benchQuests = quests.filter(q => q.featured && q.demo).map(q => `demo-${q.id}`)
const tabs = [...home.matchAll(/<input[^>]*value="(demo-[^"]+)"[^>]*data-tab/g)].map(x => x[1])
if (!/class="bench"/.test(home)) fail('home: no bench')
if (benchQuests.length > 1 && (tabs.length !== benchQuests.length || tabs.some(t => !benchQuests.includes(t)))) fail(`home: bench tabs (${tabs.join()}) don't match the featured systems with a demo (${benchQuests.join()})`)
let nSteps = 0
for (const id of benchQuests) {
  const slug = id.slice(5)
  if (!existsSync(join(DIST, 'work', slug, 'index.html'))) fail(`bench: tab ${id} has no system page /work/${slug}/`)
  const panel = home.match(new RegExp(`<section[^>]*id="${id}"[\\s\\S]*?</section>`))?.[0]
  if (!panel) { fail(`bench: no panel for ${id}`); continue }
  if (!panel.includes(`href="/work/${slug}/"`)) fail(`bench: ${id} doesn't link its case study`)
  if (!/<h2[^>]*class="prompt"/.test(panel)) fail(`bench: ${id} has no prompt heading`)
  const steps = [...panel.matchAll(/<li[^>]*data-step[^>]*>[\s\S]*?<\/li>/g)].map(x => x[0])
  nSteps += steps.length
  if (steps.length < 2) fail(`bench: ${id} has ${steps.length} steps in its HTML`)
  steps.forEach((st, j) => {
    if (!text(st.match(/<span class="ans">[\s\S]*?<\/span>/)?.[0] ?? '').trim()) fail(`bench: ${id} step ${j} has no answer or score`)
    if (!text(st.match(/<span class="chk">[\s\S]*?<\/span>/)?.[0] ?? '').trim()) fail(`bench: ${id} step ${j} has no check`)
    if (!/data-label="[^"]+"/.test(st)) fail(`bench: ${id} step ${j} has no name`)
  })
  const start = steps.find(st => /^<li[^>]*class="on"/.test(st))
  if (!start) fail(`bench: ${id} marks no start step`)
  else if (/class="ro-a" data-tone="bad"/.test(start)) fail(`bench: ${id} starts on a step where the model fails`)
  const cap = text(panel.match(/<p class="demo-cap">[\s\S]*?<\/p>/)?.[0] ?? '')
  if (!/\S/.test(text(panel.match(/<span class="ev-n">[\s\S]*?<\/span>/)?.[0] ?? '')) || !/Limit: \S/.test(cap)) fail(`bench: ${id} has no sample and limit under it`)
  if (!/<ol class="steps" aria-live="polite">/.test(panel)) fail(`bench: ${id} read-outs are not a polite live region`)
  const r = panel.match(/<input id="([^"]+)" type="range"/)
  if (r && !new RegExp(`<label for="${r[1]}">[^<]+</label>`).test(panel)) fail(`bench: ${id} range has no label`)
  if (!r && !/<fieldset class="ctl choice"[^>]*>\s*<legend>[^<\s][^<]*/.test(panel)) fail(`bench: ${id} has neither a labelled range nor a choice with a legend`)
  // Every failing model read-out and every refusing check is loud; nothing else is.
  for (const [blk, tone] of panel.matchAll(/<div class="ro-[ac]" (?:data-tone="(\w+)")?[^>]*>/g)) {
    const loud = blk.includes('data-loud'), isCheck = blk.includes('ro-c')
    if (loud !== (isCheck ? !!tone && tone !== 'neutral' : tone === 'bad')) fail(`bench: ${id} has a ${isCheck ? 'check' : 'model'} read-out (${tone ?? 'no verdict'}) that is ${loud ? '' : 'not '}loud`)
  }
}
// Tab order: where the model fails first, then where only the check refuses, then the rest; newest first in each.
const rank = id => { const p = home.match(new RegExp(`<section[^>]*id="${id}"[\\s\\S]*?</section>`))?.[0] ?? ''; return /class="ro-a" data-tone="bad"/.test(p) ? 0 : /class="ro-c" data-tone="(good|bad)"/.test(p) ? 1 : 2 }
const date = id => quests.find(q => `demo-${q.id}` === id)?.date ?? ''
const wantTabs = [...tabs].sort((a, b) => rank(a) - rank(b) || date(b).localeCompare(date(a)))
if (tabs.join() !== wantTabs.join()) fail(`home: bench tabs in order ${tabs.join()}, expected ${wantTabs.join()}`)

// 4. Notes: every note has its own page showing both dates and its type, ≤ 500 words, and is listed.
const notesIndex = page('notes')
if (!notesIndex) fail('no /notes/ page')
if (!existsSync(join(DIST, 'notes', 'rss.xml'))) fail('no /notes/rss.xml')
else {
  const rss = read(join(DIST, 'notes', 'rss.xml'))
  const items = rss.match(/<item>[\s\S]*?<\/item>/g) ?? []
  if (!rss.startsWith('<?xml') || !/<rss[^>]*>[\s\S]*<\/rss>\s*$/.test(rss)) fail('rss.xml: not an <rss> document')
  if ((rss.match(/<item>/g) ?? []).length !== (rss.match(/<\/item>/g) ?? []).length) fail('rss.xml: unbalanced <item> tags')
  if (items.length !== notes.length) fail(`rss.xml: ${items.length} items for ${notes.length} notes`)
  for (const l of rss.match(/<link>[^<]*<\/link>|<guid[^>]*>[^<]*<\/guid>/g) ?? []) if (!/>https?:\/\//.test(l)) fail(`rss.xml: relative link ${l}`)
  for (const it of items) if ((it.match(/<pubDate>/g) ?? []).length !== 1) fail(`rss.xml: an item without exactly one pubDate`)
}
for (const n of notes) {
  if (!n.title || !n.workDate || !n.writtenDate || !n.type) { fail(`note ${n.id}: missing title, workDate, writtenDate or type`); continue }
  if (n.workDate > n.writtenDate) fail(`note ${n.id}: work date ${n.workDate} is after written date ${n.writtenDate}`)
  const h = page(`notes/${n.id}`)
  if (!h) { fail(`note ${n.id}: no page`); continue }
  for (const [dt, iso] of [['Work', n.workDate], ['Written', n.writtenDate]])
    if (!new RegExp(`<dt>${dt}</dt><dd><time datetime="${iso}"`).test(h)) fail(`note ${n.id}: ${dt.toLowerCase()} date not shown`)
  if (!/<dt>Type<\/dt><dd>[^<]+</.test(h)) fail(`note ${n.id}: type not shown`)
  const words = n.body.replace(/[#*`>\[\]()_-]/g, ' ').split(/\s+/).filter(Boolean).length
  if (words > 500) fail(`note ${n.id}: ${words} words (limit 500)`)
  if (!notesIndex.includes(`href="/notes/${n.id}/"`)) fail(`/notes/: ${n.id} not listed`)
}
if (!/<section[^>]*id="notes"[\s\S]*?href="\/notes\/[^"]+\/"/.test(home)) fail('home: no notes listed')

// 4b. Daily: /daily/ exists once there is a day file, and every day file has its own page and nothing else sits
//     under daily/. Every item links out over http(s), and the page text carries no stray data key or file path.
const dailyDir = join(SRC, 'content/daily')
const days = existsSync(dailyDir) ? readdirSync(dailyDir).filter(f => f.endsWith('.json')).map(f => f.replace(/\.json$/, '')) : []
const dailyPages = pages.filter(f => f.replace(DIST, '').startsWith('daily/'))
if (days.length && !page('daily')) fail('no /daily/ page although there are day files')
for (const d of days) if (!page(`daily/${d}`)) fail(`daily: no page for ${d}`)
if (days.length && dailyPages.length !== days.length + 1) fail(`daily: ${dailyPages.length} pages under /daily/, expected ${days.length + 1} (the newest day plus one per day file)`)
const DAILY_PRIVATE = [/marked_at/, /\b\d\d_[a-z]{3,}/i, /\/Users\//, /\bmemory\//]
for (const f of dailyPages) {
  const h = read(f), name = f.replace(DIST, '/')
  const words = h.replace(/<[^>]+>/g, ' ')
  for (const r of DAILY_PRIVATE) if (r.test(words)) fail(`${name}: a data key or file path in the text of a daily page (${r})`)
  const links = [...h.matchAll(/<a class="dy-a" href="([^"]*)"/g)].map(x => x[1])
  if (!links.length) fail(`${name}: no item links`)
  for (const href of links) if (!/^https?:\/\//.test(href)) fail(`${name}: item link is not http(s): ${href}`)
}

// 5. /about/ carries the career; /now/ exists; /research/ keeps its six areas and the question.
const about = text(page('about'))
if (!/<h2[^>]*id="h-career"[^>]*>Career<\/h2>/.test(page('about'))) fail('/about/: no career section')
for (const org of ['Kyndryl', 'UPL', 'HPCL', 'HCL Foundation', 'TISS']) if (!about.includes(org)) fail(`/about/: ${org} missing`)
if ((page('about').match(/<img /g) ?? []).length < 2) fail('/about/: award photos missing')
if (!/<time datetime="\d{4}-\d\d-\d\d"/.test(page('now'))) fail('/now/: no dated entry')
const rt = text(page('research'))
if (!rt) fail('no /research/ page')
for (const area of ['Documents & OCR', 'Agentic AI', 'NLP', 'Speech', 'Vision', 'Small models, local vs cloud'])
  if (!rt.includes(area)) fail(`/research/: area "${area}" missing`)
for (const h of ['Why this question', 'What has been measured', 'What is open', 'What would show it wrong', 'Reading, not run'])
  if (!rt.includes(h)) fail(`/research/: section "${h}" missing`)
if (!/OCR[\s\S]*?Applied at work/.test(rt)) fail('/research/: OCR is no longer "Applied at work"')

// 6. Nothing forbidden, anywhere the site ships text.
const FORBIDDEN = [
  [/\+91|63785|76653/, 'phone number'],
  [/Confidential/i, 'résumé "Confidential" footer'],
  [/claude|anthropic|chatgpt|co-authored/i, 'AI-assistant attribution'],
  [/nvidia|nemo/i, 'the reference architecture’s vendor'],
  [/one (architecture|platform)|same architecture/i, '"one architecture / platform" claim'],
  [/freelanc|upwork|mercor|cal\.com/i, 'freelancing'],
  [/\b(five|5) (shipped|systems shipped)|shipped five/i, 'Decision Gate counted as shipped'],
  [/harshsoni\.skha/i, 'the old email'],
  [/tested on real data/i, 'the old field-log promise'],
  [/\bweekly\b/i, '"weekly" (a promise that becomes the visible failure)'],
  [/preprint|arxiv|submitted to/i, 'a publication that doesn’t exist'],
  // Facts the reviews corrected: FieldNote's condition count, calls ≠ messages, one latency figure.
  [/\b14 conditions/i, 'FieldNote condition count no source states (the README table has 12, the script runs 10)'],
  [/fewer cloud calls/i, '"fewer cloud calls" (the cloud ran 25-message batches; say messages)'],
  [/0\.65 s/, 'Decision Gate latency other than 633 ms p50'],
]
for (const f of files.filter(f => /\.(html|json|txt|xml)$/.test(f))) {
  const t = read(f)
  for (const [r, why] of FORBIDDEN) if (r.test(t)) fail(`${f.replace(DIST, '')}: ${why} (${r})`)
}

// 7. Structure and accessibility basics on every page; every internal link and anchor resolves.
for (const f of pages) {
  const h = read(f), name = f.replace(DIST, '/')
  if (/http-equiv="refresh"/.test(h)) continue // redirect stub
  if ((h.match(/<h1[\s>]/g) ?? []).length !== 1) fail(`${name}: needs exactly one h1`)
  const levels = [...h.matchAll(/<h([1-6])[\s>]/g)].map(m => +m[1])
  levels.forEach((l, i) => i && l > levels[i - 1] + 1 && fail(`${name}: heading jumps from h${levels[i - 1]} to h${l}`))
  if (!/<main id="content"/.test(h) || !/class="skip" href="#content"/.test(h)) fail(`${name}: missing skip link or main#content`)
  for (const img of h.match(/<img[^>]*>/g) ?? []) if (!/\balt="/.test(img)) fail(`${name}: img without alt`)
  for (const v of h.match(/<video[^>]*>/g) ?? []) if (!/preload="none"/.test(v)) fail(`${name}: video without preload="none"`)
  for (const nav of h.match(/<nav[^>]*>/g) ?? []) if (!/aria-label="/.test(nav)) fail(`${name}: <nav> without aria-label`)
  for (const [, href] of h.matchAll(/href="(\/[^"]*|#[^"]*)"/g)) {
    const [path, hash] = href.split('#')
    if (path) {
      const target = path.endsWith('/') ? join(DIST, path, 'index.html') : join(DIST, path)
      if (!existsSync(target)) fail(`${name}: link to ${href} does not resolve`)
    }
    const doc = path ? page(path) : h
    if (hash && doc && !new RegExp(`id="${esc(hash)}"`).test(doc)) fail(`${name}: anchor ${href} has no target`)
  }
}
if (!/<footer[^>]*id="contact"[\s\S]*?href="mailto:/.test(home)) fail('home: contact is not in a <footer> with the email')
if (/<video/.test(home)) fail('home: a <video> ships in the HTML')

// 8. Content never waits on an animation, and the home page's JS stays small.
const cssFiles = files.filter(f => f.endsWith('.css'))
// Keyframes may start from invisible (that is the animation); resting styles may not.
const resting = css => css.replace(/@keyframes[^{]+\{(?:[^{}]*\{[^}]*\})*[^}]*\}/g, '')
for (const f of cssFiles) if (/(?<![-\w])opacity:\s*0[;}]|visibility:\s*hidden/.test(resting(read(f)))) fail(`${f.replace(DIST, '')}: hides content in CSS`)
const js = [...home.matchAll(/<script(?![^>]*speculationrules)[^>]*>([\s\S]*?)<\/script>/g)].reduce((n, m) => n + Buffer.byteLength(m[1]), 0)
  + [...home.matchAll(/<script[^>]*src="([^"]+)"/g)].reduce((n, m) => n + statSync(join(DIST, m[1])).size, 0)
if (js > 3072) fail(`home: ${js} bytes of JS (budget 3 KB)`)

fails.forEach(m => console.log('FAIL', m))
console.log(fails.length
  ? `html check failed (${fails.length})`
  : `html check: ${pages.length} pages, ${nFindings} findings each with a number or label, its sample and its limit in one block, ${quests.length} systems (${shipped} shipped) all on /work/, ${benchQuests.length} bench demos with ${nSteps} steps each with an answer and a check, ${notes.length} notes each with both dates and a type, ${days.length} daily page${days.length === 1 ? '' : 's'} by date, every count from content, every link resolves, nothing forbidden, home ${Buffer.byteLength(home)} B HTML, home JS ${js} B`)
process.exit(fails.length ? 1 : 0)
