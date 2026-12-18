import { getCollection } from 'astro:content'
import { iso } from '../lib/site'

// Every page a search engine should index, written by hand like the RSS so there is no new dependency. The 404 and
// the /log redirect are left out. scripts/check-html.mjs fails the build if this list and the built pages differ.
// lastmod only where the date is real: the day a note went public (written, unless it went up later).
const PAGES = ['/', '/work/', '/research/', '/notes/', '/now/', '/about/', '/resume/']

export async function GET({ site }: { site: URL }) {
  const quests = await getCollection('quests')
  const notes = await getCollection('notes')
  const urls: [string, Date?][] = [
    ...PAGES.map(p => [p] as [string]),
    ...quests.map(q => [`/work/${q.id}/`] as [string]),
    ...notes.map(n => [`/notes/${n.id}/`, n.data.published ?? n.data.writtenDate] as [string, Date]),
  ]
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(([p, d]) => `  <url><loc>${new URL(p, site).href}</loc>${d ? `<lastmod>${iso(d)}</lastmod>` : ''}</url>`).join('\n')}
</urlset>
`
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } })
}
