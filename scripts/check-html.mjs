// JS-off check on the built site (dist/). A visitor with scripts blocked, or a crawler, must still get every route,
// the six sections in the nav, every system, every demo step, every note with both dates; the home page stays
// short and names no employer; no figure on hold and nothing private or forbidden may ship. Exits 1 on any failure. Run after `npm run build`.
import { createHash } from 'node:crypto'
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
  return { id, title: get('title'), order: +get('order'), status: get('status'), date: get('date'), featured: get('featured') === 'true', hold: get('hold') === 'true', media: /^media:/m.test(src), demo: /^demo:$/m.test(src), verified: /^  verified: true$/m.test(src), line: src.match(/^  line: "?(.+?)"?$/m)?.[1] }
})
const notes = readdirSync(join(SRC, 'content/notes')).map(f => {
  const { id, get, src } = front('notes', f)
  return { id, title: get('title'), workDate: get('workDate'), writtenDate: get('writtenDate'), type: get('type'), body: src.split(/^---$/m).slice(2).join('---') }
})
const WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine']
const word = n => WORDS[n] ?? String(n)
const shipped = quests.filter(q => q.status === 'shipped').length
const measuring = quests.length - shipped

// 0. Every page the site promises exists.
for (const p of ['index.html', 'work/index.html', 'about/index.html', 'notes/index.html', 'now/index.html', 'research/index.html', 'resume/index.html', 'notes/rss.xml', 'profile.json', 'llms.txt', '404.html', ...quests.map(q => `work/${q.id}/index.html`)])
  if (!existsSync(join(DIST, p))) fail(`required page missing: /${p.replace(/index\.html$/, '')}`)

// 1. Home page, without JS: the headline, the way in, the six sections in the nav, the close.
const NAV = [['Work', '/work/'], ['Research', '/research/'], ['Notes', '/notes/'], ['Daily', '/daily/'], ['About', '/about/'], ['Résumé', '/resume/']]
for (const r of [/href="mailto:harshsoni\.hsw@gmail\.com"/, /linkedin\.com\/in\/harsh--soni/, /href="https:\/\/github\.com\/Harshsoni-anlt"/, /href="\/now\/"/, /href="\/daily\/"/])
  if (!r.test(home)) fail(`home: missing ${r}`)
if (!homeText.includes('I build enterprise AI that says when it doesn’t know.')) fail('home: headline missing or changed')
if (!/<a[^>]*href="\/work\/"[^>]*><span class="link">See the work<\/span>/.test(home)) fail('home: no "See the work" link to /work/')
if (!/<footer[^>]*id="contact"[\s\S]*?href="mailto:/.test(home)) fail('home: the close is not a <footer> with the email')
// The trail's demos (since 13 Dec 2026): each is muted, inline, loads nothing until pressed or scrolled to, never
// starts by itself from the markup, and has its poster and file in the build.
for (const [v] of home.matchAll(/<video[^>]*>/g)) {
  if (!/\bmuted\b/.test(v) || !/\bplaysinline\b/.test(v) || !/preload="none"/.test(v) || /\bautoplay\b/.test(v)) fail(`home: a video that is not muted, inline, preload none and still (${v.slice(0, 90)})`)
  const poster = v.match(/poster="\/([^"]+)"/)?.[1], src = v.match(/src="\/([^"#]+)/)?.[1]
  if (!poster || !existsSync(join(DIST, poster)) || !src || !existsSync(join(DIST, src))) fail(`home: a video's poster or file is missing (${src ?? v.slice(0, 60)})`)
}
// The same nav on every page: the name (home), then the six, in order.
for (const f of pages) {
  const h = read(f), name = f.replace(DIST, '/')
  if (/http-equiv="refresh"/.test(h)) continue
  const nav = h.match(/<nav class="nav"[\s\S]*?<\/nav>/)?.[0] ?? ''
  const links = [...nav.matchAll(/<li><a href="([^"]+)"[^>]*>([^<]+)(?:<span class="rule" aria-hidden="true"><\/span>)?<\/a><\/li>/g)].map(m => `${m[2]} ${m[1]}`)
  if (links.join() !== NAV.map(n => n.join(' ')).join()) fail(`${name}: nav is not the six sections in order`)
  if (!/<a class="mark" href="\/">Harsh Soni<\/a>/.test(nav)) fail(`${name}: the name does not link home`)
  if (!/<html[^>]*data-look="s[123](-r3)?"/.test(h)) fail(`${name}: no data-look on <html>`)
  if (/fonts\.(googleapis|gstatic)\.com/.test(h)) fail(`${name}: loads fonts from outside the site`)
}

// 1b. Home says who employs nobody: no employer in the text, the <head> or any attribute. "UPL" is allowed only as
//     the award's own name. The award photo is there with its caption.
const noAward = home.replace(/UPL OpenAg Awards?|UPL Certificate of Excellence|upl-openag-award/g, '')
for (const org of [/Kyndryl/i, /\bUPL\b/, /HPCL|Hindustan Petroleum/i, /HCL Foundation/i]) if (org.test(noAward)) fail(`home: names an employer (${org})`)
const rec = home.match(/<section[^>]*id="recognition"[\s\S]*?<\/section>/)?.[0] ?? ''
if (!/<img[^>]*src="\/images\/upl-openag-award[^"]*"/.test(rec) || !existsSync(join(DIST, rec.match(/src="\/(images\/[^"]+)"/)?.[1] ?? 'x'))) fail('home: the award photo is missing')
if (!text(rec).includes('UPL OpenAg Award 2024-2025. Winner.')) fail('home: the award caption is missing or changed')

// 1c. Home is short. Counted as the page first shows it: one demo panel, one step, nothing visually hidden. A word
//     is a run of characters between spaces that holds a letter or a digit. The record card (a system's own output)
//     is counted and printed separately, and the header and footer every page shares are left out; the ceiling
//     applies to the page's own copy.
const strip = (h, r) => h.replace(r, ' ')
let shownHome = home.match(/<main[\s\S]*<\/main>/)?.[0] ?? ''
shownHome = strip(shownHome, /<a class="skip"[\s\S]*?<\/a>/g)
shownHome = strip(shownHome, /<(span|legend|p|caption)[^>]*class="[^"]*\bvh\b[^"]*"[^>]*>[\s\S]*?<\/\1>/g)
shownHome = strip(shownHome, /<li(?![^>]*class="on")[^>]*data-step[^>]*>[\s\S]*?<\/li>/g)
shownHome = strip(shownHome, /<p class="st-name">[\s\S]*?<\/p>/g)
const panels = shownHome.match(/<section[^>]*data-panel[\s\S]*?<\/section>/g) ?? []
for (const pnl of panels.slice(1)) shownHome = shownHome.replace(pnl, ' ')
const count = h => text(h).split(' ').filter(w => /[\p{L}\p{N}]/u.test(w)).length
const card = shownHome.match(/<figure class="card"[\s\S]*?<\/figure>/)?.[0] ?? ''
// The record card is a system's own output, not copy, so it is counted apart.
const homeWords = count(shownHome.replace(card, ' ')), cardWords = count(card)
// The same count with the header and footer every page shares, printed beside it so the ceiling's scope is plain.
const chrome = count((home.match(/<header[\s\S]*?<\/header>/)?.[0] ?? '') + ' ' + (home.match(/<footer[\s\S]*?<\/footer>/)?.[0] ?? ''))
// 180 until 13 Dec 2026. The trail carries up to six systems, each with its line and fact, its newest note, and a
// credit and a Pause button under its demo; up to three notes about no one system; and the projects being built. That
// is 305 words with today's five systems, and 415 in one full test with eight (six on the trail, each with a recording
// and a note, three solo notes, today's three projects being built). So 440. That is a test, not a maximum: the length
// of a line or a note title, and how many projects are being built, are not capped. If one pushes past, trim it or
// raise this openly.
const CEILING = 440
if (homeWords > CEILING) fail(`home: ${homeWords} words of copy (ceiling ${CEILING})`)

// 2. /research/ findings: each has a number or the "Built in the open" label, its sample and its limit in the same
//    block, and links its note and its system.
for (const [row, id] of page('research').matchAll(/<article class="finding[^"]*" id="([^"]+)"[\s\S]*?<\/article>/g)) {
  const ev = row.match(/<div class="evidence">[\s\S]*?<\/div>/)?.[0] ?? ''
  if (!/class="num[^"]*">[^<]*(<mark>)?[^<\s]/.test(ev)) fail(`/research/: finding ${id} has no number or label in its evidence block`)
  if (!/class="ev-n"[^>]*>[^<]+</.test(ev)) fail(`/research/: finding ${id}: its number has no sample in the same block`)
  if (!/Limit: \S/.test(text(ev))) fail(`/research/: finding ${id}: its limit is not in the same block as its number`)
  if (!/href="\/notes\/[^"]+\/"/.test(row) || !/href="\/work\/[^"]+\/"/.test(row)) fail(`/research/: finding ${id} doesn't link its note and its system`)
}

// 3. Systems. /work/ lists every one as a card, shipped first, with exactly one featured: the newest shipped one with
//    a screenshot. Each card is one link to its page, with its one line and its plain fact (or figure). A
//    measured-only system carries its label, never has a repo link, and is never counted as shipped. Each has a page
//    with a Limits section. Home (the trail, since 13 Dec 2026) shows the newest TRAIL systems, oldest of them first,
//    each a mark that links its page by its name, with the same line, fact and label, and no repo link; every one is
//    on /work/. The trail arrives at the question, linked to /research/, with the way to every note. Projects being
//    built show no number and no link, and a line still marked placeholder never ships.
const TRAIL = 6
const { homeDemos } = await import('../src/data/home-demos.ts')
const workIndex = page('work')
const rowOf = (h, id) => h.match(new RegExp(`<li id="${id}"[^>]*>[\\s\\S]*?</li>`))?.[0]
const trail = home.match(/<ol class="trail">[\s\S]*<\/ol>/)?.[0] ?? ''
const trailIds = [...trail.matchAll(/<li id="([^"]+)" class="stop/g)].map(x => x[1])
const newest = [...quests].sort((a, b) => b.date.localeCompare(a.date)).slice(0, TRAIL)
if ([...trailIds].sort().join() !== newest.map(q => q.id).sort().join()) fail(`home: the trail holds ${trailIds.join()}, expected the newest ${TRAIL}: ${newest.map(q => q.id).join()}`)
const dates = trailIds.map(id => quests.find(q => q.id === id)?.date ?? '')
if (dates.some((d, i) => i && d < dates[i - 1])) fail(`home: the trail is not oldest first (${trailIds.join()})`)
for (const id of trailIds) {
  const q = quests.find(x => x.id === id), row = rowOf(home, id) ?? ''
  if (!new RegExp(`<h3 class="name"><a href="/work/${id}/"`).test(row)) fail(`home: ${id} mark doesn't link its page by its name`)
  if (!text(row).includes(q.line)) fail(`home: ${id} mark lacks its one line`)
  if (!/class="fact"[^>]*>\s*(<b>)?[^<\s]/.test(row)) fail(`home: ${id} mark has neither a fact nor a figure`)
  if (q.hold && /class="fact"[^>]*>\s*<b/.test(row)) fail(`home: ${id} is on hold but its mark shows a figure`)
  if (q.status === 'measuring' && !/<p class="kind">[^<\s]/.test(row)) fail(`home: ${id} is measured only but its mark carries no label`)
  if (/github\.com/.test(row)) fail(`home: ${id} mark links a repo`)
  const video = row.match(/<video[^>]*>/)?.[0], read = homeDemos[id], stem = read?.cut ?? id
  if (video && q.hold && !read) fail(`home: ${id} is on hold and plays a recording not read for figures on hold (src/data/home-demos.ts)`)
  if (video && (!video.includes(`src="/demos/${stem}.mp4"`) || !video.includes(`poster="/demos/${stem}.jpg"`))) fail(`home: ${id} plays a file other than /demos/${stem}.mp4 and its poster`)
  if (video && read) for (const [ext, sum] of Object.entries(read.sha256)) {
    const f = join(DIST, `demos/${stem}.${ext}`)
    if (!existsSync(f) || createHash('sha256').update(readFileSync(f)).digest('hex') !== sum) fail(`home: /demos/${stem}.${ext} is not the file that was read for figures on hold (read it again, then update its sha256 in src/data/home-demos.ts)`)
  }
}
const tip = trail.match(/<li class="stop tip" id="research">[\s\S]*$/)?.[0] ?? ''
if (!/<h2 class="question"><a href="\/research\/">[^<\s]/.test(tip)) fail('home: the trail does not arrive at the question, linked to /research/')
if (!/href="\/notes\/"/.test(tip)) fail('home: the trail\'s tip has no link to every note')
const built = tip.match(/<ul class="building"[\s\S]*?<\/ul>/)?.[0] ?? ''
if (/<a\s/.test(built) || /\d/.test(text(built))) fail('home: a project being built shows a link or a number')
const uncleared = (await import('../src/data/building.ts')).building.filter(b => !b.cleared).map(b => b.name)
if (uncleared.length) fail(`home: lines being built not yet cleared for the public site (src/data/building.ts): ${uncleared.join(', ')}`)
for (const [, t] of trail.matchAll(/<p class="note"><span class="k">[^<]*<\/span> <a href="\/notes\/[^"]+\/">([^<]+)<\/a>/g)) if (/^\W*\d/.test(t)) fail(`home: a note title on the trail leads with a number (${t})`)
const feat = [...quests].sort((a, b) => b.date.localeCompare(a.date)).find(q => q.status === 'shipped' && q.media)?.id
const byOrder = [...quests].sort((a, b) => (b.id === feat) - (a.id === feat) || a.order - b.order).map(q => q.id)
if ((workIndex.match(/<li id="[^"]+" class="feat"/g) ?? []).length !== (feat ? 1 : 0)) fail('/work/: not exactly one featured card')
const order = [...workIndex.matchAll(/<li id="([^"]+)"/g)].map(x => quests.find(q => q.id === x[1])?.status)
if (order.lastIndexOf('shipped') > order.indexOf('measuring') && order.includes('measuring')) fail('/work/: an in-progress system is listed before a shipped one')
for (const q of quests) {
  for (const [where, h] of [['/work/', workIndex]]) {
    const row = rowOf(h, q.id)
    if (!row) { fail(`${where}: no row for ${q.id}`); continue }
    if (!new RegExp(`<a class="proj" href="/work/${q.id}/"`).test(row)) fail(`${where}: ${q.id} row doesn't link its page`)
    if (!text(row).includes(q.line)) fail(`${where}: ${q.id} row lacks its one line`)
    if (!/class="fact"[^>]*>\s*(<b>)?[^<\s]/.test(row)) fail(`${where}: ${q.id} row has neither a fact nor a figure`)
    if (q.hold && /class="fact"[^>]*>\s*<b/.test(row)) fail(`${where}: ${q.id} is on hold but its row shows a figure`)
    if (q.status === 'measuring' && !/<p class="kind">[^<\s]/.test(row)) fail(`${where}: ${q.id} is measured only but carries no label`)
    if (/github\.com/.test(row)) fail(`${where}: ${q.id} row links a repo`)
  }
  if (!page(`work/${q.id}`)) fail(`no page for ${q.id}`)
  else if (!/<h2[^>]*>Limits<\/h2>/.test(page(`work/${q.id}`))) fail(`work/${q.id}: no Limits section`)
  if (q.status === 'measuring') {
    if (files.some(f => /\.(html|json|txt|xml)$/.test(f) && read(f).includes(`github.com/Harshsoni-anlt/${q.id}`))) fail(`${q.id} links to a repo it doesn't have`)
    if (new RegExp(`"title": "${esc(q.title)}",\\s*"status": "shipped"`).test(read(join(DIST, 'profile.json')))) fail(`profile.json: ${q.id} counted as shipped`)
  }
}
const llms = read(join(DIST, 'llms.txt')), profileJson = read(join(DIST, 'profile.json'))
for (const [where, t] of [['profile.json', profileJson], ['llms.txt', llms], ['/resume/', text(page('resume'))]]) {
  for (const [, n] of t.matchAll(/shipped (\w+) AI systems/g)) if (n !== word(shipped)) fail(`${where}: "shipped ${n} AI systems", content has ${shipped}`)
  for (const [, n] of t.matchAll(/and measured (\w+) more/g)) if (n !== word(measuring)) fail(`${where}: "measured ${n} more", content has ${measuring}`)
  for (const [, a, b] of t.matchAll(/\((\w+) shipped, (\w+) measured but not built\)/g)) if (a !== word(shipped) || b !== word(measuring)) fail(`${where}: "(${a} shipped, ${b} measured…)" doesn't match the content`)
}
// No copy types a count of systems on the home page.
if (/\b(two|three|four|five|six|seven|eight|nine|\d+) (shipped|systems|projects)\b/i.test(homeText)) fail('home: a count of systems is typed into the copy')

// 3b. Try it: each featured system whose demo may be shown (not on hold, or the demo is verified) has its panel on its
//     own page (on home, since 13 Dec 2026, the trail plays each system's recorded demo instead). Every step is in
//     the HTML with its answer; it starts on a step where the model is not failing; the control is a native input
//     with a label or legend; a polite live region reads the step out.
let funnel = ''
const benchQuests = quests.filter(q => q.featured && q.demo && (!q.hold || q.verified)).map(q => `demo-${q.id}`)
const hostOf = id => page(`work/${id.slice(5)}`)
const panelIds = benchQuests.filter(id => new RegExp(`<section[^>]*id="${id}"[^>]*data-panel`).test(hostOf(id)))
for (const q of quests) if (!benchQuests.includes(`demo-${q.id}`) && /<section[^>]*data-panel/.test(page(`work/${q.id}`))) fail(`/work/${q.id}/: a demo panel for a system whose demo may not be shown`)
if (panelIds.join() !== benchQuests.join()) fail(`demo panels on their own pages (${panelIds.join()}) don't match the systems whose demo may be shown (${benchQuests.join()})`)
if (/<section[^>]*data-panel/.test(home)) fail('home: a demo panel is back on home, beside the trail')
if (/<h1[^>]*>[\s\S]*?<(em|i)\b/.test(home.match(/<h1[\s\S]*?<\/h1>/)?.[0] ?? '')) fail('home: the headline carries an italic phrase')
for (const id of panelIds) {
  const slug = id.slice(5)
  const panel = hostOf(id).match(new RegExp(`<section[^>]*id="${id}"[\\s\\S]*?</section>`))?.[0] ?? ''
  if (!/<h3[^>]*class="prompt"[^>]*>[^<\s]/.test(panel)) fail(`demo ${id}: no prompt`)
  const steps = [...panel.matchAll(/<(li|label)[^>]*data-step[^>]*>[\s\S]*?<\/\1>/g)].map(x => x[0])
  if (steps.length < 2) fail(`demo ${id}: ${steps.length} steps in its HTML`)
  steps.forEach((st, j) => {
    if (!text(st.match(/class="ans"[^>]*>[\s\S]*?<\/(span|p|b)>/)?.[0] ?? '').trim()) fail(`demo ${id}: step ${j} has no answer`)
    if (!/data-label="[^"]+"/.test(st) || !/data-say="[^"]+"/.test(st)) fail(`demo ${id}: step ${j} has no name or nothing to read out`)
  })
  const start = steps.filter(st => /^<(li|label)[^>]*class="on"/.test(st))
  if (start.length !== 1) fail(`demo ${id}: ${start.length} start steps`)
  else if (/data-fail/.test(start[0])) fail(`demo ${id}: starts on a step where the model fails`)
  if (!/<p class="vh" aria-live="polite" data-out>/.test(panel)) fail(`demo ${id}: no polite live region`)
  const r = panel.match(/<input id="([^"]+)" type="range"/)
  if (r && !new RegExp(`<label for="${r[1]}">[^<]+</label>`).test(panel)) fail(`demo ${id}: range has no label`)
  if (!r && !/<fieldset class="(ctl choice|funnel)"[^>]*>\s*<legend[^>]*>[^<\s][^<]*/.test(panel)) fail(`demo ${id}: neither a labelled range nor a choice with a legend`)
  if (!r && (panel.match(/<input (class="vh" )?type="radio" name="c-/g) ?? []).length !== steps.length) fail(`demo ${id}: not one radio per step`)
  // A funnel's strip is drawn from its steps' counts: one mark per unit of the first, the second's count marked
  // sampled, and the third's count, all among the sampled, marked sent.
  const strip = panel.match(/<div class="marks"[^>]*>([\s\S]*?)<\/div>/)?.[1]
  if (strip) {
    const n = steps.map(st => +(st.match(/class="ans"[^>]*>([^<]*)<\/b>/)?.[1] ?? NaN))
    const got = [(strip.match(/<i/g) ?? []).length, (strip.match(/<i class="s( m)?"/g) ?? []).length, (strip.match(/<i class="s m"/g) ?? []).length, (strip.match(/<i class="m"/g) ?? []).length]
    if (got.slice(0, 3).join() !== n.join() || got[3]) fail(`demo ${id}: the strip has ${got[0]} marks, ${got[1]} sampled, ${got[2]} sent (${got[3]} sent but not sampled); the steps say ${n.join(', ')}`)
    else funnel = n.join(' → ')
  }
  // A failed step is a word in the status tone, never a painted block.
  if (/data-loud|data-tone/.test(panel)) fail(`demo ${id}: the old loud read-out markup is back`)
}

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

// 5. /about/ is the short version: 5+ years (his call, 10 Dec 2026), the award photo, no call to contact; the career detail is on the
//    résumé. /now/ is dated. /research/ keeps its sections.
const about = text(page('about'))
if (!about.includes('5+ years')) fail('/about/: "5+ years" missing')
if (!/<img[^>]*src="\/images\/upl-openag-award/.test(page('about'))) fail('/about/: award photo missing')
for (const org of ['UPL', 'HPCL', 'HCL Foundation', 'TISS']) if (!text(page('resume')).includes(org)) fail(`/resume/: ${org} missing`)
if (!/<time datetime="\d{4}-\d\d-\d\d"/.test(page('now'))) fail('/now/: no dated entry')
const rt = text(page('research'))
if (!rt) fail('no /research/ page')
for (const h of ['Why this question', 'What has been measured', 'What is open', 'What would show it wrong', 'Reading, not run'])
  if (!rt.includes(h)) fail(`/research/: section "${h}" missing`)
if (!/OCR[\s\S]*?Applied at work/.test(rt)) fail('/research/: OCR is no longer "Applied at work"')

// 5b. Figures on hold (a number is shown only when a visitor can re-run it from the repo). None may appear on a page
//     this check owns. They are also listed, without failing, for the pages built from files it does not own: the
//     project pages and the notes, whose text is kept as written until the hold is settled.
const HELD = new RegExp((await import('../src/lib/site.ts')).HELD.source, 'g') // one list, kept in src/lib/site.ts
const handedOn = []
if (quests.some(q => q.hold)) for (const f of files.filter(f => /\.(html|json|txt|xml)$/.test(f))) {
  const name = f.replace(DIST, '/'), raw = read(f)
  const hits = [...new Set((f.endsWith('.html') ? text(raw.replace(/<[^>]+>/g, m => m.replace(/\s(style|d|points|viewBox|srcset|sizes)="[^"]*"/g, ''))) + ' ' + [...raw.matchAll(/\s(?:alt|content|data-say|aria-valuetext|aria-label|title)="([^"]*)"/g)].map(m => m[1]).join(' ') : raw).match(HELD) ?? [])]
  if (!hits.length) continue
  // A decibel figure fails on every page but the notes, whoever built the page.
  if (!name.startsWith('/notes/') && hits.some(h => /dB/.test(h))) fail(`${name}: a dB figure is shown (${hits.filter(h => /dB/.test(h)).join(', ')})`)
  if (/^\/(work\/[^/]+\/|notes\/|daily\/)/.test(name)) handedOn.push(`${name}: ${hits.join(', ')}`)
  else fail(`${name}: a figure on hold is shown (${hits.join(', ')})`)
}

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
  [/(over|more than) (four|4|six|6) years|\b[46]\+ years/i, 'years of experience other than "5+ years"'],
  [/\d\d_(website|research|plan|ops|repos|linkedin)\b|\bmemory\//, 'a workspace folder name'],
  [/open to (work|roles|opportunit)|looking for (a |my )?(new |next )?(role|job|position)|available for hire|hire me/i, 'a line that reads as job hunting'],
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
// 8. Content never waits on an animation, and the home page's JS stays small.
const cssFiles = files.filter(f => f.endsWith('.css'))
// Keyframes may start from invisible (that is the animation); resting styles may not.
const resting = css => css.replace(/@keyframes[^{]+\{(?:[^{}]*\{[^}]*\})*[^}]*\}/g, '')
for (const f of cssFiles) if (/(?<![-\w])opacity:\s*0[;}]|visibility:\s*hidden/.test(resting(read(f)))) fail(`${f.replace(DIST, '')}: hides content in CSS`)
// 8b. The visitor counter (since 19 Dec 2026), the only thing on the site that talks to another server. With a code
//     name set in src/lib/site.ts every page carries exactly two script elements for it, each matched character for
//     character: GoatCounter's count.js (about 9 KB, async, so it never holds up the page) and the snippet that asks
//     for the total (COUNTER_JS in src/lib/site.ts, under 512 B). The count line starts hidden and carries the
//     counter's start date, which must be a real day that is not in the future. Any other <script src> that points
//     outside the site fails, and so does anything else marked data-counter. With the placeholder there, no script,
//     no request and no line ships.
const { COUNTER, COUNTER_JS, counterOn } = await import('../src/lib/site.ts')
const GC = `<script data-goatcounter="https://${COUNTER.code}.goatcounter.com/count" async src="https://gc.zgo.at/count.js"></script>`
const FILL = `<script data-counter>${COUNTER_JS}</script>`
// A page with the counter's two exact elements taken out (only when it is on); what is left is the site's own.
const own = h => (counterOn ? h.replace(GC, '').replace(FILL, '') : h)
if (counterOn && Buffer.byteLength(COUNTER_JS) > 512) fail(`the counter's snippet is ${Buffer.byteLength(COUNTER_JS)} B (limit 512)`)
if (counterOn && (!/^\d{4}-\d\d-\d\d$/.test(COUNTER.since) || Number.isNaN(Date.parse(COUNTER.since)) || COUNTER.since > new Date(Date.now() + 5.5 * 36e5).toISOString().slice(0, 10))) fail(`the counter's start date (${COUNTER.since}) is not a day, or is after today in India`)
for (const f of pages) {
  const h = read(f), name = f.replace(DIST, '/'), rest = own(h)
  for (const [, src] of rest.matchAll(/<script\b[^>]*\ssrc\s*=\s*["']?\s*((?:https?:)?\/\/[^"'\s>]*)/gi)) fail(`${name}: a script from outside the site (${src})`)
  // Looked for in tags and in script bodies only, so a headline or a note may name the service.
  const code = (rest.match(/<script\b[\s\S]*?<\/script>|<[^>]+>/gi) ?? []).filter(t => !(counterOn && t.startsWith('<p class="visits" hidden '))).join('')
  if (/data-counter|goatcounter|gc\.zgo\.at|data-visits|class="visits"/i.test(code)) fail(`${name}: ${counterOn ? 'more of the visitor counter than its two scripts and its one line' : 'part of the visitor counter ships although no code name is set'}`)
  if (!counterOn || /http-equiv="refresh"/.test(h)) continue
  if (h.split(GC).length !== 2 || h.split(FILL).length !== 2) fail(`${name}: the counter's two scripts are not each on the page exactly once, as written in src/lib/site.ts`)
  if (!h.includes(`<p class="visits" hidden data-visits="https://${COUNTER.code}.goatcounter.com/counter/TOTAL.json?start=${COUNTER.since}"><span></span> since <time datetime="${COUNTER.since}">`)) fail(`${name}: the count line is missing, not hidden to start, or its date is not the counter's start`)
}
// The home page's own JS stays small. The counter's two exact scripts are left out (they are held to 8b); every
// other script counts, inline or from a file.
const homeOwn = own(home)
const js = [...homeOwn.matchAll(/<script(?![^>]*(?:speculationrules|ld\+json))[^>]*>([\s\S]*?)<\/script>/g)].reduce((n, m) => n + Buffer.byteLength(m[1]), 0)
  + [...homeOwn.matchAll(/<script[^>]*src="([^"]+)"/g)].filter(m => !/^(https?:)?\/\//.test(m[1])).reduce((n, m) => n + statSync(join(DIST, m[1])).size, 0)
// 3.5 KB since 18 Dec 2026: the theme switch, on every page, is about 1.1 KB of it.
if (js > 3584) fail(`home: ${js} bytes of JS (budget 3.5 KB)`)

// 9. Search and sharing. Every page has one title and one description, each its own; an indexed page has a canonical
//    link to itself, every image states its size, the share image exists at the size the page states, and structured
//    data parses. The sitemap lists exactly the indexed pages; robots.txt points to it.
const jpegSize = b => { for (let i = 2; i + 9 < b.length; i += 2 + b.readUInt16BE(i + 2)) { const m = b[i + 1]; if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)] } }
const seen = { title: new Map(), description: new Map() }, indexed = []
for (const f of pages) {
  const h = read(f), name = f.replace(DIST, '/').replace(/index\.html$/, '')
  if (/http-equiv="refresh"/.test(h)) continue
  const one = (k, r) => { const all = [...h.matchAll(r)].map(m => m[1]); if (all.length !== 1 || all[0].trim().length < 10) fail(`${name}: needs exactly one ${k}`); else if (seen[k].has(all[0])) fail(`${name}: same ${k} as ${seen[k].get(all[0])}`); else seen[k].set(all[0], name) }
  one('title', /<title>([^<]*)<\/title>/g)
  one('description', /<meta name="description" content="([^"]*)"/g)
  if (!/<meta name="robots" content="noindex"/.test(h)) {
    indexed.push(name)
    const can = h.match(/<link rel="canonical" href="([^"]+)"/)?.[1]
    if (!can || new URL(can).pathname !== name) fail(`${name}: canonical is ${can ?? 'missing'}`)
  }
  for (const img of h.match(/<img[^>]*>/g) ?? []) if (!/\swidth="\d+"/.test(img) || !/\sheight="\d+"/.test(img)) fail(`${name}: img without width and height (${img.slice(0, 80)})`)
  const meta = k => h.match(new RegExp(`<meta (?:property|name)="${k}" content="([^"]*)"`))?.[1]
  const og = meta('og:image'), file = og && join(DIST, new URL(og).pathname)
  if (!og || !existsSync(file)) fail(`${name}: share image missing (${og})`)
  else if (String(jpegSize(readFileSync(file))) !== `${meta('og:image:width')},${meta('og:image:height')}`) fail(`${name}: share image is not ${meta('og:image:width')}×${meta('og:image:height')}`)
  if (!meta('og:image:alt') || meta('twitter:card') !== 'summary_large_image' || meta('twitter:image') !== og) fail(`${name}: share card incomplete`)
  for (const [, j] of h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) { try { JSON.parse(j) } catch { fail(`${name}: structured data does not parse`) } }
}
const homeLd = home.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1]
let graph = []
try { graph = JSON.parse(homeLd ?? '{}')['@graph'] ?? [] } catch {} // a parse failure is already reported above
const me = graph.find(x => x['@type'] === 'Person')
if (!graph.some(x => x['@type'] === 'WebSite') || !me || me.name !== 'Harsh Soni' || !['https://github.com/Harshsoni-anlt', 'https://www.linkedin.com/in/harsh--soni/'].every(u => me.sameAs?.includes(u))) fail('home: structured data lacks the WebSite, or the Person with his GitHub and LinkedIn')
const mapped = existsSync(join(DIST, 'sitemap.xml')) ? [...read(join(DIST, 'sitemap.xml')).matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => new URL(m[1]).pathname) : []
for (const p of indexed) if (!mapped.includes(p)) fail(`sitemap.xml: ${p} is missing`)
for (const p of mapped) if (!indexed.includes(p)) fail(`sitemap.xml: ${p} is not an indexed page`)
if (!/^Sitemap: https:\/\/\S+\/sitemap\.xml$/m.test(existsSync(join(DIST, 'robots.txt')) ? read(join(DIST, 'robots.txt')) : '')) fail('robots.txt: missing, or no Sitemap line')

if (handedOn.length) console.log(`figures on hold still shown on pages built from other files (${handedOn.length}):\n  ` + handedOn.join('\n  '))
console.log(`home: ${homeWords} words of copy in <main> (ceiling ${CEILING}; ${homeWords + chrome} with the shared header and footer), not counting ${cardWords} in the record card, a system's own output`)
fails.forEach(m => console.log('FAIL', m))
console.log(fails.length
  ? `html check failed (${fails.length})`
  : `html check: ${pages.length} pages, six nav links on each, ${quests.length} systems (${shipped} shipped) on home's trail and as cards on /work/${funnel ? `, a strip of ${funnel} marks` : ''}, ${panelIds.length} demo${panelIds.length === 1 ? '' : 's'} with every step in the HTML, ${notes.length} notes each with both dates and a type, ${days.length} daily page${days.length === 1 ? '' : 's'} by date, no employer and no figure on hold on home, every link resolves, nothing forbidden, ${indexed.length} indexed pages each with its own title, description, canonical and share image, all in the sitemap, home ${Buffer.byteLength(home)} B HTML, home JS ${js} B, visitor counter ${counterOn ? `on (${COUNTER.code}, since ${COUNTER.since}; its own snippet ${Buffer.byteLength(COUNTER_JS)} B plus GoatCounter's count.js)` : 'off (no code name set: no script, no request, no line)'}`)
process.exit(fails.length ? 1 : 0)
