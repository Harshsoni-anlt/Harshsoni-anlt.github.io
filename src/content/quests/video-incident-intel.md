---
order: 2
title: Video Incident Intelligence
status: shipped
date: 2026-08-01
kicker: Video
tagline: questions over camera footage
ask: Ask camera footage a plain-English question. You write the checks, a question plus the shape of answer you expect, and every answer cites the frame it came from.
found: "On four synthetic 30 fps clips, sampling one frame a second removed 96.5% of frames; the motion filter’s share depends on the footage, 10–⁠88% by clip."
number:
  value: "17 of 1,446"
  what: frames reached the model. Sampling 30 fps clips at 1 fps removed 96.5%, a share that follows from the frame rate; a local motion filter then removed 66% of the rest, 10–⁠88% by clip, at its default threshold.
  n: Four synthetic warehouse clips, 1080p at 30 fps, as fetched on 1 Aug 2026; the counts are a table in the README.
limit: "The filter’s saving depends on the footage: 10% on continuous action, 88% on a mostly still aisle. Four synthetic clips can’t predict yours."
stack: [Gemini Flash-Lite, OpenCV, numpy, SQLite, FastAPI, React, TypeScript]
repo: Harshsoni-anlt/video-incident-intel
featured: true
media: { w: 1280, h: 800, small: true, alt: "Video Incident Intelligence: warehouse footage with flagged moments on a timeline, a plain-English question answered with timestamps, and the evidence frames" }
# Bench demo: the per-clip frame counts in src/components/fig/Video.astro (README "Measured on four sample clips").
# Nothing about answers was measured per clip, so no step carries a verdict.
demo:
  tab: Camera frames
  prompt: Pick a clip.
  control: { kind: choice, label: Clip }
  stimulus: { kind: bar, left: sent to the model, right: dropped by the motion filter }
  labels: { answer: Sent to the model, check: Motion filter, metric: Filter removed }
  steps:
    - { label: Collision, stimulus: { split: [2, 14] }, answer: 2 of 451 frames., metric: 88%, check: Drops 14 of the 16 frames sampled at 1 fps. }
    - { label: Pickup, name: Box pickup, stimulus: { split: [3, 11] }, answer: 3 of 418 frames., metric: 79%, check: Drops 11 of the 14 frames sampled at 1 fps. }
    - { label: Fire, stimulus: { split: [3, 7] }, answer: 3 of 277 frames., metric: 70%, check: Drops 7 of the 10 frames sampled at 1 fps. }
    - { label: Near-miss, stimulus: { split: [9, 1] }, answer: 9 of 300 frames., metric: 10%, check: Drops 1 of the 10 frames sampled at 1 fps. }
  sample: 4 synthetic warehouse clips, 1080p at 30 fps, as fetched on 1 Aug 2026; the counts are a table in the README.
  limit: "The filter’s saving depends on the footage: 10% on continuous action, 88% on a mostly still aisle. Four synthetic clips can’t predict yours."
demoCredit: The footage in the demo is from a public synthetic warehouse dataset, credited in the repo’s README.
problem: Cameras record everything and answer nothing. Footage gets watched once, after something has already gone wrong. Ten hours at 30 fps is 1,080,000 frames; sent 12 to a request, that is 90,000 requests.
measured:
  - I built this one first and measured it afterwards, and my first number was wrong. I said the filter saved almost nothing, because the only clip I had measured was the worst one.
  - Measuring all four needed no API calls, since the filter runs locally, and it split the claim in two. Sampling 30 fps down to 1 fps removed 96.5% of the frames on these clips; that share follows from the frame rate, not from what the camera sees. The motion filter depends on the footage. Across these four clips, at its default threshold, it removed 66% of what was left, from 10% on the near-miss clip to 88% on the collision clip.
decisions:
  - A check is a plain-language question plus an answer shape, yes/no, a count, one of a list or free text. It is not a fixed safety detector.
  - “`n/a`” is its own answer, separate from “no”. Without it, every frame with nothing relevant in it files an incident.
  - Frames go to the model twelve per request, so one analysis run makes at most 34 vision requests, before retries.
  - The dashboard shows the requests your completed runs made next to what sending every sampled frame would take, with no frame cap, so each user sees the saving on their own footage instead of trusting my table. When more than 400 frames survive the filter, part of that gap is the cap’s. A baseline mode re-runs a video without the motion filter, up to the same 400-frame cap.
  - OpenCV brings its own decoders, so there is no ffmpeg to install.
bug:
  title: The confident false alarm
  story: A hi-vis check filed a high-severity incident at 0.95 confidence on a clip with nobody in it. “No” meant nobody was there, which was true and read as a safety failure. Fixed with a distinct `n/a`. It was one of nine bugs on this project, and none was found by reading the code.
limits:
  - It reads frames, not motion. At 1 fps an event shorter than about a second can fall between frames.
  - One analysis run sends at most 400 frames to the model, the 400 with the most motion, so a long quiet stretch can be left out.
  - A vision model is not a safety certification. It miscounts in clutter and is confident when wrong, so every answer sits next to its frame.
  - Confidence is reported by the model. It is a useful sort order, not a calibrated probability.
  - Findings are frame-level, with no bounding boxes. One camera, one user, and answering a question while an analysis runs is slow, because the analysis holds SQLite’s write lock.
open:
  - Fix the slow answers during an analysis (SQLite’s write lock) before it ever serves two people.
resumeLine: "Video Q&A pipeline where users write their own checks and every answer cites its frame. On 4 synthetic 30 fps clips, 1,446 decoded frames became 17 sent to the model: sampling at 1 fps removed 96.5%, a local motion filter 66% of the rest (10–⁠88% by clip)."
---
