---
title: "On one photo, heavy blur lost the brand; 12% brightness didn’t"
workDate: 2026-08-11
writtenDate: 2026-11-15
type: measured
n: "One photo, one call per condition, for blur and darkness (synthetic); three photos for the visible flag"
status: open
question: q-sharpness
system: listing-lens
summary: "Heavy blur took the brand from 0.95 to “Unknown” at 0.30; 12% brightness left it at 0.95. The local sharpness check warns on heavy blur, but also on the dark copy and light blur the model read."
---

**Corrected 10 Dec 2026.** I re-ran the blur and darkness test on the bottle with a committed script on `gemini-3.5-flash-lite`, one call per condition. Brand confidence was 0.95 sharp, 0.30 heavily blurred (“Unknown”, marked not seen) and 0.95 at 12% brightness, and light blur still read the brand. The sharpness of the original and the heavy blur (3,864 and 1.6) reproduced. The dark copy now scores 57.0, below the lightest blur’s 92.0 (sigma 1), so the check does not separate blur from darkness: it flags both. The brand confidences and the dark copy’s sharpness below were not reproduced, and the backpack’s confidence comes from a run whose output wasn’t saved. The floor of 200 is a default; how it was chosen isn’t recorded. Added 13 Dec 2026: no run without the `visible_in_photo` flag is recorded, so what the flag changes isn’t measured. Retitled 13 Dec 2026: the title said heavy blur breaks a photo listing and darkness doesn’t, but that was the model’s reading of one photo, and the app’s sharpness check flags the dark copy too. The app has since changed: under the floor it warns instead of refusing, and you choose whether to send it. The text below is as written on 15 Nov.

Blur broke extraction from a photo and darkness didn't: on one bottle photo, brand confidence fell from 0.99 to 0.10 when blurred and held at 0.98 at 12% brightness. A per-field `visible_in_photo` flag kept capacity and waterproofing unconfirmed on 3 of 3 photos. Both came from three Creative Commons product photos (a bottle, a backpack, a grinder) run through the live model before I wrote Listing Lens, asking it to fill a field list.

Asking for a `visible_in_photo` flag on every field, not just a value, stopped it inventing specs. Capacity and waterproofing, which a photo almost never proves, came back unconfirmed on all three photos. The backpack's brand came back "Unknown" at 0.10 instead of a guessed name.

The two ways a rushed phone photo goes wrong don't hurt equally. On the bottle photo:

- Original: brand "Niksun" at 0.99
- Heavily blurred: brand "Unknown" at 0.10
- 12% brightness: brand "Niksun" at 0.98

Darkness barely moved it. Blur destroyed the brand. On that field the model did lower its confidence; whether it does on the other blurred fields wasn't measured, because only the brand was scored.

Blur is also cheap to catch before the call. Laplacian-variance sharpness was 3,864 on the original, 1.6 blurred and 56.7 dark, so the app's local gate checks sharpness, not exposure.

**Limit.** One photo for blur and darkness, with synthetic Gaussian blur rather than real camera shake. The gate's floor of 200 is a placeholder from these three photos. By its own numbers it would refuse the dark photo, which read fine, and it does refuse a real, usable sample (the grinder, 149.5). The visible flag is the model's own report, not ground truth.
