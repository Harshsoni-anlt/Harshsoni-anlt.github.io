---
title: "At −10 dB it didn’t error, it invented"
workDate: 2026-08-09
writtenDate: 2026-11-15
type: measured
n: "One clip, synthetic voice, one draw of the noise per level"
status: open
question: q-voice
system: fieldnote-voice
summary: "On one draw of the noise all six fields held at −5 dB SNR, by both scores. At −10 dB it got one field of six right by a lenient score, and “aisle four, bay seven” came back as “the hall”."
---

**Corrected 10 Dec 2026.** The August scores below came from one draw of the noise and a scorer that accepted any one matching word, and their outputs weren’t saved. In a saved re-run, scored two ways, the clean clip is 6 of 6 lenient and 5 of 6 strict, 0 dB the same, and −10 dB 1 of 6 lenient and 0 strict. 20 dB and the reverberant room alone got no answer, and the stacked −5 dB condition wasn’t run. At −10 dB the re-run returned “the hall” for “aisle four, bay seven”; the phrase quoted below for −10 dB is from the unsaved run. Over 20 draws of the same noise the check refused 12 at −5 dB, so it doesn’t reliably lean toward letting audio through, and let 6 through at −10 dB, so it has no dB threshold. The model saw one draw. The −5 to −15 dB rows are now in the repo’s script. Added 11 Dec: every value links to the stretch of audio the model says it came from, and each time is the model’s estimate. The text below is as written on 15 Nov.

All six fields came back right down to −5 dB SNR, where the noise is louder than the speech. At −10 dB it got one of six, and at −15 dB none. FieldNote turns a spoken note into the fields you define; I degraded one known note the ways a site does and re-read it each time.

- Clean: 6 of 6
- Pink noise at 20, 10, 5 and 0 dB: 6 of 6 each
- Reverberant room, phone band, clipping: 6 of 6 each
- −5 dB: 6 of 6, and 6 of 6 with everything stacked at −5 dB
- −10 dB: 1 of 6
- −15 dB: 0 of 6

The failure past −5 dB doesn't look like a failure. At −10 dB, "aisle four, bay seven" came back as "apartment 4 day care", stated as confidently as a correct answer.

That changed what the noise check is for. It runs locally, before any API call, and refuses recordings that would collapse (1 of 6 fields or worse). It leans toward letting audio through. Refusing good audio makes the app useless, while a noisy note that passes gets a warning, and every value plays back the stretch of audio it came from.

A separate test found where it slips on language. English words inside Hindi speech are the weak spot: "pallet" was heard as "toilet" until the form carried a site vocabulary.

**Limit.** One note, read by a synthetic voice (macOS `say`), 12 conditions in the README's results table. The repo's script re-runs 10 down to 0 dB; the −5, −10 and −15 dB rows come from an extended run that isn't in the checked-in script. It hasn't been tested on a person on a real site, which is the first [open question](/research/#q-voice).
