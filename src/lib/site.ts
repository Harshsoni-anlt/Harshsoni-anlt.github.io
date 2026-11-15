import type { CollectionEntry } from 'astro:content'

type Quest = CollectionEntry<'quests'>
type Work = CollectionEntry<'work'>

export const sortQuests = (q: Quest[]) => [...q].sort((a, b) => a.data.order - b.data.order)
export const sortWork = (w: Work[]) => [...w].sort((a, b) => a.data.order - b.data.order)

const IST = { timeZone: 'Asia/Kolkata' } as const
export const fmtDate = (d: Date) => d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', ...IST })
export const fmtMonth = (d: Date) => d.toLocaleDateString('en-GB', { month: 'short', year: 'numeric', ...IST })

// Content strings may carry `code`; everything else is escaped. Use with set:html.
export const md = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/`([^`]+)`/g, '<code>$1</code>')
// Plain text for JSON and llms.txt.
export const plain = (s: string) => s.replace(/`/g, '')

export const repoUrl = (q: Quest) => (q.data.repo ? `https://github.com/${q.data.repo}` : undefined)
export const STATUS_MEASURING = 'In progress — measured, not built'
