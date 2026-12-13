// The recordings home may play. A recording is the app's own screen, numbers and all, and a system on hold may show no
// figure on hold on home. So a system on hold plays its recording here only once every frame of it has been read for
// such figures (text read from each frame at four a second, tested against HELD in src/lib/site.ts, and every percent
// looked at); one not listed shows its words instead. `cut` names a shorter copy in public/demos/ made for home when the
// full recording shows such a figure; the full one stays on the system's own page.
export const homeDemos: Record<string, { read: string; cut?: string }> = {
  'warehouseops-ai': { read: '2026-12-13' },
  'video-incident-intel': { read: '2026-12-13' },
  // The full recording shows the model's confidence in the bottle's brand (6.6 s to 12 s), a figure on hold. The cut
  // keeps 1 s to 6.56 s and 12.04 s to the end.
  'listing-lens': { read: '2026-12-13', cut: 'listing-lens-home' },
}
