---
title: "The speech envelope told −5 dB from −10 dB; a percentile SNR couldn’t"
workDate: 2026-08-09
writtenDate: 2026-11-15
type: measured
n: "The sweep’s measured conditions, one synthetic voice"
status: open
question: q-voice
system: fieldnote-voice
summary: "Both levels read near zero on a percentile SNR estimate. The share of loudness-envelope energy at 2–16 Hz separated them."
---

The boundary FieldNote's gate has to find sits between −5 dB, where all six fields come back right, and −10 dB, where one does. My first gate used a percentile SNR estimate: the quietest fifth of the clip as the noise floor, the loudest fifth as speech. It could not tell those two levels apart. Both landed near zero on its scale.

Speech rises and falls at the syllable rate, roughly 2 to 16 Hz. Broadband noise doesn't. So the second gate measures how much of the loudness envelope's energy sits in that band. On the measured conditions, every one that scored 6 of 6 had a modulation index above 0.470, and every one that degraded was below 0.452.

Silence broke it next. A clean note with 2 seconds of lead-in and 5 seconds of trailing silence, the way a person taps record and later reaches for stop, scored 0.425 and was refused at 99 dB SNR. Silence puts envelope energy below 2 Hz and drags the ratio down. The gate now trims the ends before measuring, and the modulation test only gets a vote when the SNR estimate says there is noise to judge.

**Limit.** A coarse gate set on a small synthetic set; it catches "you can't trust this" and doesn't grade audio. The measured values sit in the comments of the repo's `backend/audio.py`, and no script re-derives them. The gap between 0.452 and 0.470 is narrow, and it was set on the same conditions it separates.
