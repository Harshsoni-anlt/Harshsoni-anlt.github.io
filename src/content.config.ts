import { defineCollection } from 'astro:content'
import { glob } from 'astro/loaders'
import { z } from 'astro/zod'

// Open-source systems. One file = one strip on the home page, one case-study page at /work/<file>/,
// and one entry in the résumé, profile.json and llms.txt. Facts come from 00_plan/PORTFOLIO_V6_CONTENT.md.
// Text fields may use `backticks` for code; nothing else is parsed.
const quests = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/quests' }),
  schema: z.object({
    order: z.number(),
    title: z.string(),
    status: z.enum(['shipped', 'measuring']), // measuring = measured, not built; never counted as shipped
    date: z.coerce.date(), // shipped, or the day it was measured
    kicker: z.string(), // modality
    tagline: z.string(), // for the case-study <title>: "FieldNote — speech to a structured record"
    ask: z.string(), // one sentence: what you ask it
    number: z.object({
      value: z.string(),
      what: z.string(), // unit and meaning
      n: z.string(), // sample size
      measured: z.boolean().default(true), // false = a count, not a measurement: no marker
    }),
    limit: z.string(), // shown in the same block as the number
    stack: z.array(z.string()),
    repo: z.string().optional(),
    demo: z.boolean().default(false), // public/demos/<id>{.mp4,.jpg,-loop.mp4,-loop.jpg}
    demoCredit: z.string().optional(),
    problem: z.string(),
    measured: z.array(z.string()),
    decisions: z.array(z.string()),
    bug: z.object({ title: z.string(), story: z.string() }),
    limits: z.array(z.string()),
    open: z.array(z.string()),
    resumeLine: z.string(),
  }),
})

// Day-job work. No client names, ever: "a regulated bank", not the bank's name.
// Wording from 00_plan/PORTFOLIO_EVIDENCE.md only; status only where the evidence states one.
const work = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/work' }),
  schema: z.object({
    order: z.number(),
    chapter: z.enum(['kyndryl', 'upl']),
    title: z.string(),
    status: z.enum(['in production', 'in UAT', 'contributing']).optional(),
    metric: z.string().optional(),
    built: z.string(),
    stack: z.array(z.string()).default([]),
  }),
})

export const collections = { quests, work }
