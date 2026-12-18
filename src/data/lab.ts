// The interaction lab (/lab/): small working demos of motion and interface ideas collected from short design videos.
// One line per demo; `component` names its file in src/components/lab/. Groups keep the order the ideas came in.
export type Demo = { n: number; slug: string; name: string; caption: string; component: string }
export const groups: { title: string; line: string; demos: Demo[] }[] = [
  { title: 'Principles', line: 'Rules about attention, choice and speed, each shown as something to try.', demos: [
      { n: 1, slug: 'pulse-confirm', name: 'Pulse to confirm', caption: 'The button works for a moment, then one soft ring confirms the save. Press Save.', component: 'PulseConfirm' },
      { n: 2, slug: 'expand-same', name: 'Expand the same element', caption: 'The card grows into its details in place: the same element, a new size. Press Details.', component: 'ExpandSame' },
      { n: 3, slug: 'icon-crossfade', name: 'Crossfade icons with scale and blur', caption: 'The copy icon shrinks and blurs away as a check sharpens in its place. Press the copy button.', component: 'IconCrossfade' },
      { n: 4, slug: 'rubber-band', name: 'Rubber band past the edge', caption: 'Past either end the strip gives less and less, then springs back. Drag it, or use the arrow keys.', component: 'RubberBand' },
      { n: 5, slug: 'mask-reveal', name: 'Reveal with masks, not fades', caption: 'A wipe draws the plate in from one edge; beside it the same plate only fades. Replay runs it again.', component: 'MaskReveal' },
      { n: 6, slug: 'stage-focus', name: 'Stage the focus', caption: 'A dialog scales in while the page behind dims and softens. Press Review draft, then Escape.', component: 'StageFocus' },
      { n: 7, slug: 'use-less-motion', name: 'The more it’s used, the less it should animate', caption: 'The first three presses animate; after that the count changes instantly. Press Like a few times.', component: 'UseLessMotion' },
      { n: 8, slug: 'fitts', name: 'Fitts’s law', caption: 'A small, far target and a large, near one, timed on pointer clicks. Press start, then click the lit one.', component: 'FittsLaw' },
      { n: 9, slug: 'hicks', name: 'Hick’s law', caption: 'The same pick from twelve options, then from the likely three, timed on your own clicks. Press start.', component: 'HicksLaw' },
      { n: 10, slug: 'doherty', name: 'Doherty threshold', caption: 'One waits for a slow reply; the other changes at once and rolls back if it fails. Tick the box to fail one.', component: 'Doherty' },
    ] },
  { title: 'Transitions', line: 'Changes of state that show where things went.', demos: [
      { n: 11, slug: 'theme-wipe', name: 'Dark-mode wipe', caption: 'The other theme spreads from the switch like ink, inside the card only. Press the switch.', component: 'ThemeWipe' },
      { n: 12, slug: 'odometer', name: 'Number odometer', caption: 'Digits roll into place when the value changes. Press Next.', component: 'Odometer' },
      { n: 13, slug: 'text-decode', name: 'Text decode', caption: 'Letters scramble through random glyphs, then settle left to right. Replay runs it again.', component: 'TextDecode' },
      { n: 14, slug: 'drag-lift', name: 'Drag lift', caption: 'A dragged item lifts and the others part to make room. Drag one by its grip, or press Space, then the arrows.', component: 'DragLift' },
      { n: 15, slug: 'avatar-fan', name: 'Avatar fan-out', caption: 'A stack of initials spreads out so each one can be read. Hover, focus or tap it.', component: 'AvatarFan' },
      { n: 16, slug: 'toast-stack', name: 'Toast stack', caption: 'Notifications pile into a neat stack and open into a list on hover. Press Notify.', component: 'ToastStack' },
      { n: 17, slug: 'swipe-row', name: 'Swipe actions', caption: 'Pulling a row left reveals actions that widen with the pull. Drag it, or press More.', component: 'SwipeRow' },
      { n: 18, slug: 'check-draw', name: 'Checkmark draw', caption: 'A circle closes, a tick draws itself, then the word appears. Press Mark done.', component: 'CheckDraw' },
      { n: 19, slug: 'carousel-depth', name: 'Carousel depth', caption: 'Plates sit in depth, the centre one sharp and the others blurred back. Press Next, use arrows, or drag.', component: 'CarouselDepth' },
      { n: 20, slug: 'delete-collapse', name: 'Delete collapse', caption: 'A deleted row folds shut and the list closes the gap. Press Delete, then Undo.', component: 'DeleteCollapse' },
    ] },
  { title: 'Controls', line: 'Buttons, switches and fields that answer the hand.', demos: [
      { n: 21, slug: 'toggle-squash', name: 'Toggle squash', caption: 'The knob stretches as it slides and settles round at the end. Press the switch.', component: 'ToggleSquash' },
      { n: 22, slug: 'hold-confirm', name: 'Hold to confirm', caption: 'A fill grows while you hold and drains if you let go early. Press and hold, or hold Space.', component: 'HoldConfirm' },
      { n: 23, slug: 'magnetic', name: 'Magnetic button', caption: 'The button leans toward a nearby pointer and springs back when it leaves. Needs a mouse; move it close.', component: 'Magnetic' },
      { n: 24, slug: 'tab-pill', name: 'Tab pill glide', caption: 'The pill glides leading edge first, and the trailing edge catches up. Pick a tab or use the arrows.', component: 'TabPill' },
      { n: 25, slug: 'skeleton-handoff', name: 'Skeleton handoff', caption: 'The last pass of the loading shimmer wipes the placeholder away to uncover the real card. Press Load.', component: 'SkeletonHandoff' },
      { n: 26, slug: 'button-progress', name: 'Button to progress', caption: 'The button becomes its own progress bar, then turns back into a button that says Uploaded. Press Upload.', component: 'ButtonProgress' },
      { n: 27, slug: 'origin-menu', name: 'Origin-aware menu', caption: 'One menu, three triggers: it grows out of whichever button opened it. Try each, or use the arrow keys.', component: 'OriginMenu' },
      { n: 28, slug: 'search-expand', name: 'Search expand', caption: 'A search icon unrolls into a field and rolls back when you leave it empty. Press the icon, then Escape.', component: 'SearchExpand' },
      { n: 29, slug: 'velocity-tilt', name: 'Velocity tilt', caption: 'The card leans with the speed of your drag and rights itself when you stop. Drag it, or use arrow keys.', component: 'VelocityTilt' },
      { n: 30, slug: 'liquid-heart', name: 'Liquid heart', caption: 'The heart fills from the bottom like a glass, with a small slosh as it settles. Press it again to empty.', component: 'LiquidHeart' },
    ] },
]
