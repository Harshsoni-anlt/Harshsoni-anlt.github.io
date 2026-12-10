import { getCollection } from 'astro:content'
import { profile } from '../data/profile'
import { findings, openQuestions } from '../data/research'
import { NOTE_TYPE, iso, onHold, plain, repoUrl, sortNotes, sortNow, sortQuests, sortWork, tally } from '../lib/site'

// For résumé screeners, AI recruiters and anyone scripting against the site.
export async function GET({ site }: { site: URL }) {
  const quests = sortQuests(await getCollection('quests'))
  const work = sortWork(await getCollection('work'))
  const notes = sortNotes(await getCollection('notes'))
  const [now] = sortNow(await getCollection('now'))
  const u = (p: string) => new URL(p, site).href
  // A system on hold gives no measured number; a finding or question carrying a held figure is left out.
  const held = new Set(quests.filter(q => q.data.hold).map(q => q.id))
  const body = {
    name: profile.name,
    role: profile.role,
    location: profile.location,
    statement: profile.statement,
    question: profile.question,
    summary: [...profile.about, tally(quests).line].join(' '),
    url: site.href,
    email: profile.email,
    linkedin: profile.linkedin,
    github: profile.github,
    pages: { work: u('/work/'), about: u('/about/'), research: u('/research/'), notes: u('/notes/'), now: u('/now/'), resume: u('/resume/'), rss: u('/notes/rss.xml') },
    now: { date: iso(now.data.date), measuring: plain(now.data.measuring), ...(now.data.next && { next: plain(now.data.next) }), ...(now.data.reading && { reading: plain(now.data.reading) }) },
    findings: findings.filter(f => !(f.kind === 'measured' && held.has(f.system)) && !onHold(f.num, f.what, f.claim, f.limit)).map(f => ({
      claim: f.claim,
      label: f.kind === 'measured' ? 'Measured' : 'Built in the open',
      value: f.num,
      what: plain(f.what),
      sample: f.n,
      limit: f.limit,
      note: u(`/notes/${f.note}/`),
      system: u(`/work/${f.system}/`),
    })),
    openQuestions: openQuestions.filter(o => !onHold(o.q, o.why, o.answer)).map(o => ({ question: o.q, raised: o.raised, status: o.status, why: o.why, wouldAnswerIt: o.answer, url: u(`/research/#${o.id}`) })),
    notes: notes.filter(n => !onHold(n.data.title, n.data.summary)).map(n => ({
      title: n.data.title,
      type: NOTE_TYPE[n.data.type],
      workDate: iso(n.data.workDate),
      writtenDate: iso(n.data.writtenDate),
      summary: plain(n.data.summary),
      url: u(`/notes/${n.id}/`),
    })),
    experience: profile.experience.map(e => ({
      ...e,
      work: work.filter(w => w.data.chapter === e.id).map(w => ({ title: w.data.title, status: w.data.status, result: w.data.metric, built: w.data.built })),
    })),
    education: profile.education,
    awards: profile.awards.map(({ when, title, line }) => ({ when, title, line })),
    certifications: profile.certifications,
    projects: quests.map(q => ({
      title: q.data.title,
      status: q.data.status === 'shipped' ? 'shipped' : 'in progress: measured, not built',
      date: iso(q.data.date),
      summary: plain(q.data.ask),
      ...(q.data.hold ? {} : {
        found: plain(q.data.found),
        measured: { value: q.data.number.value, what: plain(q.data.number.what), sample: plain(q.data.number.n), isMeasurement: q.data.number.measured },
        limit: plain(q.data.limit),
      }),
      stack: q.data.stack,
      repo: repoUrl(q),
      caseStudy: u(`/work/${q.id}/`),
    })),
  }
  return new Response(JSON.stringify(body, null, 2), { headers: { 'Content-Type': 'application/json' } })
}
