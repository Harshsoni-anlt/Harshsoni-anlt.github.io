// The recordings home may play. A recording is the app's own screen, numbers and all, and a system on hold may show no
// figure on hold on home. So a system on hold plays its recording here only once every frame of it has been read for
// such figures (text read from each frame at four a second, tested against HELD in src/lib/site.ts, and every percent
// looked at); one not listed shows its words instead. `cut` names a shorter copy in public/demos/ made for home when the
// full recording shows such a figure, or real makers' names (with `alt` for what is left in it); the full one stays on
// the system's own page.
// `credit` follows the caption: a step the cut leaves out that would change what the clip seems to show, and credits
// for anyone else's work in the frames. `[text](https://…)` in it prints as a link.
// `sha256` holds the bytes that were read, so a re-recorded file fails the HTML check until it is read again.
type Read = { read: string; sha256: { mp4: string; jpg: string }; cut?: string; alt?: string; credit?: string }
export const homeDemos: Record<string, Read> = {
  // The full recording's dashboard and equipment table (3.53 s to 9 s) show real makers' equipment models in the
  // sample data. The cut keeps 0 to 3.5 s and 9 s to the end; its poster is the full recording's own, the start page.
  'warehouseops-ai': {
    read: '2026-12-13', cut: 'warehouseops-ai-home',
    sha256: { mp4: '243692306f6a4be9ac5be83bce9e04215eeefd2dec064b9b7ba45a2df14af6a7', jpg: '80a832751d02b1f5d46aa0972f0da08d16c72a2b91da4c946d12109bfdef4f7a' },
    alt: 'WarehouseOps AI on its synthetic sample data: the start page, equipment telemetry, tasks, safety, analytics, the tools page, the documentation and the CSV import screen',
  },
  'video-incident-intel': { read: '2026-12-13', sha256: { mp4: '4d0f2c98aad72f0c262ba9b474794119f2f8fc3c4a561beeea608b04ed992201', jpg: '85bc75a0ec72245b8c795c8c0cf586e89687a352558a91bde23772b0484fd40b' } },
  // The full recording shows the model's confidence in each field (6.6 s to 12 s), a figure on hold; a dashboard of
  // numbers from model runs; and two lines the product has since withdrawn (on darkness). The cut keeps the upload and
  // the reading (2.40 s to 6.56 s) and the saved listings (12.04 s to 15.04 s): no digit on any frame.
  'listing-lens': {
    read: '2026-12-13', cut: 'listing-lens-home',
    sha256: { mp4: '65525732f149b8103e0b1644d9861266f9dd7c86b1d6146a90c3338872011711', jpg: '34f80e05b0f58cf96524f52b70a19ac61148aa7298dd7dd8d50026cab22262e2' },
    alt: 'Listing Lens: the upload screen, the app reading a photo, then three saved listings, with the values the photos didn’t show marked not confirmed',
    credit: 'It skips the screen where each field is checked before saving. Photos, cropped: [“Niksun stainless steel water bottle”](https://commons.wikimedia.org/wiki/File:Niksun_stainless_steel_water_bottle.jpg) by Jonathan Schilling and [“Backpack small”](https://commons.wikimedia.org/wiki/File:Backpack_small.jpg) by Виктор Пинчук, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).',
  },
}
