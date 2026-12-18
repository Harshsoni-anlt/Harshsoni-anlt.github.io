// Retired claims (scripts/retired-claims.txt) must not ship anywhere the built site has text: every page, its
// attributes, llms.txt, profile.json and the RSS feed. The one exemption is a note's history: on a note page whose body
// opens with a dated "Corrected <day> <Mon> <year>." paragraph, the text after that paragraph, to the end of the body.
// The correction itself is checked. A named entity it cannot decode is reported, so unread text never passes.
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

// Named entities Astro passes through unchanged. Any other named entity is reported: unread text never passes.
const ENT = { amp: 38, lt: 60, gt: 62, quot: 34, apos: 39, nbsp: 0xa0, shy: 0xad, ensp: 0x2002, emsp: 0x2003, thinsp: 0x2009, hairsp: 0x200a, zerowidthspace: 0x200b, zwnj: 0x200c, zwj: 0x200d, nobreak: 0x2060, ndash: 0x2013, mdash: 0x2014, minus: 0x2212, lsquo: 0x2018, rsquo: 0x2019, ldquo: 0x201c, rdquo: 0x201d, hellip: 0x2026 }
const decode = s => s.replace(/&(#x[\da-f]+|#\d+|[a-z][a-z\d]*);/gi, (m, e) => (e[0] === '#' ? String.fromCodePoint(e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : +e.slice(1)) : ENT[e.toLowerCase()] ? String.fromCodePoint(ENT[e.toLowerCase()]) : ` [unknown entity ${m}] `))
const INLINE = /<\/?(a|abbr|b|bdi|bdo|cite|code|data|del|dfn|em|i|ins|kbd|mark|q|s|samp|small|span|strong|sub|sup|time|u|var|wbr)\b[^>]*>/g
// A note's history: only on a note page (notes/<slug>/), only when the body opens with "Corrected <day> <Mon> <year>.",
// from the end of that paragraph to the end of the note body.
const HISTORY = /(<div class="prose note-body">\s*<p><strong>Corrected (?:[1-9]|[12]\d|3[01]) (?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) 20\d\d\.<\/strong>[\s\S]*?<\/p>)[\s\S]*?(<\/div><\/article>)/
const isNote = rel => /^notes\/[^/]+\/index\.html$/.test(rel)
const htmlText = (h, note = false) => {
  if (note) h = h.replace(HISTORY, '$1$2')
  // One pass, so a "<!--" inside a script cannot swallow the page after it. A comment vanishes; a script or style is a space.
  h = h.replace(/<!--[\s\S]*?-->|<script(?![^>]*application\/ld\+json)[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, m => (m[1] === '!' ? '' : ' '))
  const attrs = [...h.matchAll(/\s[\w:.-]+="([^"]*)"/g)].map(m => m[1])
  return decode([h.replace(INLINE, '').replace(/<[^>]*>/g, ' '), ...attrs].join(' \n '))
}
// JSON: each field as "key: value" (nested keys carried down: "a: b: value"), fields kept apart, so a neighbour never
// completes a claim. Array indices are dropped.
const strings = v => (typeof v === 'string' || typeof v === 'number' ? [String(v)] : Array.isArray(v) ? v.flatMap(strings) : v && typeof v === 'object' ? Object.entries(v).flatMap(([k, x]) => (x && typeof x === 'object' ? strings(x).map(c => `${k}: ${c}`) : [`${k}: ${x}`])) : [])
const textOf = (rel, raw) => norm(rel.endsWith('.json') ? strings(JSON.parse(raw)).join(' .\n ') : rel.endsWith('.txt') ? raw : htmlText(rel.endsWith('.xml') ? decode(raw) : raw, isNote(rel)))

const walk = d => readdirSync(d).flatMap(f => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]))
const check = (dist, list) => {
  const rs = rules(list), files = walk(dist).filter(f => /\.(html|xml|json|txt)$/.test(f)), hits = []
  let history = 0
  for (const f of files) {
    const rel = f.slice(dist.length).split(sep).join('/'), raw = readFileSync(f, 'utf8'), t = textOf(rel, raw)
    if (isNote(rel) && HISTORY.test(raw)) history++
    const u = t.indexOf('[unknown entity')
    if (u >= 0) hits.push({ file: rel, rule: 'a named entity this check cannot read (add it to ENT)', at: t.slice(u, u + 40) })
    for (const r of rs) {
      const i = r.find(t)
      if (i >= 0) hits.push({ file: rel, rule: r.name, at: t.slice(Math.max(0, i - 50), i + 70) })
    }
  }
  return { hits, files: files.length, rules: rs.length, history }
}

if (process.argv.includes('--selftest')) {
  const list = readFileSync(LIST, 'utf8'), rs = rules(list), d = mkdtempSync(join(tmpdir(), 'claims-')) + sep
  const put = (p, s) => (mkdirSync(dirname(join(d, p)), { recursive: true }), writeFileSync(join(d, p), s))
  const xml = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')
  const note = (before, marker, correction, after) => `<main><article class="note"><header><h1>T</h1></header><div class="prose note-body">${before}<p><strong>Corrected ${marker}.</strong> ${correction}</p>\n<p>${after}</p>\n</div></article><nav>n</nav></main>`
  // Each claim must be caught in each of these places; the files in `pass` must not hit at all.
  const must = [], pass = []
  rs.forEach((r, k) => {
    const ex = r.example
    const tagged = ex.replace(/(\w{3})(\w)(\w*)/, '$1<!-- -->$2<em>$3</em>').replace(/ /, '\u00A0')
    const joined = ex.replace(/(\w)(\w)/, '$1\u2060$2')
    const entities = ex.replace(/−/g, '&minus;').replace(/ /, '&thinsp;').replace(/(\w{3})(\w)/, '$1&shy;$2')
    const history = note('', '10 Dec 2026', 'Corrected text.', `History: ${ex}`)
    const cases = {
      [`r${k}/index.html`]: `<main><p>Before. ${tagged}</p></main>`,
      [`q${k}/index.html`]: `<main><script>const c = '<!--'</script><p>${xml(ex)}</p><!-- x --></main>`,
      [`e${k}/index.html`]: `<main><p>${entities}</p></main>`,
      [`a${k}/index.html`]: `<main><img src="x.jpg" alt="${xml(joined)}"></main>`,
      [`notes/n${k}/index.html`]: note(`<p>Above the marker: ${ex}</p>`, '10 Dec 2026', 'Corrected text.', 'History is fine.'),
      [`notes/c${k}/index.html`]: note('', '10 Dec 2026', `The correction says: ${ex}`, 'History is fine.'),
      [`notes/h${k}/index.html`]: `<head><meta name="description" content="${xml(ex)}"></head>` + note('', '10 Dec 2026', 'Corrected text.', 'History is fine.'),
      [`notes/z${k}/index.html`]: note('', '31 Foo 2026', 'Corrected text.', `History under a marker with no real date: ${ex}`),
      [`y${k}/index.html`]: history,
      [`l${k}/llms.txt`]: `- A finding. ${ex}\n`,
      [`p${k}/profile.json`]: JSON.stringify({ findings: [{ claim: ex }] }),
      [`s${k}/rss.xml`]: `<rss><channel><item><description>${xml(tagged)}</description></item></channel></rss>`,
    }
    for (const [f, html] of Object.entries(cases)) (put(f, html), must.push([f, r.name]))
    put(`notes/x${k}/index.html`, history), pass.push(`notes/x${k}/index.html`)
  })
  put('u/index.html', '<main><p>guar&foo;anteed</p></main>')
  must.push(['u/index.html', 'a named entity this check cannot read (add it to ENT)'])
  // Today's corrected wording must pass.
  const fine = [
    'Over 20 draws the check refused 12 at −5 dB and let 6 through at −10 dB, so it has no dB threshold.',
    'On one draw of the noise all six fields held at −5 dB SNR, by both scores.',
    'The audio goes to the Gemini API.',
    'Sampling 30 fps clips at 1 fps removed 96.5%, a share that follows from the frame rate.',
    'Four synthetic warehouse clips, 1080p at 30 fps. Ten hours at 30 fps is about 1.1 million frames.',
    'That doesn’t mean offline: the systems that call Gemini need a free API key.',
    'Put no MAPE figure on the site until a committed script prints it.',
    'The sharpness check warns and never refuses a photo.',
    'Sharpness 1.6; at its floor of 200 the local check warns, and you choose whether to send it.',
    'Added 18 Dec 2026: the app now warns under the floor instead of refusing; you choose whether to send it.',
    'Under a default floor it shows a warning with the score and the floor, and “Analyze anyway” sends the photo.',
    'So a local check looks at the noise first and refuses what it scores as unusable.',
    'It never refuses the dark copy.',
    'The app no longer refuses the dark photo or light blur.',
    'The sharpness check does not refuse the dark copy; it warns.',
    'FieldNote’s noise check has no threshold: at two levels of the same noise it refuses both.',
    'The app doesn’t refuse the dark copy.',
    'It won’t refuse the dark copy any more.',
    'It never blocks or refuses the dark copy.',
    'With a blurry photo the app no longer refuses; it warns.',
    'The app used to refuse a blurry photo.',
    'FieldNote’s noise check refuses; Listing Lens only warns on blur.',
    'Listing Lens warns on a blurry photo; FieldNote refuses noisy audio.',
    'The sharpness check warns where FieldNote’s noise check refuses.',
    'The app cannot refuse a blurry photo, and it never actually refuses the dark copy.',
    'It is no longer refusing soft photos; the app now warns instead of refusing soft photos.',
    'A photo under the floor is not sent until you choose “Analyze anyway”.',
    'Heavy blur stops the model reading the brand.',
    'FieldNote’s noise check refuses, while Listing Lens only warns on blur.',
    'Listing Lens warns on blur, but FieldNote’s noise check has no threshold: it refuses both.',
    'The sharpness check warns and refuses nothing.',
    'No soft photo is refused.',
    'The app neither refuses nor blocks a blurry photo.',
    // The /research/ question about the two checks, with the words the work page uses for the floor.
    'If thresholds set on one synthetic voice, and a default sharpness floor for photos, refuse or flag good real inputs or pass bad ones, a cheap check doesn’t catch it.',
    'If thresholds set on one synthetic voice, and a default floor of 200 for soft photos, refuse or flag good real inputs, a cheap check doesn’t catch it.',
    'One check warns on a soft photo and the other refuses a noisy recording.',
  ]
  put('ok/index.html', `<main><p>${fine.join(' ')}</p></main><script>let r = n&&i; const s = 'guaranteed'</script><style>a::after { content: 'fully offline' }</style>`), pass.push('ok/index.html')
  put('ok/profile.json', JSON.stringify({ notes: [{ title: 'Why this site shows no MAPE' }, { title: 'Two' }], limit: 'At −10 dB it invented.', runs: [3, 12] })), pass.push('ok/profile.json')
  // The sentence the site showed before the check warned, under each Listing Lens figure.
  put('ll/index.html', '<main><p>Sharpness 1.6; at its floor of 200 the local gate refuses it.</p></main>')
  must.push(['ll/index.html', rs.find(r => /sharpness/.test(r.name)).name])
  // Old wording in shapes an earlier version of these rules missed: a passive, "will refuse", "turns away", the 12%
  // copy (no word boundary after "%"), the figure's sentence without its "Sharpness 1.6;", "dark photos", a clause of the
  // work page's line, and "would refuse", main's own note history repeated as current.
  const sharp = rs.find(r => /sharpness/.test(r.name)).name, soft = rs.find(r => /heavy blur/.test(r.name)).name, obj = rs.find(r => /grinder/.test(r.name)).name
  for (const [i, [t, rule]] of [['Blurry photos are rejected before the call.', soft], ['The sharpness gate will refuse a blurred photo.', sharp], ['The sharpness check turns away soft photos.', sharp], ['It refuses the copy at 12% brightness.', obj], ['At its floor of 200 the local gate refuses it.', sharp], ['At 200 it refuses dark photos that the model read.', obj], ['The 12% copy scored 57.0, so the local gate refuses it too.', sharp], ['By its own numbers it would refuse the dark photo.', obj]].entries()) put(`ll${i}/index.html`, `<main><p>${t}</p></main>`), must.push([`ll${i}/index.html`, rule])
  for (const [i, j] of [{ forecast: { mape: '12.5%' } }, { mape: { value: 12.5 } }, { mape: [12.5] }].entries()) put(`m${i}/profile.json`, JSON.stringify(j)), must.push([`m${i}/profile.json`, rs.find(r => /MAPE/.test(r.name)).name])
  const { hits } = check(d, list), errs = []
  for (const [file, name] of must) if (!hits.some(h => h.file === file && h.rule === name)) errs.push(`missed "${name}" in ${file}`)
  for (const h of hits) if (pass.includes(h.file)) errs.push(`false hit: "${h.rule}" in ${h.file}: …${h.at}…`)
  rmSync(d, { recursive: true, force: true })
  if (errs.length) { console.error(`claims self-test failed:\n  ${errs.join('\n  ')}`); process.exit(1) }
  console.log(`claims self-test: ${rs.length} retired claims, each caught in 12 places (a tag inside a word, a no-break space, after a script holding "<!--", named entities, an attribute with a joiner, above a note's correction, inside it, a meta description, history under an undated marker, history on a page that is not a note, llms.txt, profile.json, RSS); an unknown entity is reported; note history and ${fine.length} corrected sentences pass`)
  process.exit(0)
}

const dir = process.argv[2] ?? fileURLToPath(new URL('../dist/', import.meta.url))
const dist = dir.endsWith(sep) ? dir : dir + sep
for (const f of ['index.html', 'llms.txt', 'profile.json', 'notes/rss.xml']) {
  try { statSync(join(dist, f)) } catch { console.error(`claims check: no built site at ${dist} (missing ${f})`); process.exit(1) }
}
const { hits, files, rules: n, history } = check(dist, readFileSync(LIST, 'utf8'))
if (hits.length) {
  console.error(`claims check: ${hits.length} retired claim(s) in the built site:\n${hits.map(h => `  ${h.file}: ${h.rule}\n      …${h.at}…`).join('\n')}`)
  process.exit(1)
}
console.log(`claims check: ${files} files, ${n} retired claims, none found (history under a dated correction skipped in ${history} notes)`)
