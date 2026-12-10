---
title: "Sampling removed 96.5% of frames on 30 fps clips; the filter’s share depends on the footage"
workDate: 2026-08-01
writtenDate: 2026-11-15
type: revision
n: "Four synthetic clips, 1,446 frames"
status: open
question: q-cctv
system: video-incident-intel
summary: "Measured on four synthetic 30 fps clips: sampling at 1 fps removed 96.5%, the motion filter 66% of the rest, from 10% to 88% by clip."
---

**Corrected 10 Dec 2026.** The 96.5% does not hold for every camera. It is what sampling one frame a second removed from these 30 fps clips, and the share changes with the camera’s frame rate. The filter’s figures are at its default motion threshold of 0.02, for the clips as fetched on 1 Aug 2026. Where the note calls measuring free, read: it needed no API calls. After `scripts/fetch_sample.py --all` downloads the clips, `scripts/measure_filter.py` prints the table, in the repo; a later download can return different clips. The app’s dashboard compares the requests your completed runs made with what sending every sampled frame would take, with no frame cap, so when more than 400 frames survive the filter, part of the saving it shows is the cap’s. The text below is as written on 15 Nov.

Two reductions sit between the camera and the model, and they have to be quoted separately.

Sampling 30 fps footage down to 1 fps is arithmetic. On the four clips, 1,446 decoded frames became 50, which is 96.5% fewer, and that holds for any footage.

The motion filter is different. It compares each sampled frame on a 64×64 greyscale copy and drops the ones below a motion threshold, so its saving depends on what the camera sees. Across the four clips it sent 17 of the 50 sampled frames on and removed 66%. Clip by clip it ranged from 10% to 88%:

- Collision: 16 sampled, 2 sent, 88% removed
- Box pickup: 14 sampled, 3 sent, 79% removed
- Fire: 10 sampled, 3 sent, 70% removed
- Near-miss: 10 sampled, 9 sent, 10% removed

The near-miss clip is ten seconds of continuous action with nothing still to drop. The collision clip is a mostly undisturbed aisle.

**What changed.** The first figure I gave for the filter came from the one clip I had measured, which was the worst of the four. Measuring all four cost nothing, because the filter runs locally and makes no API calls. The 66% was later restated as pooled rather than an average; see [two numbers restated](/notes/2026-11-15-two-numbers-restated/).

**Limit.** Four synthetic warehouse clips, 1080p at 30 fps. The counts are a table in the repo's README, and no checked-in script prints it yet. Four clips can't predict anyone else's footage, so the app's dashboard shows each user what the filter saved on their own.
