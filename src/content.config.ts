import { defineCollection } from 'astro:content'
import { glob } from 'astro/loaders'
import { z } from 'astro/zod'
import { CHECK, VERDICT } from './lib/site'

// Allowed verdicts come from the word-and-tone tables in src/lib/site.ts (VERDICT and CHECK).
const keys = (o: object) => Object.keys(o) as [string, ...string[]]

// The hands-on demo on the home page's bench (src/components/Bench.astro). Measured states only, in order; the
// control moves between them and nothing interpolates. Every step, answer and number is transcribed from the
// system's figure, its quest file or the content inventory. No recorded answer text → the measured score.
const demo = z.object({
  verified: z.boolean().default(false), // a visitor can re-run it from the repo: shown even while the quest is on hold
  tab: z.string(), // tab label, ≤ 2 words
  prompt: z.string(), // the instruction, imperative, ≤ 6 words
  hint: z.string().optional(), // beside the control until first use; default "Drag until it breaks" / "Pick one and see"
  control: z.object({ kind: z.enum(['range', 'choice']), label: z.string(), low: z.string().optional(), high: z.string().optional() }),
  stimulus: z.discriminatedUnion('kind', [
    z.object({ kind: z.literal('quote'), label: z.string(), text: z.string() }),
    z.object({ kind: z.literal('image'), src: z.string(), w: z.number(), h: z.number(), alt: z.string(), credit: z.string().optional() }),
    z.object({ kind: z.literal('bar'), left: z.string().optional(), right: z.string().optional() }), // per step: split [left, right] counts; the two labels are optional
  ]),
  labels: z.object({ answer: z.string().default('The model'), check: z.string().default('The check'), metric: z.string().optional() }).default({}),
  start: z.number().int().default(0), // the step shown first: always one where the model is not failing
  steps: z.array(z.object({
    label: z.string(), // short, under the control
    name: z.string().optional(), // longer, beside the stimulus; defaults to label
    // filter: a CSS filter on an image · split: the bar's two counts · level: 0–1, how much noise is drawn behind a
    // quote (an ordinal illustration of the step, never printed as a number)
    stimulus: z.object({ filter: z.string(), split: z.tuple([z.number(), z.number()]), level: z.number().min(0).max(1) }).partial().strict().optional(),
    answer: z.string(), // what the model returned, or the measured score
    verdict: z.enum(keys(VERDICT)).optional(), // shown as a word plus colour; omit only when nothing was judged
    metric: z.string().optional(), // a measured number, on the highlighter
    check: z.string().optional(), // what the cheap check did; a step without one reads out its answer large, with `note` under it
    note: z.string().optional(),
    checkVerdict: z.enum(keys(CHECK)).optional(),
  }).strict()).min(2), // strict: an unquoted comma in a YAML {…} row makes a stray key, so fail instead of dropping it
  sample: z.string(), // the caption beside the prompt
  limit: z.string().optional(),
}).strict().superRefine((d, ctx) => {
  const s = d.steps[d.start]
  if (!s) ctx.addIssue({ code: 'custom', message: `demo start ${d.start} is not a step` })
  else if (s.verdict && VERDICT[s.verdict as keyof typeof VERDICT][1] === 'bad') ctx.addIssue({ code: 'custom', message: 'demo must start on a step where the model is not failing, so the visitor causes the failure' })
})

// Open-source systems. One file = one tile on /work/ (and on the home gallery when featured), one case-study page
// at /work/<file>/, a tab on the home bench when it has a `demo`, and one entry in the résumé, profile.json and
// llms.txt. Facts come from the content inventory. Text fields may use `backticks` for code; nothing else is parsed.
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
    found: z.string(), // one line for the home systems index: what it found
    number: z.object({
      value: z.string(),
      what: z.string(), // unit and meaning
      n: z.string(), // sample size
      measured: z.boolean().default(true), // false = a count, not a measurement: no marker
    }),
    limit: z.string(), // shown in the same block as the number
    stack: z.array(z.string()),
    repo: z.string().optional(),
    // The row on the home page and /work/: one line and one plain fact. `figure` + `qualifier` replace the fact once
    // a number can be re-run from the repo; none is set today. `kind` is a small label beside the name.
    home: z.object({ line: z.string(), fact: z.string(), figure: z.string().optional(), qualifier: z.string().optional(), kind: z.string().optional() }).strict(),
    // On hold: show no measured number and no demo for this system anywhere, until a re-run backs them.
    // (A demo marked `verified` is the exception.)
    hold: z.boolean().default(false),
    featured: z.boolean().default(false), // eligible for the home gallery (newest four) and, with a demo, the bench
    // public/demos/<id>{.jpg,.mp4}: screenshot + video; small: true when <id>-640.jpg exists for the gallery's srcset
    // focus + zoom: the one legible part of the screenshot a card shows (a point as "x% y%" and a scale).
    media: z.object({ alt: z.string(), w: z.number(), h: z.number(), small: z.boolean().default(false), focus: z.string().default('50% 0%'), zoom: z.number().min(1).max(1.8).default(1),
      // card: a part of the screenshot cut out beforehand for the card, with the screenshot's ground colour.
      card: z.object({ src: z.string(), w: z.number(), h: z.number(), ground: z.string() }).strict().optional() }).optional(),
    demoCredit: z.string().optional(), // credit for the footage in the video
    demo: demo.optional(),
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
// Wording from the career evidence file only; status only where the evidence states one.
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

// Notes: one file = one page at /notes/<file>/. Both dates always show, so a backfilled note never pretends
// it was written when the work happened. Body ≤ 500 words of markdown; every number must be in
// the content inventory or the source named in the note's `sources` comment.
const notes = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/notes' }),
  schema: z.object({
    title: z.string(),
    workDate: z.coerce.date(), // when the work happened
    writtenDate: z.coerce.date(), // when the note was written
    published: z.coerce.date().optional(), // when it went public, if later than written (search data, RSS, sitemap)
    type: z.enum(['measured', 'revision', 'reading', 'field', 'built']),
    n: z.string().optional(), // the sample, in words
    status: z.enum(['open', 'settled']),
    question: z.string().optional(), // id of an open question in src/data/research.ts
    system: z.string().optional(), // quest slug
    summary: z.string(), // one line, for lists and RSS
  }),
})

// Now: one file per dated entry. The home page prints the newest entry's brief; /now/ keeps the rest below it.
// next and reading are left out when there is nothing to name yet.
const now = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/now' }),
  schema: z.object({
    date: z.coerce.date(),
    brief: z.string().max(60).optional(),
    measuring: z.string(),
    next: z.string().optional(),
    reading: z.string().optional(),
  }),
})

// Daily: one JSON file per day, one page at /daily/<file>/. Both objects are strict: a key not listed here fails
// the build. The text comes from the web, so pages print it escaped and only http(s) links pass. A date must be
// a real one. hook and why are for the explainer only.
const day = z.string().regex(/^\d{4}-\d\d-\d\d$/).refine(s => { const d = new Date(s); return !isNaN(+d) && d.toISOString().startsWith(s) }, 'not a real date')
const daily = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/daily' }),
  schema: z.object({
    date: day,
    items: z.array(z.object({
      section: z.enum(['new_ai', 'good_bad', 'github', 'tech', 'research', 'explainer']),
      title: z.string().trim().min(1),
      hook: z.string().trim().min(1).optional(),
      why: z.string().trim().min(1).optional(),
      url: z.string().regex(/^https?:\/\/\S+$/),
      source: z.string().min(1),
      event_date: day.optional(),
    }).strict().refine(i => i.section === 'explainer' || (!i.hook && !i.why), 'hook and why belong to the explainer only')).min(1),
  }).strict(),
})

export const collections = { quests, work, notes, now, daily }
