---
title: "203.8 seconds for five messages"
workDate: 2026-10-30
writtenDate: 2026-11-15
type: measured
n: "One five-message call per setting; one full run of 12 calls"
status: settled
system: decision-gate
summary: "On the free tier, Gemini 3.8 Flash took 203.8 s for one five-message call against 2.5 s for Flash-Lite, so the stronger model couldn’t be the baseline."
---

On the free tier, one five-message call to Gemini 3.8 Flash took 203.8 seconds at default thinking and 127.3 seconds at low. Gemini 3.5 Flash-Lite answered the same call in 2.5 seconds. A `minimal` setting was rejected as unsupported on that model. I had meant 3.8 Flash to be the decision gate's cloud baseline.

Output was 180 to 300 tokens either way, and the default run reported 355 thinking tokens. That isn't enough work to explain three minutes, so I read the wait as the free-tier queue rather than the model. I can't see the server side to confirm it.

A first full run timed out at 180 seconds on its first 25-message call. A later run at low thinking finished: 12 calls averaging 147 seconds each, from 17 seconds to over 300, with one HTTP 503 and one timeout retried.

As an accuracy ceiling that run scored 0.903 with both calls right. The gate at 0.8, escalating to it instead, would score 0.900, with 68% of messages never sent. Parity again, and the 68% it would keep are answered locally in 633 ms at p50 instead of waiting on the queue.

So Flash-Lite is the baseline.

**Limit.** One call per setting for the timing table, and one full run. All of it is the free tier, on one day.
