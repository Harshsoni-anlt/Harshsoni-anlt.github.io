// The recordings home may play. A recording is the app's own screen, numbers and all, and a system on hold may show no
// figure on hold on home. So a system on hold plays its recording here only once every frame of it has been read for
// such figures (text read from each frame at four a second, tested against HELD in src/lib/site.ts, and every percent
// looked at); one not listed shows its words instead. `cut` names a shorter copy in public/demos/ made for home when the
// full recording shows such a figure (with `alt` for what is left in it); the full one stays on the system's own page.
// `sha256` holds the bytes that were read, so a re-recorded file fails the HTML check until it is read again.
type Read = { read: string; sha256: { mp4: string; jpg: string }; cut?: string; alt?: string }
export const homeDemos: Record<string, Read> = {
  'warehouseops-ai': { read: '2026-12-13', sha256: { mp4: 'a3e5c22b90a0b2f29524304b46d04cc5b34ce6efb37a1f414d199081da78acdd', jpg: '80a832751d02b1f5d46aa0972f0da08d16c72a2b91da4c946d12109bfdef4f7a' } },
  'video-incident-intel': { read: '2026-12-13', sha256: { mp4: '4d0f2c98aad72f0c262ba9b474794119f2f8fc3c4a561beeea608b04ed992201', jpg: '85bc75a0ec72245b8c795c8c0cf586e89687a352558a91bde23772b0484fd40b' } },
  // The full recording shows the model's confidence in the bottle's brand (6.6 s to 12 s), a figure on hold. The cut
  // keeps 1 s to 6.56 s and 12.04 s to the end.
  'listing-lens': {
    read: '2026-12-13', cut: 'listing-lens-home',
    sha256: { mp4: '091f2abd6eb47b4474dbb703dbf8cfbaf4d337db2c6c6fe874b34b8651e0b633', jpg: 'f8770bff9faa272f06f58b5b2206228b222b818f2ccc71c9a88a555814c428b1' },
    alt: 'Listing Lens: the start page, a photo being read, the saved listings and their dashboard, and a soft photo refused by the sharpness check before any call to the model',
  },
}
