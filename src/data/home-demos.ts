// The recordings home may play. A recording is the app's own screen, numbers and all, and a system on hold may show no
// figure on hold on home. So a system on hold plays its recording here only once every frame of it has been read for
// such figures (text read from each frame at four a second, tested against HELD in src/lib/site.ts, and every percent
// looked at); one not listed shows its words instead. `cut` names a shorter copy in public/demos/ made for home, when the
// full recording shows such a figure or real makers' names, or to keep home's clip short (with `alt` for what is left in
// it); the full one stays on the system's own page.
// `credit` follows the caption: a step the cut leaves out that would change what the clip seems to show, and credits
// for anyone else's work in the frames. `[text](https://…)` in it prints as a link.
// `sha256` holds the bytes that were read, so a re-recorded file fails the HTML check until it is read again.
type Read = { read: string; sha256: { mp4: string; jpg: string }; cut?: string; alt?: string; credit?: string }
export const homeDemos: Record<string, Read> = {
  // Kept for a shorter clip on home: the cut keeps 0 to 3.5 s and 9 s to the end, leaving out the dashboard and the
  // equipment table. (It was made because those showed makers' models; the sample models are now generic.) Its poster
  // is the full recording's own, the start page.
  'warehouseops-ai': {
    read: '2026-12-13', cut: 'warehouseops-ai-home',
    sha256: { mp4: '928954a14fc323117fb909f0b48fd4c9e430a46e771fbecb33874e1174249ce5', jpg: '732f2fb53ce37e6c2b296f865cf65bdc9bc408b8fba2fb67da4f90e830c904b7' },
    alt: 'WarehouseOps AI on its synthetic sample data: the start page, equipment telemetry, tasks, safety, analytics, the tools page, the documentation and the CSV import screen',
  },
  'video-incident-intel': { read: '2026-12-13', sha256: { mp4: '4d0f2c98aad72f0c262ba9b474794119f2f8fc3c4a561beeea608b04ed992201', jpg: '85bc75a0ec72245b8c795c8c0cf586e89687a352558a91bde23772b0484fd40b' } },
  // The page's recording, re-cut on 13 Dec 2026 to the upload, the reading and the saved listings, has no figure on hold
  // and no withdrawn line; home plays it as it is.
  'listing-lens': {
    read: '2026-12-13',
    sha256: { mp4: 'ab37bbeca589d84964b6377c88d20b345c002f031c4f9faf2fee1033d02f7301', jpg: 'a262c9e6edb588ac8a3f7552090123e529f462025553a5dc84050159b55395e2' },
    credit: 'It skips the screen where each field is checked before saving. Photos, cropped: [“Niksun stainless steel water bottle”](https://commons.wikimedia.org/wiki/File:Niksun_stainless_steel_water_bottle.jpg) by Jonathan Schilling and [“Backpack small”](https://commons.wikimedia.org/wiki/File:Backpack_small.jpg) by Виктор Пинчук, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).',
  },
}
