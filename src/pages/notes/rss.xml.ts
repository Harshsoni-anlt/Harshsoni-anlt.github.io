import { getCollection } from 'astro:content'
import { profile } from '../../data/profile'
import { NOTE_TYPE, plain, sortNotes } from '../../lib/site'

// RSS 2.0, written by hand like llms.txt so there is no new dependency. pubDate is the day the note went public: the day written, unless it went up later.
const x = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

export async function GET({ site }: { site: URL }) {
  const notes = sortNotes(await getCollection('notes'))
  const u = (p: string) => new URL(p, site).href
  const items = notes.map(n => {
    const link = u(`/notes/${n.id}/`)
    const work = n.data.workDate.toISOString().slice(0, 10)
    return `    <item>
      <title>${x(n.data.title)}</title>
      <link>${link}</link>
      <guid isPermaLink="true">${link}</guid>
      <pubDate>${(n.data.published ?? n.data.writtenDate).toUTCString()}</pubDate>
      <category>${x(NOTE_TYPE[n.data.type])}</category>
      <description>${x(`${plain(n.data.summary)} (Work ${work}.)`)}</description>
    </item>`
  })
  const body = `<?xml version="1.0" encoding="utf-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${x(`${profile.name}: notes`)}</title>
    <link>${u('/notes/')}</link>
    <atom:link href="${u('/notes/rss.xml')}" rel="self" type="application/rss+xml" />
    <description>${x(profile.question)}</description>
    <language>en-IN</language>
${items.join('\n')}
  </channel>
</rss>
`
  return new Response(body, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } })
}
