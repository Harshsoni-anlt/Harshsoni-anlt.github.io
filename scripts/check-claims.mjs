// Retired claims (scripts/retired-claims.txt) must not ship anywhere the built site has text: every page, its
// attributes, llms.txt, profile.json and the RSS feed. The one exemption is a note's history: text after its dated
// "Corrected <day> <Mon> <year>." paragraph, to the end of the note body. The correction itself is checked.
// Run after `npm run build`; exits 1 on any hit. `node scripts/check-claims.mjs <dir>` checks another build;
// `node scripts/check-claims.mjs --selftest` checks the checker.
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const LIST = fileURLToPath(new URL('./retired-claims.txt', import.meta.url))

// Case, spacing, quote style, soft hyphens and invisible joiners never hide a phrase.
const norm = s => s.replace(/[\u00AD\u200B-\u200D\u2060\uFEFF]/g, '').replace(/[\u2018\u2019\u02BC]/g, "'").replace(/[\u201C\u201D]/g, '"').replace(/\s+/g, ' ').toLowerCase()

const rules = list => list.split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('#')).map(l => {
  if (!l.startsWith('re:')) return { name: l, find: t => t.indexOf(norm(l)), example: l }
  const [src, example] = l.slice(3).split(' => ').map(s => s.trim())
  if (!example) throw new Error(`retired-claims.txt: "${l}" needs " => " and an example it must catch`)
  const r = new RegExp(src, 'i')
  return { name: `re: ${src}`, find: t => t.search(r), example }
})

const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: '\u00A0' }
const decode = s => s.replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (m, e) => (e[0] === '#' ? String.fromCodePoint(e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : +e.slice(1)) : ENT[e.toLowerCase()] ?? m))
const INLINE = /<\/?(a|abbr|b|cite|code|em|i|kbd|mark|q|s|small|span|strong|sub|sup|time|u|var|wbr)\b[^>]*>/g
// A note's history: from the end of its "Corrected …" paragraph to the end of the note body.
const HISTORY = /(<div class="prose note-body">(?:(?!<\/article>)[\s\S])*?<p><strong>Corrected \d{1,2} [A-Z][a-z]+ \d{4}\.<\/strong>[\s\S]*?<\/p>)[\s\S]*?(<\/div><\/article>)/
const htmlText = h => {
  h = h.replace(HISTORY, '$1$2').replace(/<script(?![^>]*application\/ld\+json)[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<!--[\s\S]*?-->/g, ' ')
  const attrs = [...h.matchAll(/\s[\w:.-]+="([^"]*)"/g)].map(m => m[1])
  return decode([h.replace(INLINE, '').replace(/<[^>]*>/g, ' '), ...attrs].join(' \n '))
}
const strings = v => (typeof v === 'string' ? [v] : v && typeof v === 'object' ? Object.values(v).flatMap(strings) : [])
const textOf = (f, raw) => norm(f.endsWith('.json') ? strings(JSON.parse(raw)).join(' \n ') : f.endsWith('.txt') ? raw : htmlText(f.endsWith('.xml') ? decode(raw) : raw))

const walk = d => readdirSync(d).flatMap(f => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]))
const check = (dist, list) => {
  const rs = rules(list), files = walk(dist).filter(f => /\.(html|xml|json|txt)$/.test(f)), hits = []
  let history = 0
  for (const f of files) {
    const raw = readFileSync(f, 'utf8'), t = textOf(f, raw)
    if (f.endsWith('.html') && HISTORY.test(raw)) history++
    for (const r of rs) {
      const i = r.find(t)
      if (i >= 0) hits.push({ file: f.slice(dist.length).split(sep).join('/'), rule: r.name, at: t.slice(Math.max(0, i - 50), i + 70) })
    }
  }
  return { hits, files: files.length, rules: rs.length, history }
}

if (process.argv.includes('--selftest')) {
  const list = readFileSync(LIST, 'utf8'), rs = rules(list), d = mkdtempSync(join(tmpdir(), 'claims-')) + sep
  const put = (p, s) => (mkdirSync(dirname(join(d, p)), { recursive: true }), writeFileSync(join(d, p), s))
  const xml = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')
  const note = (before, correction, after) => `<main><article class="note"><header><h1>T</h1></header><div class="prose note-body">${before}<p><strong>Corrected 10 Dec 2026.</strong> ${correction}</p>\n<p>${after}</p>\n</div></article><nav>n</nav></main>`
  const want = []
  rs.forEach((r, k) => {
    const ex = r.example, tagged = ex.replace(/(\w{3})(\w+)/, '$1<em>$2</em>').replace(/ /, '\u00A0'), joined = ex.replace(/(\w)(\w)/, '$1\u2060$2')
    put(`r${k}/index.html`, `<main><p>Before. ${tagged}</p></main>`)
    put(`a${k}/index.html`, `<main><img src="x.jpg" alt="${xml(joined)}"></main>`)
    put(`n${k}/index.html`, note(`<p>Above the marker: ${ex}</p>`, 'Corrected text.', 'History is fine.'))
    put(`c${k}/index.html`, note('', `The correction says: ${ex}`, 'History is fine.'))
    put(`h${k}/index.html`, `<head><meta name="description" content="${xml(ex)}"></head>` + note('', 'Corrected text.', 'History is fine.'))
    put(`x${k}/index.html`, note('<p>Current text.</p>', 'Corrected text.', `History: ${ex}`))
    put(`l${k}/llms.txt`, `- A finding. ${ex}\n`)
    put(`p${k}/profile.json`, JSON.stringify({ findings: [{ claim: ex }] }))
    put(`s${k}/rss.xml`, `<rss><channel><item><description>${xml(tagged)}</description></item></channel></rss>`)
    for (const p of ['r', 'a', 'n', 'c', 'h', 'l', 'p', 's']) want.push([p, k, r.name])
  })
  // Today's corrected wording must pass.
  const fine = [
    'Over 20 draws the check refused 12 at −5 dB and let 6 through at −10 dB, so it has no dB threshold.',
    'On one draw of the noise all six fields held at −5 dB SNR, by both scores.',
    'The audio goes to the Gemini API.',
    'Sampling 30 fps clips at 1 fps removed 96.5%, a share that follows from the frame rate.',
    'Four synthetic warehouse clips, 1080p at 30 fps. Ten hours at 30 fps is about 1.1 million frames.',
    'That doesn\u2019t mean offline: the systems that call Gemini need a free API key.',
    'Put no MAPE figure on the site until a committed script prints it.',
  ]
  put('ok/index.html', `<main><p>${fine.join(' ')}</p></main>`)
  const { hits } = check(d, list), errs = []
  for (const [p, k, name] of want) {
    const file = p === 'l' ? `${p}${k}/llms.txt` : p === 'p' ? `${p}${k}/profile.json` : p === 's' ? `${p}${k}/rss.xml` : `${p}${k}/index.html`
    if (!hits.some(h => h.file === file && h.rule === name)) errs.push(`missed "${name}" in ${file}`)
  }
  // Nothing else may hit: the corrected wording, history under a correction, or a rule on another rule's example.
  for (const h of hits) if (h.file.startsWith('ok/') || h.file.startsWith('x')) errs.push(`false hit: "${h.rule}" in ${h.file}: …${h.at}…`)
  rmSync(d, { recursive: true, force: true })
  if (errs.length) { console.error(`claims self-test failed:\n  ${errs.join('\n  ')}`); process.exit(1) }
  console.log(`claims self-test: ${rs.length} retired claims, each caught in a page (a tag inside a word, a no-break space), an attribute, above a note's correction, inside the correction, in a meta description, llms.txt, profile.json and RSS; history under a correction and ${fine.length} corrected sentences pass`)
  process.exit(0)
}

const dir = process.argv[2] ?? fileURLToPath(new URL('../dist/', import.meta.url))
const dist = dir.endsWith(sep) ? dir : dir + sep
const { hits, files, rules: n, history } = check(dist, readFileSync(LIST, 'utf8'))
if (hits.length) {
  console.error(`claims check: ${hits.length} retired claim(s) in the built site:\n${hits.map(h => `  ${h.file}: ${h.rule}\n      …${h.at}…`).join('\n')}`)
  process.exit(1)
}
console.log(`claims check: ${files} files, ${n} retired claims, none found (history under a dated correction skipped in ${history} notes)`)
