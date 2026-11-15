---
title: "A 3B model’s confidence would keep 68% of 300 messages local, at parity"
workDate: 2026-10-30
writtenDate: 2026-11-15
type: measured
n: "300 Banking77 messages, one dataset"
status: open
question: q-calibration
system: decision-gate
summary: "Answering only when its own confidence clears 0.8, a local 3B model would keep 68% of messages and score level with cloud-only: 0.897 against 0.877."
---

If a small local model answers only when its own confidence clears 0.8 and passes the rest to a cloud model, it would keep 68% of 300 bank-support messages and score 0.897 against 0.877 for cloud-only. Each message needs two decisions: is this possibly fraud, and which of seven teams owns it.

The test set is 300 customer messages from the Banking77 test split: 100 fraud, 100 look-alikes that read like fraud but aren't (a swallowed card, a pending payment) and 100 others. The local model is Liquid's d1-3B on an M1 Pro, one forward pass per message, with a probability for each answer and no generated text. The cloud baseline is Gemini 3.5 Flash-Lite, asked to state its confidence.

On its own the cloud model is a little better. It got both calls right on 0.877 of messages; the local model, 0.837.

The gate keeps a message only if both local answers clear 0.8. At that threshold it would keep 204 messages (68%), with both calls right on 196 of them, 96.1%. The cloud got 190 of the same 204. On the 96 it would pass on, the cloud got 73 and the local model 53. Its confidence sorts the messages: it would keep the ones it is good at.

Scored together, the gate would reach 0.897 against 0.877 for cloud-only. That 2-point gap is 6 messages out of 300, inside the noise for a set this size. I read it as parity, with 68% of messages that would never be sent to the cloud.

Where the local model went wrong is readable. The largest group of false fraud alarms was swallowed cards (6): "the ATM ate my card" reads like "I lost my card".

Locally it took 633 ms per message at p50 and 719 ms at p95, with 7.3 GB of GPU memory.

**Limit.** One dataset of 300 messages. Scored offline from two result files; the hand-off isn't built. The 0.8 threshold was chosen on the same 300 messages it was scored on, with no held-out split; a re-score on held-out messages starts 16 Nov. The cloud's confidence is whatever it states when asked, not a measured probability.
