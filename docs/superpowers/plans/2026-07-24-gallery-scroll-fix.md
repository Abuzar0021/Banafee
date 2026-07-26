# Gallery Scroll-Release & Legibility Fix Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the 3D "Our Footprint" gallery release scroll capture after one full image revolution, and make photos noticeably sharper and longer-visible during that revolution.

**Architecture:** Two independent, additive changes to the existing `InfiniteGallery` component (`src/components/ui/3d-gallery-photography.tsx`) and its caller (`src/components/sections/Gallery.tsx`): (1) a cumulative-distance ref that gates whether `handleWheel` calls `preventDefault()`, and (2) numeric tuning of blur/fade windows and autoplay speed. No new dependencies, no new files.

**Tech Stack:** React 19, Three.js / @react-three/fiber / @react-three/drei, TypeScript (strict).

## Global Constraints

- No test framework exists in this repo (`package.json` has no test script) — verification is `npx tsc --noEmit`, `npx eslint .`, and manual browser check via the dev server, per the spec's Testing section.
- Do not change the plane-positioning/wrapping algorithm, touch/swipe interaction, or add re-arming of scroll capture on re-entry (explicitly out of scope per spec).
- Keep the `speed` prop as the single knob controlling both interactive and idle motion (spec requirement).

---

### Task 1: Fix autoplay speed bug and tune blur/fade legibility

**Files:**
- Modify: `src/components/ui/3d-gallery-photography.tsx:292-295` (autoplay drift)
- Modify: `src/components/sections/Gallery.tsx:21-26` (InfiniteGallery props)

**Interfaces:**
- Consumes: existing `InfiniteGalleryProps` (`fadeSettings`, `blurSettings`, `speed`) — no signature changes.
- Produces: nothing new consumed by Task 2 — fully independent.

- [ ] **Step 1: Fix the autoplay-ignores-speed bug**

In `src/components/ui/3d-gallery-photography.tsx`, find (around line 292):

```tsx
  useFrame((state, delta) => {
    if (autoPlay) {
      setScrollVelocity((prev) => prev + 0.3 * delta);
    }
```

Replace with:

```tsx
  useFrame((state, delta) => {
    if (autoPlay) {
      setScrollVelocity((prev) => prev + 0.3 * speed * delta);
    }
```

- [ ] **Step 2: Pass tuned fade/blur settings and a slightly higher speed from Gallery.tsx**

In `src/components/sections/Gallery.tsx`, find:

```tsx
      <div className="relative mt-4">
        <InfiniteGallery
          images={images}
          speed={1.1}
          visibleCount={12}
          className="h-[60vh] w-full border-y border-gold/15 md:h-[85vh]"
        />
      </div>
```

Replace with:

```tsx
      <div className="relative mt-4">
        <InfiniteGallery
          images={images}
          speed={1.4}
          visibleCount={12}
          fadeSettings={{
            fadeIn: { start: 0.03, end: 0.12 },
            fadeOut: { start: 0.55, end: 0.68 },
          }}
          blurSettings={{
            blurIn: { start: 0.0, end: 0.08 },
            blurOut: { start: 0.55, end: 0.7 },
            maxBlur: 3.5,
          }}
          className="h-[60vh] w-full border-y border-gold/15 md:h-[85vh]"
        />
      </div>
```

- [ ] **Step 3: Typecheck and lint**

Run: `npx tsc --noEmit`
Expected: no output, exit code 0.

Run: `npx eslint src/components/ui/3d-gallery-photography.tsx src/components/sections/Gallery.tsx`
Expected: no output, exit code 0.

- [ ] **Step 4: Manual verification**

Run: `npm run dev`, open the site, scroll to the Gallery section.
Expected: photos are visibly sharp and readable for noticeably longer than before (roughly 40%+ of each photo's time on screen vs. the previous ~15%), and the overall drift feels a bit faster when idle (autoplay).

---

### Task 2: Release scroll capture after one full revolution

**Files:**
- Modify: `src/components/ui/3d-gallery-photography.tsx` (inside `GalleryScene`)

**Interfaces:**
- Consumes: existing `depthRange`, `scrollVelocity` locals — no new props.
- Produces: nothing consumed elsewhere — fully self-contained within `GalleryScene`.

- [ ] **Step 1: Add a `scrollComplete` ref alongside the existing refs**

Find (around line 190, near `lastInteraction`):

```tsx
  const [scrollVelocity, setScrollVelocity] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const lastInteraction = useRef(Date.now());
```

Replace with:

```tsx
  const [scrollVelocity, setScrollVelocity] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const lastInteraction = useRef(Date.now());
  const cumulativeDistance = useRef(0);
  const scrollComplete = useRef(false);
```

- [ ] **Step 2: Accumulate distance each frame and flip `scrollComplete` after one revolution**

In `useFrame`, find (around line 310-311, the start of the per-plane forEach):

```tsx
    planesData.current.forEach((plane, i) => {
      let newZ = plane.z + scrollVelocity * delta * 10;
```

Replace with:

```tsx
    if (!scrollComplete.current) {
      cumulativeDistance.current += Math.abs(scrollVelocity * delta * 10);
      if (cumulativeDistance.current >= depthRange) {
        scrollComplete.current = true;
      }
    }

    planesData.current.forEach((plane, i) => {
      let newZ = plane.z + scrollVelocity * delta * 10;
```

- [ ] **Step 3: Gate `preventDefault()` in the wheel handler on `scrollComplete`**

Find (around line 245-253):

```tsx
  const handleWheel = useCallback(
    (event: WheelEvent) => {
      event.preventDefault();
      setScrollVelocity((prev) => prev + event.deltaY * 0.01 * speed);
      setAutoPlay(false);
      lastInteraction.current = Date.now();
    },
    [speed]
  );
```

Replace with:

```tsx
  const handleWheel = useCallback(
    (event: WheelEvent) => {
      if (scrollComplete.current) return;
      event.preventDefault();
      setScrollVelocity((prev) => prev + event.deltaY * 0.01 * speed);
      setAutoPlay(false);
      lastInteraction.current = Date.now();
    },
    [speed]
  );
```

Note: returning early without calling `preventDefault()` lets the browser's
default wheel behavior (scrolling the page) proceed normally. The `{ passive: false }`
listener option (already set where this handler is attached) still permits
`preventDefault()` to work in the `!scrollComplete.current` case.

- [ ] **Step 4: Typecheck and lint**

Run: `npx tsc --noEmit`
Expected: no output, exit code 0.

Run: `npx eslint src/components/ui/3d-gallery-photography.tsx`
Expected: no output, exit code 0.

- [ ] **Step 5: Manual verification**

Run: `npm run dev`, open the site, scroll into the Gallery section and keep
scrolling (or wait for autoplay to run with the mouse over the canvas).
Expected: initially, scrolling over the gallery does not move the page
(wheel is captured). After roughly one full image revolution (photos have
visibly cycled through once), scrolling over the gallery starts moving the
page normally, without needing to move the mouse off the canvas first.

---

### Task 3: Combined end-to-end verification

**Files:** none (verification only)

**Interfaces:** N/A

- [ ] **Step 1: Full production build**

Run: `npm run build`
Expected: exit code 0, no new warnings beyond the pre-existing multi-lockfile
warning.

- [ ] **Step 2: Browser walkthrough with both fixes active**

Run: `npm run dev`, open the site in a browser.
- Scroll to the Gallery section — confirm photos hold sharp/legible noticeably
  longer than the pre-fix baseline.
- Confirm scroll is captured initially, then releases automatically after
  about one revolution, letting the page continue scrolling to Invest/Contact
  without moving the mouse off the canvas.
- Confirm no console errors (`read_console_messages` or browser devtools).

- [ ] **Step 3: Report results to user**

Summarize what was verified and any deviations from the spec, then stop —
do not commit without explicit user instruction (per repo convention: only
commit when the user asks).
