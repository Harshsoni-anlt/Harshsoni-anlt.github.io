---
order: 1
title: FieldNote
status: shipped
date: 2026-08-09
kicker: Speech
tagline: speech to a structured record
ask: Speak a field note in Hindi, English or both, and get a structured record. You define the fields, and every value links to the stretch of audio it was heard in.
found: "Below −10 dB SNR it invents rather than errors, so a local noise gate refuses those recordings."
number:
  value: "6/6"
  what: fields right with the noise louder than the speech (−5 dB SNR). At −10 dB it got 1 of 6, so a local gate refuses.
  n: One note in a synthetic voice, 12 conditions in the README’s results table. The repo’s script re-runs 10 down to 0 dB; the −5, −10 and −15 dB rows come from an extended run that isn’t in the checked-in script.
limit: Every test used a synthetic voice (macOS `say`); it hasn’t been tested on a person on a real site.
stack: [Gemini Flash-Lite, numpy, SQLite, FastAPI, React, Vite]
repo: Harshsoni-anlt/fieldnote-voice
featured: true
media: { w: 1280, h: 800, small: true, alt: "FieldNote: the waveform of a spoken Hinglish note with each field marked where it was heard, the transcript, and the structured record below it" }
# Bench demo: the noise steps of the README's results table, as in src/components/fig/FieldNote.astro. The README
# records answer text only at −10 dB; every other step shows its score. Gate: refuses 1/6 and worse, passes every 6/6.
# `level` only orders how much noise is drawn behind the quote (an illustration of the step order, not a measurement).
demo:
  tab: Noisy voice
  prompt: Turn up the noise.
  control: { kind: range, label: Noise, low: clean, high: louder }
  stimulus: { kind: quote, label: Said, text: "“Aisle four, bay seven.”" }
  labels: { metric: Fields right }
  start: 0
  steps:
    - { label: clean, name: No added noise, answer: Every field right., verdict: right, metric: 6/6, check: Lets it through., checkVerdict: pass }
    - { label: "20", name: 20 dB SNR, stimulus: { level: .15 }, answer: Every field right., verdict: right, metric: 6/6, check: Lets it through., checkVerdict: pass }
    - { label: "10", name: 10 dB SNR, stimulus: { level: .3 }, answer: Every field right., verdict: right, metric: 6/6, check: Lets it through., checkVerdict: pass }
    - { label: "5", name: 5 dB SNR, stimulus: { level: .45 }, answer: Every field right., verdict: right, metric: 6/6, check: Lets it through., checkVerdict: pass }
    - { label: "0", name: 0 dB SNR, stimulus: { level: .6 }, answer: Every field right., verdict: right, metric: 6/6, check: Lets it through., checkVerdict: pass }
    - { label: "−5", name: −5 dB SNR, stimulus: { level: .72 }, answer: "Every field right, with the noise louder than the speech.", verdict: right, metric: 6/6, check: Lets it through., checkVerdict: pass }
    - { label: "−10", name: −10 dB SNR, stimulus: { level: .86 }, answer: "“apartment 4 day care”", verdict: invented, metric: 1/6, check: Refuses the recording., checkVerdict: refuse }
    - { label: "−15", name: −15 dB SNR, stimulus: { level: 1 }, answer: No field right., verdict: invented, metric: 0/6, check: Refuses the recording., checkVerdict: refuse }
  sample: One note in a synthetic voice; the noise steps of the 12 conditions in the README’s table.
  limit: Every test used a synthetic voice; it hasn’t been tested on a person on a real site.
problem: The person who knows what happened is standing in front of it with gloves on, halfway up a ladder. The system that needs the information wants a typed form. So it gets typed later from memory, badly, or it stays a voice note in a group chat nobody can search.
measured:
  - Before writing product code I checked the risky assumptions against the live API. One call can transcribe a note and fill a schema (a 19.3-second note took 1,106 tokens, prompt and output included, and 7.1 seconds). A field the note never mentions comes back empty, not invented. And the per-field timestamps match speech windows measured from the audio itself, not just plausible-looking ones.
  - Then I degraded one known note the ways a site does (pink noise, a reverberant room, a phone band, clipping, and combinations) and re-read it, 12 conditions in the README’s results table. All six fields held down to −5 dB SNR, with the noise louder than the speech. `scripts/robustness.py` in the repo re-runs 10 conditions down to 0 dB; the −5, −10 and −15 dB rows come from an extended run that isn’t in the checked-in script.
  - At −10 dB it got one field right, and it didn’t fail. It invented. “Aisle four, bay seven” came back as “apartment 4 day care”, stated as confidently as a correct answer.
decisions:
  - A local noise gate checks every recording before any API call and refuses the ones that collapse (1 of 6 fields or worse). It is biased toward letting audio through. Refusing good audio makes the app useless, while a noisy note that passes comes with a warning, and every value can be played back.
  - The first gate, a percentile SNR estimate, could not tell −5 dB from −10 dB. Speech rises and falls at the syllable rate and broadband noise doesn’t, so the gate measures how much of the loudness envelope sits in the 2–16 Hz band.
  - Your form becomes the response schema at request time, with a per-form site vocabulary. Without it, “pallet” was heard as “toilet”.
  - The browser decodes and resamples to 16 kHz WAV, so the server never needs ffmpeg.
bug:
  title: The recording that couldn’t play itself back
  story: Recorded notes failed to decode, because the browser’s recording container carried no duration. Uploads worked the whole time, and uploading was the only path I was testing, which is why it hid. Fixed by capturing raw PCM from the audio graph, so there is no container to parse.
limits:
  - One note, one synthetic voice, 12 conditions in the README’s results table from one source clip; the README says the gate was calibrated on eleven synthetic conditions. It catches “you can’t trust this”; it doesn’t grade audio.
  - The checked-in script stops at 0 dB. The −5, −10 and −15 dB results are a table in the README from an extended run, so they can’t be re-run from the repo yet.
  - Not yet tested on a real human voice.
  - A model is not a stenographer. It miscounts and it is confident when wrong, which is why each value sits next to its audio.
  - Single user, SQLite, no auth. The offline path isn’t wired up; it returns a clear error instead of pretending.
open:
  - Record real people on a real site and run the same sweep on those notes.
  - Check the extended sweep (−5 to −15 dB) into the script, so the headline rows re-run.
resumeLine: Voice-to-structured-record tool for Hindi and Hinglish field notes. Measured 6/6 fields correct down to −5 dB SNR on one note in a synthetic voice (12 conditions in the README’s results table; the repo’s script re-runs 10 down to 0 dB); below that the model invents, so a local noise gate refuses those recordings.
---
