---
title: "A percentile SNR couldn’t tell −5 dB from −10 dB; the speech envelope did on one draw, not over 20"
workDate: 2026-08-09
writtenDate: 2026-11-15
type: measured
n: "The sweep’s measured conditions, one synthetic voice"
status: open
question: q-voice
system: fieldnote-voice
summary: "Both levels read near zero on a percentile SNR estimate. The share of loudness-envelope energy at 2–16 Hz separated them on one draw of the noise, and not reliably over 20."
---

**Corrected 10 Dec 2026.** The separation described below held for the one draw of the noise I had measured. Over 20 draws the check refused 12 at −5 dB and 14 at −10 dB, and the modulation index ran from 0.348 to 0.496 at −5 dB and from 0.261 to 0.576 at −10 dB, so the two levels overlap. The check works as a coarse filter, not as a boundary between those levels. The check refuses below 0.455, the cut-off it has used since August. In the 10 Dec re-run, on one noise draw, the −5 dB clip scored 0.475 and passed with a warning, and the −10 dB clip scored 0.4415 and was refused; the repo’s `backend/audio.py` now holds these values. `scripts/robustness.py --gate-spread`, in the repo, re-derives the spread. The 0.470 and 0.452 below come from the August run; they are no longer in the repo and are not re-derived. The text below is as written on 15 Nov.

The boundary FieldNote's gate has to find sits between −5 dB, where all six fields come back right, and −10 dB, where one does. My first gate used a percentile SNR estimate: the quietest fifth of the clip as the noise floor, the loudest fifth as speech. It could not tell those two levels apart. Both landed near zero on its scale.

Speech rises and falls at the syllable rate, roughly 2 to 16 Hz. Broadband noise doesn't. So the second gate measures how much of the loudness envelope's energy sits in that band. On the measured conditions, every one that scored 6 of 6 had a modulation index above 0.470, and every one that degraded was below 0.452.

Silence broke it next. A clean note with 2 seconds of lead-in and 5 seconds of trailing silence, the way a person taps record and later reaches for stop, scored 0.425 and was refused at 99 dB SNR. Silence puts envelope energy below 2 Hz and drags the ratio down. The gate now trims the ends before measuring, and the modulation test only gets a vote when the SNR estimate says there is noise to judge.

**Limit.** A coarse gate set on a small synthetic set; it catches "you can't trust this" and doesn't grade audio. The measured values sit in the comments of the repo's `backend/audio.py`, and no script re-derives them. The gap between 0.452 and 0.470 is narrow, and it was set on the same conditions it separates.
