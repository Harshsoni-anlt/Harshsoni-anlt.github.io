---
order: 3
title: Listing Lens
status: shipped
date: 2026-08-22
kicker: Image
tagline: photo to marketplace listing
ask: Photograph a product and get a marketplace listing in English and Hindi. You define the fields, and each one says whether the photo actually confirms it.
found: "Blur, not darkness, breaks extraction; asked per field, it flags what the photo can’t confirm."
number:
  value: "0.99 → 0.10"
  what: brand confidence, sharp photo vs heavily blurred (brand “Unknown”). At 12% brightness it still read 0.98.
  n: One photo, synthetic blur and darkening.
limit: Blur was tested on one photo, and the sharpness floor (200) is a placeholder from three; by its own numbers it would also refuse the dark photo, which read fine.
stack: [Gemini Flash-Lite, OpenCV, SQLite, FastAPI, React, TypeScript]
repo: Harshsoni-anlt/listing-lens
featured: true
media: { w: 1280, h: 800, small: true, alt: "Listing Lens: a photo of a water bottle, an English and Hindi description, and listing fields each marked confirmed or not confirmed" }
# Bench demo: src/components/fig/ListingLens.astro (docs/BRIEF.md "The real risk is blur", backend/quality.py floor 200).
demo:
  tab: Blurry photo
  prompt: Spoil the photo.
  control: { kind: choice, label: Photo }
  stimulus:
    kind: image
    src: /images/bottle.jpg
    w: 640
    h: 480
    alt: "The measured sample photo: a black Niksun water bottle on a garden ledge."
    credit: "Your browser applies the blur and darkening, as in the measured run. Photo: “Niksun stainless steel water bottle”, Jonathan Schilling, [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Niksun_stainless_steel_water_bottle.jpg), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), resized."
  labels: { metric: Its confidence }
  steps:
    - { label: Original, answer: "Brand: Niksun", verdict: right, metric: "0.99", check: "Sharpness 3,864: lets it through.", checkVerdict: pass }
    - { label: Blurred, name: Heavily blurred, stimulus: { filter: blur(9px) }, answer: "Brand: Unknown", verdict: lowered, metric: "0.10", check: "Sharpness 1.6: refuses it.", checkVerdict: refuse }
    - { label: Dark, name: 12% brightness, stimulus: { filter: brightness(.12) }, answer: "Brand: Niksun", verdict: right, metric: "0.98", check: "Sharpness 56.7: refuses it too, though it read fine.", checkVerdict: strict }
  sample: One photo, synthetic blur and darkening.
  limit: Blur was tested on one photo, and the sharpness floor (200) is a placeholder from three; by its own numbers it would also refuse the dark photo, which read fine.
problem: A small seller has a product and a phone. What they don’t have is twenty minutes per item to write a title, a category and a description, and then a Hindi version for the customers who’ll read it in Hindi.
measured:
  - Before any product code, three Creative Commons photos (a bottle, a backpack, a grinder) went through the live API. Asking for a `visible_in_photo` flag on every field stopped it inventing specs. Capacity and waterproofing came back unconfirmed on all three, and the backpack’s brand came back “Unknown” at 0.10 instead of a guessed name.
  - Then the two ways a rushed phone photo goes wrong, on the bottle. Heavy blur dropped the brand to “Unknown” at 0.10. A photo at 12% brightness still read “Niksun” at 0.98.
  - So the risk is blur, not darkness, and blur is cheap to catch locally. Laplacian-variance sharpness was 3,864 on the original and 1.6 blurred.
decisions:
  - A local gate checks sharpness, not exposure, before a photo is ever sent.
  - One call fills every field and writes both descriptions, about 1,700 tokens per photo.
  - The field list travels with each request, so editing a preset never breaks a listing already made from it.
  - Listings export as CSV, JSON or a webhook.
bug:
  title: The stray zero
  story: Saved listings read “Niksun Black Water Bottle0”. A React condition rendered SQLite’s 0 as text. A screenshot caught it; the test suite didn’t.
limits:
  - Blur and darkness were each tested on one photo, with synthetic blur, not real camera shake.
  - The sharpness floor of 200 is a placeholder from three photos. A real, usable sample photo (the grinder, 149.5) is refused, and the darkened bottle (56.7) would be too.
  - A “confirmed” flag is the model’s own report, not ground truth.
  - One photo per listing, Hindi as the only second language, and a generic export rather than a marketplace format.
open:
  - Calibrate the sharpness floor on real phone photos, both sharp and shaken.
resumeLine: Photo-to-listing tool (English and Hindi) with a per-field visible-in-photo flag. Measured on one photo that blur, not darkness, breaks extraction (brand confidence 0.99 sharp, 0.10 blurred, 0.98 at 12% brightness), and added a local sharpness gate whose floor is a placeholder set from three photos.
---
