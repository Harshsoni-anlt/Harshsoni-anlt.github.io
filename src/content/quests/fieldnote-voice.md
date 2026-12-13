---
order: 1
title: FieldNote
status: shipped
date: 2026-08-09
kicker: Speech
tagline: speech to a structured record
ask: Speak a field note in Hindi, English or both, and get a structured record. You define the fields, and every value links to the stretch of audio the model says it came from.
found: "On a clip with heavy noise the model returned a fluent, wrong record instead of an error. A local noise check runs first; whether it refuses a recording at a given noise level depends on the noise."
number:
  value: "6/6 → 1/6"
  what: "fields right at −5 dB SNR, then at −10 dB, by a lenient score on one draw of the noise (strict score: 6/6, then 0/6). Over 20 draws the local check refused 12 at −5 dB and let 6 through at −10 dB, so it has no dB threshold."
  n: "One clip in a synthetic voice, one model run per condition; 11 of 13 conditions answered. The local check was run on 20 draws of the noise per level, with no model call."
limit: Every test used a synthetic voice (macOS `say`); it hasn’t been tested on a person on a real site.
stack: [Gemini Flash-Lite, numpy, SQLite, FastAPI, React, Vite]
repo: Harshsoni-anlt/fieldnote-voice
home:
  line: A spoken field note becomes a structured record.
  fact: Every value links to the audio the model says it came from.
hold: true
featured: true
media: { w: 1280, h: 800, small: true, card: { src: "/demos/fieldnote-voice-wave.jpg", w: 690, h: 124, ground: "#09120F" }, alt: "FieldNote: the waveform of a spoken Hinglish note with each field marked where the model placed it, the transcript, and the structured record below it" }
demoCredit: "The transcript, the values, where in the audio the model placed each field, its confidence in each and the token count all come from one run, on 9 Aug 2026; a new run on the same sample gives its own."
# Bench demo: the noise steps of the repo's sweep (scripts/robustness.py in the repo). Scores are the
# lenient ones, from one draw of the noise; 20 dB got no answer in that run. The check line is the spread over 20
# other draws, so no step asserts one verdict for a level. `level` only orders how much noise is drawn behind the quote.
demo:
  tab: Noisy voice
  prompt: Turn up the noise.
  control: { kind: range, label: Noise, low: clean, high: louder }
  stimulus: { kind: quote, label: Said, text: "“Aisle four, bay seven.”" }
  labels: { metric: "Fields right, lenient score" }
  start: 0
  steps:
    - { label: clean, name: No added noise, answer: "Every field right; one is spelt “isle”.", verdict: right, metric: 6/6, check: Lets this clip through., checkVerdict: pass }
    - { label: "20", name: 20 dB SNR, stimulus: { level: .15 }, answer: "Not measured: the request failed.", metric: "—", check: Refused 0 of 20 noise draws. }
    - { label: "10", name: 10 dB SNR, stimulus: { level: .3 }, answer: Every field right., verdict: right, metric: 6/6, check: Refused 0 of 20 noise draws. }
    - { label: "5", name: 5 dB SNR, stimulus: { level: .45 }, answer: Every field right., verdict: right, metric: 6/6, check: Refused 0 of 20 noise draws. }
    - { label: "0", name: 0 dB SNR, stimulus: { level: .6 }, answer: "Every field right by the lenient score; one carries a misheard word.", verdict: right, metric: 6/6, check: Refused 3 of 20 noise draws. }
    - { label: "−5", name: −5 dB SNR, stimulus: { level: .72 }, answer: "Every field right on this draw, with the noise louder than the speech.", verdict: right, metric: 6/6, check: Refused 12 of 20 noise draws. }
    - { label: "−10", name: −10 dB SNR, stimulus: { level: .86 }, answer: "“Aisle four, bay seven” came back as “the hall”.", verdict: invented, metric: 1/6, check: "Refused 14 of 20 noise draws, let 6 through." }
    - { label: "−15", name: −15 dB SNR, stimulus: { level: 1 }, answer: An empty transcript and six empty fields., metric: 0/6, check: Refused 17 of 20 noise draws. }
  sample: "One clip in a synthetic voice. The model saw one draw of the noise per level; the check was run on 20 draws per level."
  limit: Every test used a synthetic voice; it hasn’t been tested on a person on a real site.
problem: The person who knows what happened is standing in front of it with gloves on, halfway up a ladder. The system that needs the information wants a typed form. So it gets typed later from memory, badly, or it stays a voice note in a group chat nobody can search.
measured:
  - Before writing product code I checked the risky assumptions against the live API. One call can transcribe a note and fill a schema (a 19.3-second note took 1,106 tokens, prompt and output included, and 7.1 seconds). A field the note never mentioned came back empty, at confidence 0. And on one clip, the times the model gave for three fields came within a few hundred milliseconds of speech windows measured from the audio. That was one check, and no script in the repo re-runs it, so each time is the model’s estimate.
  - "Then I degraded one known clip the ways a site does, in a re-run on 10 Dec 2026 (pink noise, a reverberant room, a phone band, clipping, and combinations) and re-read it: 13 conditions, of which 11 answered and two failed with a server error. Each is scored two ways. On the one draw of the noise the model saw, all six fields held with the noise louder than the speech (−5 dB SNR), by both scores. The lenient score accepts “isle” for “aisle”; the strict one doesn’t, and gives 5 of 6 on the clean clip. The sweep and its saved outputs are in the repo (`scripts/robustness.py`)."
  - "At −10 dB it didn’t fail. It invented: a fluent transcript about a damaged tile, with “aisle four, bay seven” as “the hall” and the reference as a different number, returned like any other answer. One field of six was right by the lenient score, none by the strict one. At −15 dB it returned an empty transcript."
decisions:
  - A local noise check runs on every recording before any API call and refuses the ones it scores as unusable. It is meant to lean toward letting audio through, because refusing good audio makes the app useless, while a noisy note that passes comes with a warning and every value can be played back. It does not do that reliably. At −5 dB, where the model’s one run was right, it refused 12 of 20 noise draws.
  - The first gate, a percentile SNR estimate, could not tell −5 dB from −10 dB. Speech rises and falls at the syllable rate and broadband noise doesn’t, so the gate measures how much of the loudness envelope sits in the 2–16 Hz band.
  - Your form becomes the response schema at request time, with a per-form site vocabulary. In one test on a synthetic voice, “pallet” spoken inside a Hindi sentence came back as “toilet” until the site’s words were passed with the audio.
  - The browser decodes and resamples to 16 kHz WAV, so the server never needs ffmpeg.
bug:
  title: The recording that couldn’t play itself back
  story: Recorded notes failed to decode, because the browser’s recording container carried no duration. Uploads worked the whole time, and uploading was the only path I was testing, which is why it hid. Fixed by capturing raw PCM from the audio graph, so there is no container to parse.
limits:
  - One clip, one synthetic voice, one model run per condition on one draw of the noise; 11 of 13 conditions answered. The check is a coarse filter.
  - "The check has no dB threshold. Over 20 draws of the same noise it refused 12 at −5 dB, where the model’s one run was right, and let 6 through at −10 dB, where the model’s one run invented. On the draw the model saw, the check refused the two levels where the model failed and passed the rest, but its cut-off was set on this same clip; on the other draws the model was not run, so how often the check stops a wrong record isn’t known."
  - Not yet tested on a real human voice.
  - A model is not a stenographer. It miscounts and it is confident when wrong, which is why each value sits next to its audio.
  - Single user, SQLite, no auth. The offline path isn’t wired up; it returns a clear error instead of pretending.
open:
  - Record real people on a real site and run the same sweep on those notes.
  - Run the model on all 20 noise draws per level, so the check’s refusals can be set against what the model returned.
resumeLine: Voice-to-structured-record tool for Hindi and Hinglish field notes. On one clip in a synthetic voice it kept all six fields with the noise louder than the speech (one draw of the noise, lenient score); with heavier noise still, it returned a fluent, wrong record. A local noise check refuses recordings it scores as unusable before any API call, though under heavy noise its verdict varies from draw to draw.
---
