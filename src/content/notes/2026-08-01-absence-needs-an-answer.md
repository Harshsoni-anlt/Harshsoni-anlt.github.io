---
title: "“No” is not “nobody there”"
workDate: 2026-08-01
writtenDate: 2026-11-15
type: built
status: settled
system: video-incident-intel
summary: "A yes/no check over a frame with nothing relevant in it needs a third answer, so `n/a` became one."
---

**Corrected 11 Dec 2026.** In FieldNote, the prompt asks for an empty field rather than a guess, and the app stores any value the model scores at or below a confidence floor as empty. How often a field the note never mentioned still comes back filled hasn’t been counted. In Listing Lens, each field’s flag says whether the model saw it in the photo; it is the model’s own report. The text below is as written on 15 Nov.

A check that answers yes or no needs a third answer for frames it doesn't apply to. In Video Incident Intelligence that answer is `n/a`, and it is kept apart from "no".

The case that forced it was a hi-vis check on a clip with nobody in it. The model answered "no" at 0.95 confidence, which was true. The incident rule read that "no" as "somebody here isn't wearing hi-vis" and filed a high-severity incident about a clip with no people. Every frame with nothing relevant in it would have done the same.

Now a check separates "no, the rule is broken" from "nothing relevant is in this frame", and only the first can file an incident.

A second case had the same shape. The app's sample clip was an abstract test pattern, so checks about people correctly returned zero and the app looked broken. The fix was the same idea in the interface: it now says the pattern contains no people. That one survived a scripted demo, seven takes and three test suites. Ninety seconds of someone else clicking around found it.

Both outputs were correct, and both read as failures. The next two systems carry the same idea. FieldNote returns a field the note never mentioned as empty rather than invented, and Listing Lens flags every field the photo doesn't confirm.

**Limit.** A design rule found while building, not a measurement. I haven't counted how often a plain yes/no misreads an empty frame, or how often `n/a` is itself wrong.
