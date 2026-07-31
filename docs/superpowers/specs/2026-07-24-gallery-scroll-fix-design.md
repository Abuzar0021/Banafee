# Gallery scroll-release & legibility fix

## Problem

`src/components/ui/3d-gallery-photography.tsx` (the 3D scrolling gallery in the
"Our Footprint" section) has two issues:

1. **Scroll-jacking is permanent.** `handleWheel` calls `event.preventDefault()`
   on every wheel event over the canvas, indefinitely. A visitor scrolling
   down the page must move their mouse off the gallery's bounding box to
   continue scrolling past it — there is no automatic release.
2. **Photos are barely visible.** Each photo is only sharp/fully opaque for
   ~15% of its journey through the depth range (fade-in 0–25%, hold 25–40%,
   fade-out crammed into 40–43%, then blurred/invisible for the remaining
   57%). `maxBlur` is 8.0, which is a heavy blur even during the "visible"
   edges of that window. Separately, the idle autoplay drift
   (`scrollVelocity += 0.3 * delta`) is a hardcoded constant that ignores the
   `speed` prop entirely — tuning `speed` only affects wheel/keyboard-driven
   motion, not autoplay. This is a bug, not intentional.

## Design

### 1. Scroll release after one full pass

Add a `cumulativeDistance` ref inside `GalleryScene`. Each frame, accumulate
`Math.abs(scrollVelocity * delta * 10)` (the same distance formula already
used to advance plane `z`). Once `cumulativeDistance >= depthRange` (one full
revolution of the 50-unit depth range), flip a `scrollComplete` ref to `true`.

`handleWheel` checks `scrollComplete.current` before calling
`preventDefault()`: once complete, wheel events pass through untouched and
the browser scrolls the page normally. Autoplay keeps running in the
background (unaffected), so the gallery still animates ambiently as the
visitor scrolls past — it just stops fighting the scroll.

**Simplification (deliberate, approved by user):** this is a one-way release
for the lifetime of the mounted component. If the visitor scrolls back up
into the gallery later, capture does not re-arm. Re-arming would require
either resetting on intersection-exit or additional state; given this is a
single-page marketing site where re-entering the gallery from above is an
edge case, the simpler one-shot release is preferred (YAGNI).

"One full revolution" is a pragmatic proxy for "the images are completed,"
not a guarantee every unique image has appeared (with 19 images and
`visibleCount=12`, one revolution advances each plane's image index by
`imageAdvance` once, showing most but not necessarily literally all 19
uniques). Exact-uniqueness tracking (a `Set` of shown image indices) was
considered and rejected as unnecessary complexity for a perceptual "have I
seen enough of a loop" signal.

### 2. Legibility & pacing tuning

In `Gallery.tsx`, override `InfiniteGallery`'s defaults (currently applied
implicitly since Gallery.tsx doesn't pass `fadeSettings`/`blurSettings`):

| Setting | Current | New |
|---|---|---|
| `fadeSettings.fadeIn` | `{0.05, 0.25}` | `{0.03, 0.12}` |
| `fadeSettings.fadeOut` | `{0.4, 0.43}` | `{0.55, 0.68}` |
| `blurSettings.blurIn` | `{0.0, 0.1}` | `{0.0, 0.08}` |
| `blurSettings.blurOut` | `{0.9, 1.0}` | `{0.55, 0.7}` |
| `blurSettings.maxBlur` | `8.0` | `3.5` |
| `speed` (Gallery.tsx prop) | `1.1` | `1.4` |

Net effect: the sharp/fully-visible window grows from ~15% to ~43% of each
photo's cycle, and the blur ceiling drops so even the transitional state
isn't as extreme.

In `3d-gallery-photography.tsx`, fix the autoplay bug: change
`scrollVelocity += 0.3 * delta` to `scrollVelocity += 0.3 * speed * delta`,
so the `speed` prop uniformly controls both interactive and idle motion.

## Testing

Manual verification in the browser (dev server):
- Scroll down into the gallery, confirm wheel is captured (page doesn't
  scroll past) initially.
- Continue scrolling/let autoplay run; confirm that after one full
  revolution, wheel events stop being captured and the page scrolls past
  normally.
- Visually confirm photos are sharp and readable for a clearly longer window
  than before, and the overall loop feels a bit faster.
- Confirm `npx tsc --noEmit` and `npx eslint .` stay clean.

## Out of scope

- Re-arming scroll capture on re-entry from below.
- Changing the gallery's core "conveyor belt" positioning algorithm.
- Touch/swipe interaction (unchanged — component has none, autoplay covers
  mobile as before).
