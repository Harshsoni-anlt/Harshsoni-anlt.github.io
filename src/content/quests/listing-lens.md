---
order: 3
title: Listing Lens
status: shipped
date: 2026-08-22
kicker: Image
tagline: photo to marketplace listing
ask: Photograph a product and get a marketplace listing in English and Hindi. You define the fields, and each one says whether the model saw it in the photo.
found: "On one photo, heavy blur lost the brand and 12% brightness didn’t; asked per field, the model flags what it couldn’t see in the photo."
number:
  value: "0.95 → 0.30"
  what: brand confidence, sharp photo vs heavy blur (brand “Unknown”, marked not seen). At 12% brightness it read 0.95, unchanged.
  n: One photo, one call per condition, synthetic blur and darkening.
limit: Blur and darkness tested on one photo, one call per condition. The sharpness floor (200) is a default, not calibrated, and the app also warns on the dark copy and light blur that the model read.
stack: [Gemini Flash-Lite, OpenCV, SQLite, FastAPI, React, TypeScript]
repo: Harshsoni-anlt/listing-lens
home:
  line: A product photo becomes a marketplace listing.
  fact: Each field says whether the model saw it in the photo.
hold: true
featured: true
media: { w: 1280, h: 800, small: true, card: { src: "/demos/listing-lens-photo.jpg", w: 756, h: 320, ground: "#F7F2EC" }, alt: "Listing Lens on its sample data: the upload screen, the app reading a photo, then three saved listings, with the values the photos didn’t show marked not confirmed" }
demoCredit: "August 2026 footage, cut in December 2026 to the upload, the app reading the photo and the saved listings. It leaves out the screen between them, where you check and correct each field before saving; that screen also shows the model’s confidence in each field. Photos, cropped to thumbnails: “Niksun stainless steel water bottle”, Jonathan Schilling, [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Niksun_stainless_steel_water_bottle.jpg); “Backpack small”, Виктор Пинчук, [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Backpack_small.jpg); both [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)."
# Bench demo: src/components/fig/ListingLens.astro (Harshsoni-anlt/listing-lens README "Blur and darkness, measured on one photo", docs/blur-darkness-results.txt, backend/quality.py floor 200).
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
    - { label: Original, answer: "Brand: Niksun", verdict: right, metric: "0.95", check: "Sharpness 3,864: passes it with no warning.", checkVerdict: pass }
    - { label: Blurred, name: Heavily blurred, stimulus: { filter: blur(9px) }, answer: "Brand: Unknown", verdict: lowered, metric: "0.30", check: "Sharpness 1.6: warns; you choose whether to send it.", checkVerdict: warn }
    - { label: Dark, name: 12% brightness, stimulus: { filter: brightness(.12) }, answer: "Brand: Niksun", verdict: right, metric: "0.95", check: "Sharpness 57.0: warns too, though it read fine.", checkVerdict: warn }
  sample: One photo, one call per condition, synthetic blur and darkening.
  limit: Blur and darkness tested on one photo, one call per condition. The sharpness floor (200) is a default, not calibrated, and the app also warns on the dark copy and light blur that the model read.
problem: A small seller has a product and a phone. What they don’t have is twenty minutes per item to write a title, a category and a description, and then a Hindi version for the customers who’ll read it in Hindi.
measured:
  - Before any product code, three Creative Commons photos (a bottle, a backpack, a grinder) went through the live API, one call each, with a `visible_in_photo` flag asked for on every field. Capacity and waterproofing were marked not seen on all three, and the backpack’s brand came back “Unknown” instead of a guessed name. No run without the flag is recorded, so what the flag changes is not measured.
  - "Re-measured 10 Dec 2026 with a committed script, on the bottle: heavy blur (sigma 6) dropped the brand to “Unknown” at 0.30, marked not seen; light blur and 12% brightness still read “Niksun” at 0.90 to 0.95. Sharpness was 3,864 on the original and 1.6 heavily blurred; the 12% copy scored 57.0, so the local check warns on it too."
decisions:
  - A local check scores sharpness before a photo is sent, and darkening lowers that score too. Under a default floor it shows a warning with the score and the floor, and “Analyze anyway” sends the photo.
  - One call fills every field and writes both descriptions, about 1,700 to 1,750 tokens on the bottle photo with its field set.
  - The field list travels with each request, so editing a preset never breaks a listing already made from it.
  - Listings export as CSV, JSON or a webhook.
bug:
  title: The stray zero
  story: Saved listings read “Niksun Black Water Bottle0”. A React condition rendered SQLite’s 0 as text. A screenshot caught it; the test suite didn’t.
limits:
  - Blur and darkness were each tested on one photo, with synthetic blur, not real camera shake.
  - The sharpness floor of 200 is a default placeholder; the repo does not record how it was chosen. It also warns on a real, usable sample photo (the grinder, 149.5) and, on the bottle, on the copy at 12% brightness (57.0) and on light blur, both of which the model read correctly.
  - A “confirmed” flag is the model’s own report, not ground truth.
  - One photo per listing, Hindi as the only second language, and a generic export rather than a marketplace format.
open:
  - Calibrate the sharpness floor on real phone photos, both sharp and shaken.
resumeLine: Photo-to-listing tool (English and Hindi) with a per-field visible-in-photo flag. Measured on one photo that heavy blur lost the brand and 12% brightness didn’t (brand confidence 0.95 sharp, 0.30 heavily blurred, 0.95 at 12% brightness). Added a local sharpness check that warns on heavy blur, and also on the 12% copy the model read; its floor is a default placeholder.
---
