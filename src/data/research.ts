// "What I've studied": every item is one of four honest kinds (PORTFOLIO_V6_CONTENT.md §4).
//   measured = I ran it; each item says what backs it: a script in the repo, a table in its README, or scripts not yet published
//   work = applied at work (evidence file; nothing reproducible here) · built = found while building an open-source app
//   reading = read, not run
// `num` gets the highlighter only when kind is 'measured'. `top` marks the one item per area shown on the home page,
// with `short` as its one-line version and `n` as its sample.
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

type Item = {
  kind: Kind; claim: string; num?: string; how?: string; limit?: string; href?: string; link?: string
  top?: boolean; short?: string; n?: string
}

export const research: { area: string; note?: string; items: Item[] }[] = [
  {
    area: 'Documents & OCR',
    note: 'I haven’t published an OCR benchmark. The document work here is delivery, not a study.',
    items: [
      { kind: 'work', top: true, short: 'Textract OCR pipeline for a regulated bank’s account opening', num: 'In production', claim: 'Account-opening automation for a regulated bank: a Textract OCR pipeline with form-type detection, validation, encryption and a downstream push. In production.' },
      { kind: 'work', claim: 'Multilingual document pipelines (OCR, translation, structured extraction) on on-prem and cloud platforms for regulated environments.' },
      { kind: 'work', claim: 'Regulatory dossier automation at UPL with OCR, Azure OpenAI and LangChain.', num: 'USD 23,000 saved' },
      { kind: 'built', claim: 'A document with no readable text scored 4.2/5 and was auto-approved, a false success. WarehouseOps now flags it for review and says why.', limit: 'WarehouseOps reads text PDFs only; it has no OCR.', href: '/work/warehouseops-ai/', link: 'WarehouseOps AI' },
    ],
  },
  {
    area: 'Agentic AI',
    items: [
      { kind: 'work', claim: 'Contributing to Kyndryl’s internal multi-agent platform: orchestration, task planning, pluggable tools.' },
      { kind: 'built', top: true, short: 'A substring router sent stock questions to the document agent; whole-word scoring fixed it', n: 'a count, not a measurement', claim: 'A planner over six agents and 19 MCP tools. The router matched keywords as substrings and sent stock questions to the document agent; whole-word scoring fixed it.', num: '29 regression tests', limit: 'Guardrails are configured but lightly tested. No agent benchmark yet.', href: '/work/warehouseops-ai/', link: 'WarehouseOps AI' },
      { kind: 'reading', claim: '“The harness is the product, not the model”: skills, agent memory, cost control and guardrails on tool calls, from the October 2026 releases and repos.', limit: 'Vendor and community reports.' },
    ],
  },
  {
    area: 'NLP',
    items: [
      { kind: 'measured', top: true, short: 'How well a local 3B model’s probabilities separate fraud, against a cloud model', n: '300 messages, one dataset', claim: 'Fraud detection and routing on bank-support messages: how well a local 3B model’s probabilities separate fraud, against a cloud model’s stated confidence.', num: 'AUROC 0.971 vs 0.985', how: 'Scripts run on my laptop, not published yet (no repo). Calibration error 0.058 local, 0.032 cloud.', limit: '300 Banking77 messages, one dataset.', href: '/work/decision-gate/', link: 'Decision Gate' },
      { kind: 'work', claim: 'LLM Text-to-SQL at UPL: semantic search, prompt engineering, SQL generation and a summarised answer.' },
      { kind: 'work', claim: 'Vector-space NLP with semantic search in R at HPCL (2021), extended into my TISS dissertation on HR survey analytics.' },
    ],
  },
  {
    area: 'Speech',
    items: [
      { kind: 'measured', top: true, short: 'Fields read correctly from a spoken note as noise rises; below −10 dB it invents', n: 'one note, synthetic voice', claim: 'Field extraction from a spoken note holds all six fields down to −5 dB SNR, then gets 1 of 6 at −10 dB and 0 at −15 dB. Below about −10 dB it invents rather than errors.', num: '6/6 at −5 dB', how: 'Script and table: `scripts/robustness.py` re-runs the 10 conditions down to 0 dB; the −5, −10 and −15 dB rows are a README table from an extended run the script doesn’t include yet.', limit: 'One note, synthetic voice, 14 conditions.', href: '/work/fieldnote-voice/', link: 'FieldNote' },
      { kind: 'measured', claim: 'A percentile SNR estimate could not tell −5 dB from −10 dB. The share of loudness-envelope energy at the 2–16 Hz syllable rate could, on the measured conditions.', how: 'Table: the measured values sit in the comments of the repo’s `backend/audio.py`; no script re-derives them.', limit: 'A coarse gate set on a small synthetic set, not a grade.', href: '/work/fieldnote-voice/', link: 'FieldNote' },
    ],
  },
  {
    area: 'Vision',
    items: [
      { kind: 'measured', top: true, short: 'Blur, not darkness, breaks extraction: brand confidence sharp vs heavily blurred', n: 'one photo', claim: 'Blur, not darkness, breaks extraction. Brand confidence 0.99 on a sharp photo, 0.10 heavily blurred, 0.98 at 12% brightness.', num: '0.99 → 0.10', how: 'Table in the repo’s brief; no script re-runs the blur test yet.', limit: 'One photo, synthetic blur.', href: '/work/listing-lens/', link: 'Listing Lens' },
      { kind: 'measured', claim: 'With a visible-in-photo flag per field, capacity and waterproofing came back unconfirmed instead of invented.', num: '3 of 3 photos', how: 'Script: `scripts/measure_extraction_risk.py`.', limit: 'Three photos.', href: '/work/listing-lens/', link: 'Listing Lens' },
      { kind: 'measured', claim: 'Sampling plus a local motion filter: the filter’s share of the remaining frames ranged from 10% to 88% by clip.', num: '17 of 1,446 frames sent', how: 'Table in the README; no script prints it yet. The filter runs locally, so the counts are exact.', limit: 'Four synthetic clips.', href: '/work/video-incident-intel/', link: 'Video Incident Intelligence' },
    ],
  },
  {
    area: 'Small models, local vs cloud',
    items: [
      { kind: 'measured', top: true, short: 'A 3B model on a laptop answers the confident messages itself and escalates the rest', n: '300 messages, threshold picked on them', claim: 'A 3B decision model on a laptop answered most messages itself and escalated the rest; combined accuracy 0.897 against 0.877 cloud-only (both calls right).', num: '68% kept local', how: 'Scripts run on my laptop, not published yet (no repo). M1 Pro, 633 ms per message at p50; 96.1% of the kept messages had both calls right.', limit: 'Threshold picked on the same 300 messages; parity, not a win.', href: '/work/decision-gate/', link: 'Decision Gate' },
      { kind: 'measured', claim: 'Gemini 3.8 Flash on the free tier took 203.8 s for one five-message call; Flash-Lite took 2.5 s.', num: '203.8 s vs 2.5 s', how: 'Scripts run on my laptop, not published yet (no repo).', limit: 'One call each, free tier.', href: '/work/decision-gate/', link: 'Decision Gate' },
      { kind: 'reading', claim: 'Small open models (LFM3-1.7B, Gemma 4 E2B and E4B, Qwen3.5-4B) and one embedding space for text, image, audio and video (EmbeddingGemma 2).', limit: 'Vendor-reported numbers; not run here yet.' },
    ],
  },
]
