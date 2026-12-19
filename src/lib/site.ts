import type { CollectionEntry } from 'astro:content'

type Quest = CollectionEntry<'quests'>
type Work = CollectionEntry<'work'>
type Note = CollectionEntry<'notes'>
type Now = CollectionEntry<'now'>
type Daily = CollectionEntry<'daily'>

export const sortQuests = (q: Quest[]) => [...q].sort((a, b) => a.data.order - b.data.order)
export const sortWork = (w: Work[]) => [...w].sort((a, b) => a.data.order - b.data.order)
// Newest work first; same day, newest written first, then by file name so the order never wobbles.
export const sortNotes = (n: Note[]) =>
  [...n].sort((a, b) => +b.data.workDate - +a.data.workDate || +b.data.writtenDate - +a.data.writtenDate || b.id.localeCompare(a.id))
// Newest day first. The file name is the address, so a file whose date disagrees with its name stops the build.
export const sortDaily = (d: Daily[]) => {
  for (const x of d) if (x.id !== x.data.date) throw new Error(`daily/${x.id}.json: date is ${x.data.date}, expected the file name`)
  return [...d].sort((a, b) => b.id.localeCompare(a.id))
}
export const sortNow = (n: Now[]) => [...n].sort((a, b) => +b.data.date - +a.data.date)

const IST = { timeZone: 'Asia/Kolkata' } as const
export const fmtDate = (d: Date) => d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', ...IST })
export const fmtMonth = (d: Date) => d.toLocaleDateString('en-GB', { month: 'short', year: 'numeric', ...IST })
export const fmtDay = (d: Date) => d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', ...IST })
export const iso = (d: Date) => d.toISOString().slice(0, 10)

// Content strings may carry `code` and [links](https://…); everything else is escaped. Use with set:html.
export const md = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\[([^\]]+)\]\((https:\/\/[^)\s"]+)\)/g, '<a href="$2">$1</a>')
// Plain text for JSON, RSS and llms.txt.
export const plain = (s: string) => s.replace(/`/g, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/\u2060/g, '') // a word joiner only steers line breaks on the page

export const repoUrl = (q: Quest) => (q.data.repo ? `https://github.com/${q.data.repo}` : undefined)
export const STATUS_MEASURING = 'Measured, not built'

// Counts always come from the content folder, never typed by hand.
const WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine']
export const word = (n: number) => WORDS[n] ?? String(n)
export const cap = (s: string) => s[0].toUpperCase() + s.slice(1)
export const tally = (q: Quest[]) => {
  const shipped = q.filter(x => x.data.status === 'shipped').length
  const measuring = q.length - shipped
  return {
    shipped, measuring,
    line: `In 2026 I shipped ${word(shipped)} AI systems in the open${measuring ? `, and measured ${word(measuring)} more` : ''}.`,
  }
}
// Newest first.
export const byDate = (q: Quest[]) => [...q].sort((a, b) => +b.data.date - +a.data.date)

// Systems on hold show no measured number and no demo (a demo marked `verified` excepted).
export const benchable = (q: Quest) => !!q.data.demo && (!q.data.hold || q.data.demo.verified)
// The figures on hold, as they are written in content. Free text that carries one (a research item, a résumé line)
// is left out while any system is on hold. scripts/check-html.mjs keeps the same list and fails the build on a leak.
// Shortcut: a text match, not a link from each sentence to its system; tag the entries if this list grows.
// The one list of figures on hold, and any decibel figure at all. scripts/check-html.mjs imports it, and any page may.
export const HELD = /6\/6|\d\s?dB\b|dB SNR|apartment 4 day care|0\.(99|10|98)(?!\d)|0\.897|0\.877|96\.5%|17 of 1,446|(?<![\d.])(68|66|10|88)%(?! accuracy)|\b(29|45) [a-z ]*tests/
export const onHold = (...text: (string | undefined)[]) => text.some(t => t && HELD.test(t))

// Bench verdicts: the word shown and its tone (good = holds colour, bad = breaks colour). The content schema takes
// its allowed values from these keys, so a new verdict is one line here. A model read-out that is bad, and a check
// read-out that is not neutral (it refused something), are "loud": a solid block, the event the visitor causes.
export const VERDICT = {
  right: ['right', 'good'], invented: ['invented', 'bad'], lowered: ['lowered', 'neutral'], unsure: ['unsure', 'neutral'],
  na: ['n/a', 'neutral'], level: ['level', 'neutral'], same: ['same', 'neutral'], below: ['below', 'bad'],
} as const
export const CHECK = {
  pass: ['passes', 'neutral'], refuse: ['refuses', 'good'], route: ['routes', 'neutral'], strict: ['too strict', 'bad'],
  warn: ['warns', 'neutral'],
} as const
type Step = { verdict?: string; checkVerdict?: string }
export const modelLoud = (s: Step) => !!s.verdict && VERDICT[s.verdict as keyof typeof VERDICT][1] === 'bad'
export const checkLoud = (s: Step) => !!s.checkVerdict && CHECK[s.checkVerdict as keyof typeof CHECK][1] !== 'neutral'
// Bench tab order: demos where the model fails first, then demos where only the check refuses, then the rest;
// newest first within each.
export const failRank = (steps: Step[]) => (steps.some(modelLoud) ? 0 : steps.some(checkLoud) ? 1 : 2)

export const NOTE_TYPE: Record<Note['data']['type'], string> = {
  measured: 'Measured',
  revision: 'Revision',
  reading: 'Reading, not run',
  field: 'Field note',
  built: 'Built in the open',
}

// The site's sections, on every page, in this order.
export const NAV = [
  ['Work', '/work/'],
  ['Research', '/research/'],
  ['Notes', '/notes/'],
  ['Daily', '/daily/'],
  ['About', '/about/'],
  ['Résumé', '/resume/'],
] as const

// The visitor count (GoatCounter: no cookies, nothing personal kept). `code` is the account's code name, the part
// before .goatcounter.com; `since` is the day counting began, printed beside the number.
// PLACEHOLDER: replace GOATCOUNTER_CODE below with the real code name. While it is the placeholder (or anything that
// is not a valid code name) the site ships no counter at all: no script, no request, no line in the footer.
export const COUNTER = { code: process.env.GOATCOUNTER_CODE ?? 'GOATCOUNTER_CODE', since: '2026-12-19' }
export const counterOn = /^[a-z0-9][a-z0-9-]*$/.test(COUNTER.code)
// The one script of the site's own that the counter adds: it asks for the total and, when a number above zero comes
// back, writes it into the footer line and shows the line. Kept here so scripts/check-html.mjs can hold the page to
// exactly this text.
export const COUNTER_JS = `(function(p){p&&fetch(p.dataset.visits).then(function(r){return r.ok?r.json():0}).then(function(d){var n=d&&String(d.count);if(n&&/^\\d{1,3}([.,'\\s]?\\d{3})*$/.test(n)&&/[1-9]/.test(n)){p.firstChild.textContent=n+(n==='1'?' visit':' visits');p.hidden=false}}).catch(function(){})})(document.querySelector('[data-visits]'))`
