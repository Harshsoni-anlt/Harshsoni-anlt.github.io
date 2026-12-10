import { getCollection } from 'astro:content'
import { profile } from '../data/profile'
import { findings, openQuestions } from '../data/research'
import { NOTE_TYPE, iso, onHold, plain, repoUrl, sortNotes, sortNow, sortQuests, sortWork, tally, word } from '../lib/site'

// The llms.txt convention: a plain summary a language model can read in one fetch.
export async function GET({ site }: { site: URL }) {
  const quests = sortQuests(await getCollection('quests'))
  const work = sortWork(await getCollection('work'))
  const notes = sortNotes(await getCollection('notes'))
  const [now] = sortNow(await getCollection('now'))
  const u = (p: string) => new URL(p, site).href
  const t = tally(quests)
  // A system on hold gives its one-sentence description only; a finding or question carrying a held figure is left out.
  const held = new Set(quests.filter(q => q.data.hold).map(q => q.id))
  const shownFindings = findings.filter(f => !(f.kind === 'measured' && held.has(f.system)) && !onHold(f.num, f.what, f.claim, f.limit))
  const shownOpen = openQuestions.filter(o => !onHold(o.q, o.why, o.answer))
  const lines = [
    `# ${profile.name}`,
    '',
    `> ${profile.role}, ${profile.location}. ${profile.statement}`,
    '',
    `The question under all of it: ${profile.question}`,
    '',
    ...profile.about,
    t.line,
    '',
    `## Now (${iso(now.data.date)})`,
    `- Measuring: ${plain(now.data.measuring)}`,
    ...(now.data.next ? [`- Next: ${plain(now.data.next)}`] : []),
    ...(now.data.reading ? [`- Reading: ${plain(now.data.reading)}`] : []),
    '',
    '## What I have found so far',
    ...shownFindings.map(f => `- ${f.claim} ${f.kind === 'measured' ? `Measured: ${f.num}` : `Built in the open, not measured: ${f.num}`} ${plain(f.what)} Sample: ${f.n} Limit: ${f.limit} Note: ${u(`/notes/${f.note}/`)}`),
    '',
    '## Open questions',
    ...shownOpen.map(o => `- ${o.q} ${o.why} What would answer it: ${o.answer} Status: ${o.status} (raised ${o.raised}).`),
    '',
    '## Notes (newest first; work date, then written date)',
    ...notes.filter(n => !onHold(n.data.title)).map(n => `- [${n.data.title}](${u(`/notes/${n.id}/`)}) · ${NOTE_TYPE[n.data.type]} · work ${iso(n.data.workDate)} · written ${iso(n.data.writtenDate)}`),
    '',
    `## Open-source systems (${word(t.shipped)} shipped, ${word(t.measuring)} measured but not built)`,
    ...quests.map(q => {
      const name = repoUrl(q) ? `[${q.data.title}](${repoUrl(q)})` : `${q.data.title} (in progress: measured, not built; no repo)`
      return `- ${name}: ${q.data.hold ? plain(q.data.ask) : `${plain(q.data.resumeLine)} Limit: ${plain(q.data.limit)}`} Case study: ${u(`/work/${q.id}/`)}`
    }),
    '',
    '## Work',
    ...work.map(w => `- ${w.data.chapter === 'kyndryl' ? 'Kyndryl' : 'UPL'}: ${w.data.title}${w.data.status ? ` (${w.data.status})` : ''}${w.data.metric ? `. ${w.data.metric}` : ''}`),
    '',
    '## Awards, events and education',
    ...profile.awards.map(a => `- ${a.title} (${a.when})`),
    ...profile.education.map(e => `- ${e.title}, ${e.org} (${e.when})`),
    '',
    '## Links',
    `- [Work: every system](${u('/work/')})`,
    `- [Research](${u('/research/')})`,
    `- [Notes](${u('/notes/')}) ([RSS](${u('/notes/rss.xml')}))`,
    `- [Now](${u('/now/')})`,
    `- [About](${u('/about/')})`,
    `- [Résumé](${u('/resume/')})`,
    `- [Profile JSON](${u('/profile.json')})`,
    `- [GitHub](${profile.github})`,
    `- [LinkedIn](${profile.linkedin})`,
    `- Email: ${profile.email}`,
  ]
  return new Response(lines.join('\n') + '\n', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
}
