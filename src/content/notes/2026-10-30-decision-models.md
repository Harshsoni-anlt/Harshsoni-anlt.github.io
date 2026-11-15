---
title: "Decision models: a probability instead of an answer"
workDate: 2026-10-30
writtenDate: 2026-11-15
type: reading
status: settled
question: q-calibration
system: decision-gate
summary: "Read, not run: small models that return a calibrated probability in one forward pass. One of them I then measured."
---

Read, not run. In an October scan of new releases, the most repeated theme was "decision models": a small model returns a calibrated probability for a yes/no, pick-one or score question in one forward pass, with no output tokens. TypeSafe AI's Jev started the category. OpenAI shipped a Decisions API after it, and Liquid released d1-3B, an open 3B model that fits in 16 GB.

It touched my question because a probability is what makes "abstain and escalate" possible. A threshold needs a number that means what it says.

Everything above is vendor-reported. One part I then ran: d1-3B on my M1 Pro took 633 ms per message at p50, against the 30 ms Liquid quotes on an M5 Pro. Whether its probabilities held up is in [the 300-message measurement](/notes/2026-10-30-local-confidence-gate/).

**Limit.** Vendor-reported claims from one scan of releases. Only d1-3B was run, on one dataset.
