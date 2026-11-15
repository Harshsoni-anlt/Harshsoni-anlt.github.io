import { getCollection } from 'astro:content'
import { profile } from '../data/profile'
import { plain, repoUrl, sortQuests, sortWork } from '../lib/site'

// For résumé screeners, AI recruiters and anyone scripting against the site.
export async function GET({ site }: { site: URL }) {
  const quests = sortQuests(await getCollection('quests'))
  const work = sortWork(await getCollection('work'))
  const body = {
    name: profile.name,
    role: profile.role,
    location: profile.location,
    statement: profile.statement,
    summary: profile.about.join(' '),
    next: profile.next,
    url: site.href,
    email: profile.email,
    linkedin: profile.linkedin,
    github: profile.github,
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
      date: q.data.date.toISOString().slice(0, 10),
      summary: plain(q.data.ask),
      measured: { value: q.data.number.value, what: plain(q.data.number.what), sample: plain(q.data.number.n), isMeasurement: q.data.number.measured },
      limit: plain(q.data.limit),
      stack: q.data.stack,
      repo: repoUrl(q),
      caseStudy: new URL(`/work/${q.id}/`, site).href,
    })),
  }
  return new Response(JSON.stringify(body, null, 2), { headers: { 'Content-Type': 'application/json' } })
}
