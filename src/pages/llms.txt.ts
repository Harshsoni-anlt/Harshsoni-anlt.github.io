import { getCollection } from 'astro:content'
import { profile } from '../data/profile'
import { plain, repoUrl, sortQuests, sortWork } from '../lib/site'

// The llms.txt convention: a plain summary a language model can read in one fetch.
export async function GET({ site }: { site: URL }) {
  const quests = sortQuests(await getCollection('quests'))
  const work = sortWork(await getCollection('work'))
  const u = (p: string) => new URL(p, site).href
  const lines = [
    `# ${profile.name}`,
    '',
    `> ${profile.role}, ${profile.location}. ${profile.statement} ${profile.next}`,
    '',
    ...profile.about,
    '',
    '## Work',
    ...work.map(w => `- ${w.data.chapter === 'kyndryl' ? 'Kyndryl' : 'UPL'}: ${w.data.title}${w.data.status ? ` (${w.data.status})` : ''}${w.data.metric ? `. ${w.data.metric}` : ''}`),
    '',
    '## Open-source systems (four shipped, one measured but not built)',
    ...quests.map(q => {
      const name = repoUrl(q) ? `[${q.data.title}](${repoUrl(q)})` : `${q.data.title} (in progress: measured, not built; no repo)`
      return `- ${name}: ${plain(q.data.resumeLine)} Limit: ${plain(q.data.limit)} Case study: ${u(`/work/${q.id}/`)}`
    }),
    '',
    '## Awards, events and education',
    ...profile.awards.map(a => `- ${a.title} (${a.when})`),
    ...profile.education.map(e => `- ${e.title}, ${e.org} (${e.when})`),
    '',
    '## Links',
    `- [Résumé](${u('/resume/')})`,
    `- [Profile JSON](${u('/profile.json')})`,
    `- [GitHub](${profile.github})`,
    `- [LinkedIn](${profile.linkedin})`,
    `- Email: ${profile.email}`,
  ]
  return new Response(lines.join('\n') + '\n', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
}
