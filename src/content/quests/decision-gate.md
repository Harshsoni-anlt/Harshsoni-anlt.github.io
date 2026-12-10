---
order: 5
title: Decision Gate
status: measuring
date: 2026-10-30
kicker: Decisions
tagline: a local model first, the cloud for the hard calls
ask: A small model on the laptop makes the routine calls on a bank support inbox (is this possibly fraud, and which of seven teams owns it) and hands the ones it isn’t sure of to a cloud model.
found: "A 3B model’s own confidence would keep 68% of 300 messages local, at parity with cloud-only."
number:
  value: "68%"
  what: of messages answered locally at 0.8 confidence, 96.1% of them with both calls right (fraud flag and team). Combined 0.897, against 0.877 all-cloud.
  n: 300 Banking77 messages, one dataset.
limit: "The 0.8 threshold was picked on the same 300 messages, and the 2-point gap is 6 messages: parity, with 68% of messages never sent to the cloud, not a win."
home:
  kind: "Measured, not built"
  line: A small local model takes the routine bank support messages.
  fact: The ones it is unsure of go to a cloud model.
hold: true
featured: true
# Bench demo: the eight measured thresholds in src/components/fig/DecisionGate.astro (results/comparison_cloud_flashlite.json
# → "gate", n = 300, cloud-only 0.877). Counts are the figure's own rounding: kept = round(share × 300), right = round(acc × kept).
# Every combined score is within 2 points (6 messages) of cloud-only, the gap the limit calls parity, so each step
# reads "level" (or "same" where it is exactly 0.877); the exact figures stay in the answer line.
demo:
  tab: Small model
  prompt: Lower the confidence bar.
  control: { kind: range, label: Threshold, low: keeps more, high: stricter }
  stimulus: { kind: bar, left: kept local, right: sent to the cloud }
  labels: { answer: Combined result, check: The gate, metric: Kept local }
  start: 3
  steps:
    - { label: "0.5", name: Threshold 0.5, stimulus: { split: [286, 14] }, answer: "0.857 both right, against 0.877 cloud-only.", verdict: level, metric: 95%, check: "Keeps 286, both calls right on 247; sends 14 to the cloud.", checkVerdict: route }
    - { label: "0.6", name: Threshold 0.6, stimulus: { split: [262, 38] }, answer: "0.873 both right, against 0.877 cloud-only.", verdict: level, metric: 87%, check: "Keeps 262, both calls right on 235; sends 38 to the cloud.", checkVerdict: route }
    - { label: "0.7", name: Threshold 0.7, stimulus: { split: [240, 60] }, answer: "0.880 both right, against 0.877 cloud-only.", verdict: level, metric: 80%, check: "Keeps 240, both calls right on 221; sends 60 to the cloud.", checkVerdict: route }
    - { label: "0.8", name: Threshold 0.8, stimulus: { split: [204, 96] }, answer: "0.897 both right, against 0.877 cloud-only.", verdict: level, metric: 68%, check: "Keeps 204, both calls right on 196; sends 96 to the cloud.", checkVerdict: route }
    - { label: "0.9", name: Threshold 0.9, stimulus: { split: [136, 164] }, answer: "0.890 both right, against 0.877 cloud-only.", verdict: level, metric: 45%, check: "Keeps 136, both calls right on 133; sends 164 to the cloud.", checkVerdict: route }
    - { label: "0.95", name: Threshold 0.95, stimulus: { split: [75, 225] }, answer: "0.877 both right, the same as cloud-only.", verdict: same, metric: 25%, check: "Keeps 75, both calls right on 72; sends 225 to the cloud.", checkVerdict: route }
    - { label: "0.98", name: Threshold 0.98, stimulus: { split: [1, 299] }, answer: "0.877 both right, the same as cloud-only.", verdict: same, metric: 0.3%, check: "Keeps 1, right on it (n = 1, too few to mean anything); sends 299 to the cloud.", checkVerdict: route }
    - { label: "0.99", name: Threshold 0.99, stimulus: { split: [0, 300] }, answer: "0.877 both right, the same as cloud-only.", verdict: same, metric: 0%, check: Keeps none; every message goes to the cloud., checkVerdict: route }
  sample: 300 Banking77 messages, one dataset.
  limit: "The 0.8 threshold was picked on the same 300 messages, and the 2-point gap is 6 messages: parity, with 68% of messages never sent to the cloud, not a win."
stack: [Liquid d1-3B, transformers on Apple GPU, Gemini Flash-Lite, Python]
problem: Routine yes/no and routing decisions don’t need a frontier model on every message, and some messages shouldn’t leave the machine at all. The test case is a bank support inbox with two decisions per message.
measured:
  - 300 real customer messages from the Banking77 test split, 100 fraud, 100 look-alikes that read like fraud but aren’t (a swallowed card, a pending payment) and 100 others. The local model is Liquid’s d1-3B on an M1 Pro, one forward pass per message, a probability per answer and no generated text. The cloud baseline is Gemini 3.5 Flash-Lite, asked to state its confidence.
  - On its own the cloud model is a little better, fraud accuracy 0.967 against 0.927 and routing 0.883 against 0.873. But the local model’s confidence sorts the messages well. On the 204 it kept at 0.8 it got both calls right on 196, the cloud on 190. On the 96 it passed on, the cloud got 73 and the local model 53.
  - Locally, 633 ms per message at p50 and 719 ms at p95, 7.3 GB of GPU memory, 17 s to load.
decisions:
  - The local model keeps a message only if both of its answers clear the threshold. Everything else goes to the cloud.
  - Flash-Lite is the baseline because Gemini 3.8 Flash on the free tier took 203.8 s for one five-message call, against 2.5 s. A full 3.8 Flash run, as a ceiling, scored 0.903; the gate at 0.8 escalating to it scored 0.900, with 68% of messages never sent.
  - Measurement first, product second. Nothing is built yet.
bug:
  title: The flipped confidence
  story: My comparison script first read Gemini’s stated probability of fraud as its confidence in its own answer, and flipped it. The cloud looked 33% accurate. Checking the raw answers caught it.
limits:
  - One dataset of 300 messages. The +2 points over cloud-only is 6 messages, inside the noise for a set this size.
  - The 0.8 threshold was chosen on the same 300 messages it is scored on. There is no held-out split.
  - The cloud model’s confidence is whatever it states when asked, not a measured probability.
  - The local model needs about 7 GB of memory and 633 ms per message (p50) on an M1 Pro, and has no hosted provider, so it runs locally or self-hosted.
open:
  - Re-run on a second, messier dataset (Hinglish, or real tickets) to check the calibration isn’t specific to Banking77.
  - Then the product, a threshold slider over your own data showing the share kept local, accuracy and calls saved. Planned, not built.
resumeLine: "A local 3B decision model answered 68% of 300 bank-support messages itself, 96.1% with both calls right (fraud flag and team); escalating the rest matched cloud-only accuracy (0.897 vs 0.877). The 0.8 threshold was chosen on the same 300 messages."
---
