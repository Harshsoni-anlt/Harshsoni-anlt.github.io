// The research question, what has been found against it, what is open, and the by-area index.
// Every number traces to the content inventory; the notes named here carry the full sources.

// (WarehouseOps and FieldNote posts, the FieldNote and Listing Lens READMEs, the Listing Lens brief and post text.)
export const why = [
  'Most AI demos die the moment they meet a customer’s data. I’m a forward deployed engineer, and the job is making AI work inside someone’s actual operation, with their actual constraints.',
  'I measured what happens to a spoken note as the noise rises. On one clip in a synthetic voice, with the noise well above the speech, it did not error. At one level it invented: “aisle four, bay seven” came back as “the hall”, returned like any other answer. So a local check looks at the noise first and refuses what it scores as unusable. That check has no dB threshold: under heavy noise its verdict changed from one draw of the same noise to the next.',
  'With photos, I measured instead of assuming. On one photo, heavy blur lost the brand; 12% brightness didn’t. So a local sharpness check runs before the photo is ever sent, for free; it warns on heavy blur, and also on the 12% dark copy and light blur, which the model read.',
  'A system that states what it can’t see is more useful than one that guesses convincingly.',
]

// The four findings, organised by the question rather than by project. `kind` is 'measured' (number on the
// highlighter, with n) or 'built' (a label, no highlighter). Each keeps its limit in the same row.
export type Finding = {
  id: string; topic: string; claim: string; kind: 'measured' | 'built'
  num: string; what: string; n: string; limit: string
  note: string; system: string; fig?: boolean
}
export const findings: Finding[] = [
  {
    id: 'f-noise', topic: 'Noisy audio', kind: 'measured', fig: true,
    claim: 'On my test clip, heavy noise didn’t make the model error. At one level it invented, and returned that like any other answer.',
    num: '6/6 → 1/6', what: 'fields right at −5 dB SNR, then at −10 dB, by a lenient score on one draw of the noise (strict: 6/6, then 0/6). Over 20 draws a local check refused 12 at −5 dB and let 6 through at −10 dB.',
    n: 'One clip, synthetic voice; one model run per level, 20 noise draws for the check.',
    limit: 'Every test used a synthetic voice; it hasn’t been tested on a person on a real site.',
    note: '2026-08-09-noise-invents', system: 'fieldnote-voice',
  },
  {
    id: 'f-blur', topic: 'Blurred photos', kind: 'measured', fig: true,
    claim: 'On one photo, heavy blur lost the brand; 12% brightness didn’t. A free local sharpness check warns on heavy blur before the call, and also on the 12% dark copy and light blur, which the model read.',
    num: '0.95 → 0.30', what: 'brand confidence, sharp vs heavily blurred (“Unknown”, marked not seen); 0.95 at 12% brightness. Asked per field “is this visible?”, the model marked capacity and waterproofing not seen on 3 of 3 photos.',
    n: 'One photo, one call per condition, for blur and darkness (synthetic); three photos for the visible flag.',
    limit: 'One photo, synthetic blur, one call per condition, and an earlier, unsaved run disagreed on the blurred confidence. Only the brand was scored, and there the model did lower its confidence (0.95 → 0.30); whether it does on other fields wasn’t measured. The sharpness floor (200) is a default placeholder; the repo does not record how it was chosen.',
    note: '2026-08-11-blur-not-darkness', system: 'listing-lens',
  },
  {
    id: 'f-confidence', topic: 'A small model’s own confidence', kind: 'measured', fig: true,
    claim: 'A small local model’s own confidence could do the refusing: keeping the messages it is sure of and passing the rest to the cloud scores level with cloud-only.',
    num: '68%', what: 'of messages that would stay local at 0.8 confidence, 96.1% of them with both calls right. Combined 0.897, against 0.877 cloud-only.',
    n: '300 Banking77 messages, one dataset.',
    limit: 'The 0.8 threshold was chosen on the same 300 messages it was scored on, and the 2-point gap is 6 messages: parity, not a win. Scored offline from two result files; the hand-off isn’t built.',
    note: '2026-10-30-local-confidence-gate', system: 'decision-gate',
  },
  {
    id: 'f-absence', topic: 'An empty frame', kind: 'built',
    claim: '“No” is not “nobody there”: absence needs its own answer.',
    num: 'n/a', what: 'a third answer beside yes and no, for a frame a check doesn’t apply to. Without it, a hi-vis check on an empty clip filed a high-severity incident.',
    n: 'Built in the open, not measured.',
    limit: 'One check in one system; I haven’t counted how often a plain yes/no misreads an empty frame.',
    note: '2026-08-01-absence-needs-an-answer', system: 'video-incident-intel',
  },
]

// Five open questions from the systems' own limits.
// `raised` = when the work that raised it happened. Notes point here by `id`.
export const openQuestions = [
  {
    id: 'q-voice', raised: '2026-08-09', status: 'Next',
    q: 'How often does the noise check catch a recording the model gets wrong, on a real human voice, on a real site?',
    why: 'Every test so far used a synthetic voice, and the model was run on one draw of the noise per level.',
    answer: 'Record real people on a real site and run the same sweep on their notes.',
  },
  {
    id: 'q-sharpness', raised: '2026-08-22', status: 'Open',
    q: 'Where should the sharpness floor sit for real phone photos?',
    why: 'At 200 it warns on the dark photo (57.0) and light blur, which the model read correctly, and on a real, usable sample (149.5).',
    answer: 'Real phone photos, sharp and shaken, scored against what the model then gets right.',
  },
  {
    id: 'q-calibration', raised: '2026-10-30', status: 'Starting 16 Nov',
    q: 'Does the decision model’s confidence stay calibrated on messier text, with the threshold picked on held-out messages?',
    why: 'The 0.8 threshold was chosen on the same 300 Banking77 messages it was scored on.',
    answer: 'Re-score with a threshold chosen on held-out messages, then a second dataset: Hinglish, or real tickets.',
  },
  {
    id: 'q-cctv', raised: '2026-08-01', status: 'Open',
    q: 'Is real overnight CCTV closer to the 88% clip or the 10% clip?',
    why: 'I’ve said it looks more like the first; I haven’t measured it. The four clips are synthetic.',
    answer: 'The motion filter run over real overnight footage; the app already reports each user’s own saving, though when more than 400 frames survive the filter, part of it is the frame cap’s.',
  },
  {
    id: 'q-blank-doc', raised: '2026-07-26', status: 'Open',
    q: 'Does a document with no readable text get a confident score?',
    why: 'One did: 4.2 out of 5, auto-approved, until WarehouseOps was changed to flag it for review.',
    answer: 'Scanned and image-only documents run through the scorer, counting how many get a confident score.',
  },
]

export const wrongIf = [
  'If the model’s own flags or stated confidence catch the invented values as well as a check outside it does, the check adds nothing. On the heavily blurred photo, brand confidence fell to 0.30 and the model marked the brand not seen, so this is live.',
  'If thresholds set on one synthetic voice, and a default floor for photos, refuse or flag good real inputs or pass bad ones, a cheap check doesn’t catch it first in practice. So far it has only on my own samples, and for the voice only on the one draw of the noise the model saw, with the cut-off set on that clip.',
  'If, with the threshold chosen on held-out messages, the messages a model keeps are no more accurate than the ones it passes on, its confidence can’t do the refusing.',
  'If a model invents as often on clean inputs as on degraded ones, nothing on the input side can catch it.',
]

// Reading, not run. Nothing here is my measurement.
export const reading = [
  { title: 'Traub et al. 2024', line: 'on selective-prediction metrics: how a model that may abstain should be scored.' },
  { title: 'SURE-Voice (2026)', line: 'on filtering speech evidence before a speech model is called: a front end that decides whether audio holds intelligible speech at all.' },
]

// "By area": every item is one of four honest kinds (the content inventory §4).
//   measured = I ran it; each item says what backs it: a script in the repo, a table in its README, or scripts not yet published
//   work = applied at work (evidence file; nothing reproducible here) · built = found while building an open-source app
//   reading = read, not run
// `num` gets the highlighter only when kind is 'measured'.
export type Kind = 'measured' | 'work' | 'built' | 'reading'
export const KIND: Record<Kind, string> = {
  measured: 'Measured',
  work: 'Applied at work',
  built: 'Built in the open',
  reading: 'Reading, not run',
}
export const KIND_NOTE: Record<Kind, string> = {
  measured: 'I ran it; each item says what backs it: a script in the repo, a table in its README, or scripts not yet published.',
  work: 'Delivered at work; described from my records, with nothing reproducible here.',
  built: 'Found while building an open-source system; a fix, not a study.',
  reading: 'Read about, not run.',
}

type Item = { kind: Kind; claim: string; num?: string; how?: string; limit?: string; href?: string; link?: string }

export const research: { area: string; note?: string; items: Item[] }[] = [
  {
    area: 'Documents & OCR',
    note: 'I haven’t published an OCR benchmark. The document work here is delivery, not a study.',
    items: [
      { kind: 'work', num: 'In production', claim: 'Account-opening automation for a regulated bank: a Textract OCR pipeline with form-type detection, validation, encryption and a downstream push. In production.' },
      { kind: 'work', claim: 'Multilingual document pipelines (OCR, translation, structured extraction) on on-prem and cloud platforms for regulated environments.' },
      { kind: 'work', claim: 'Regulatory dossier automation at UPL with OCR, Azure OpenAI and LangChain.', num: 'USD 23,000 saved' },
      { kind: 'built', claim: 'A document with no readable text scored 4.2/5 and was auto-approved, a false success. WarehouseOps now flags it for review and says why.', limit: 'WarehouseOps reads text PDFs only; it has no OCR.', href: '/work/warehouseops-ai/', link: 'WarehouseOps AI' },
    ],
  },
  {
    area: 'Agentic AI',
    items: [
      { kind: 'work', claim: 'Contributing to Kyndryl’s internal multi-agent platform: orchestration, task planning, pluggable tools.' },
      { kind: 'built', claim: 'A planner over six agents and 19 MCP-style tools. The router matched keywords as substrings and sent stock questions to the document agent; whole-word scoring fixed it.', num: '29 routing tests', limit: 'Guardrails are configured but lightly tested. No agent benchmark yet.', href: '/work/warehouseops-ai/', link: 'WarehouseOps AI' },
      { kind: 'reading', claim: '“The harness is the product, not the model”: skills, agent memory, cost control and guardrails on tool calls, from the October 2026 releases and repos.', limit: 'Vendor and community reports.' },
    ],
  },
  {
    area: 'NLP',
    items: [
      { kind: 'measured', claim: 'Fraud detection and routing on bank-support messages: how well a local 3B model’s probabilities separate fraud, against a cloud model’s stated confidence.', num: 'AUROC 0.971 vs 0.985', how: 'Scripts run on my laptop, not published yet (no repo). Calibration error 0.058 local, 0.032 cloud.', limit: '300 Banking77 messages, one dataset.', href: '/work/decision-gate/', link: 'Decision Gate' },
      { kind: 'work', claim: 'LLM Text-to-SQL at UPL: semantic search, prompt engineering, SQL generation and a summarised answer.' },
      { kind: 'work', claim: 'Vector-space NLP with semantic search in R at HPCL (2021), extended into my TISS dissertation on HR survey analytics.' },
    ],
  },
  {
    area: 'Speech',
    items: [
      { kind: 'measured', claim: 'On one draw of the noise, field extraction from a spoken clip kept all six fields at −5 dB SNR by both scores, got 1 of 6 at −10 dB by a lenient score (0 by the strict one), and returned an empty transcript at −15 dB. At −10 dB it invented rather than errored.', num: '6/6 → 1/6', how: 'Script and saved outputs: `scripts/robustness.py`, in the repo, with a lenient and a strict score per condition.', limit: 'One clip in a synthetic voice, one run per condition; 11 of 13 conditions answered.', href: '/notes/2026-08-09-noise-invents/', link: 'The note' },
      { kind: 'measured', claim: 'A percentile SNR estimate could not tell −5 dB from −10 dB. The share of loudness-envelope energy at the 2–16 Hz syllable rate separated them on one draw of the noise, and not reliably over 20: the check built on it refused 12 at −5 dB and 14 at −10 dB.', how: 'Script: `scripts/robustness.py --gate-spread`; no model call.', limit: 'One synthetic clip. A coarse check, not a boundary between those levels.', href: '/notes/2026-08-09-envelope-gate/', link: 'The note' },
    ],
  },
  {
    area: 'Vision',
    items: [
      { kind: 'measured', claim: 'On one photo, heavy blur lost the brand; 12% brightness didn’t. Brand confidence 0.95 on the original, 0.30 heavily blurred, 0.95 at 12% brightness.', num: '0.95 → 0.30', how: 'Script: `scripts/measure_blur_darkness.py` (six API calls, one per condition; `--local` re-checks the gate with no key).', limit: 'One photo, synthetic blur, one call per condition.', href: '/notes/2026-08-11-blur-not-darkness/', link: 'The note' },
      { kind: 'measured', claim: 'Asked for a visible-in-photo flag per field, the model marked capacity and waterproofing not seen on all three photos. No run without the flag is recorded, so what the flag changes isn’t measured.', num: '3 of 3 photos', how: 'Script: `scripts/measure_extraction_risk.py`.', limit: 'Three photos, one call each; that run’s output wasn’t committed.', href: '/work/listing-lens/', link: 'Listing Lens' },
      { kind: 'measured', claim: 'Sampling plus a local motion filter: the filter’s share of the remaining frames ranged from 10% to 88% by clip.', num: '17 of 1,446 frames sent', how: 'Scripts: `scripts/fetch_sample.py --all` downloads the clips, then `scripts/measure_filter.py` prints the table offline, at the default motion threshold. A later download can return different clips.', limit: 'Four synthetic 30 fps clips, as fetched on 1 Aug 2026.', href: '/notes/2026-08-01-sampling-vs-filter/', link: 'The note' },
    ],
  },
  {
    area: 'Small models, local vs cloud',
    items: [
      { kind: 'measured', claim: 'A 3B decision model on a laptop would answer most messages itself and escalate the rest; combined accuracy 0.897 against 0.877 cloud-only (both calls right).', num: '68% kept local', how: 'Scripts run on my laptop, not published yet (no repo). M1 Pro, 633 ms per message at p50; 96.1% of the kept messages had both calls right.', limit: 'Threshold picked on the same 300 messages; parity, not a win.', href: '/notes/2026-10-30-local-confidence-gate/', link: 'The note' },
      { kind: 'measured', claim: 'Gemini 3.8 Flash on the free tier took 203.8 s for one five-message call; Flash-Lite took 2.5 s.', num: '203.8 s vs 2.5 s', how: 'Scripts run on my laptop, not published yet (no repo).', limit: 'One call each, free tier.', href: '/notes/2026-10-30-free-tier-latency/', link: 'The note' },
      { kind: 'reading', claim: 'Small open models (LFM3-1.7B, Gemma 4 E2B and E4B, Qwen3.5-4B) and one embedding space for text, image, audio and video (EmbeddingGemma 2).', limit: 'Vendor-reported numbers; not run here yet.' },
    ],
  },
]
