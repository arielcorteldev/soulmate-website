/**
 * TableTrack.tsx — Room I's scroll choreography (PASS B). The ONLY client
 * component in this room.
 *
 * Why it's split from TableRoom:
 *   TableRoom (Server Component) builds the photos — sizes, scatter — and
 *   passes them in as `children`. They arrive here already rendered as
 *   HTML, so the browser downloads no JavaScript for the images
 *   themselves; it only downloads this small animation hook.
 *
 * Structure (three boxes, each with one job):
 *
 *   root    ← the thing that PINS. No margins/classes on purpose:
 *   │          ScrollTrigger wraps a pinned element in a spacer, and
 *   │          plain boxes pin predictably.
 *   └─ win  ← the "window": bleeds to the screen edges and clips. Under
 *      │       reduced motion it's a native swipe carousel.
 *      └─ row ← the long row of plates. This is what slides (x).
 *
 * Which behaviour runs is decided by gsap.matchMedia with the shared
 * queries in lib/motion.ts:
 *
 *   MQ.motion  → pin `root`, scrub `row` sideways as you scroll down.
 *                Desktop AND iPhone: the phone gets the same move, not a
 *                lighter one (CLAUDE.md, "Same experience, translated to
 *                touch"). It used to only drift in on touch.
 *   MQ.reduced → no branch at all → the static swipe carousel
 *
 *   scroll ↓                         row →
 *   ┌──────────────┐ ── pin starts ──┐
 *   │ [p1][p2][p3… │  1px down       │  the page stands still while
 *   │              │  = 1px sideways │  the row slides the whole way,
 *   └──────────────┘ ── pin ends ────┘  then the page carries on
 *
 * On a phone the row is ~4–5 screens long, so the pin lasts ~4–5 screens:
 * a deliberate exception to the "pins ≤ 1 screen" mobile rule.
 *
 * matchMedia also UNDOES the branch automatically when its query stops
 * matching (toggling Reduce Motion): the pin is removed, inline styles we
 * set (overflow, x) are reverted.
 */
"use client";

import { useRef, type ReactNode } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { MQ } from "@/lib/motion";

/**
 * Scrub lag in seconds: how long the row takes to "catch up" with the
 * scrollbar. 1 = heavy and slightly trailing ("slow and heavy" rule).
 * `true` would lock it 1:1 with no trailing.
 */
const SCRUB_LAG = 1;

/**
 * The row-width guard (bottom of useGSAP) ignores changes smaller than
 * this, in px. Sub-pixel layout shifts can tip the rounded offsetWidth by
 * 1px; re-measuring for that while pinned makes the row jump.
 */
const MIN_WIDTH_CHANGE = 2;

interface TableTrackProps {
  /** Accessible name of the scrollable region, read by screen readers. */
  label: string;
  /** The plates, already rendered by the server. */
  children: ReactNode;
}

export function TableTrack({ label, children }: TableTrackProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const winRef = useRef<HTMLDivElement>(null);
  const rowRef = useRef<HTMLDivElement>(null);

  // useGSAP = useLayoutEffect-style hook that records every tween and
  // ScrollTrigger created inside it, and kills them all on unmount
  // (scope = rootRef limits selector text to this component).
  useGSAP(
    () => {
      const win = winRef.current;
      const row = rowRef.current;
      if (!win || !row) return;

      const mm = gsap.matchMedia();

      /* ---------- Any screen with motion: pin + horizontal scrub ---------- */
      // MQ.motion, not MQ.desktop + MQ.touch: the two would run identical
      // code, and together they cover exactly "motion allowed". One query
      // also means crossing the 768px breakpoint (rotating a tablet)
      // doesn't tear the pin down and rebuild it; the function values
      // below re-measure on refresh instead.
      mm.add(MQ.motion, () => {
        // The row is moved by GSAP now, not by native scrolling. Hiding
        // overflow removes the scrollbar and stops sideways swipes (a
        // trackpad on desktop, her finger on the iPhone) from fighting the
        // animation: scrolling down is the one gesture. matchMedia reverts
        // this inline style if Reduce Motion is turned on.
        gsap.set(win, { overflowX: "hidden" });
        win.scrollLeft = 0;

        /**
         * How far the row must travel: its full width minus the visible
         * window. offsetWidth ignores transforms, so this stays correct
         * even while the row is mid-slide. A function (not a number) so
         * it's re-measured on every refresh (resize, fonts loading…).
         */
        const distance = () => Math.max(0, row.offsetWidth - win.clientWidth);

        gsap.to(row, {
          x: () => -distance(),
          // "none" = linear: the scroll position IS the timeline, so the
          // row moves at constant speed. The heaviness comes from scrub lag.
          ease: "none",
          scrollTrigger: {
            trigger: rootRef.current,
            // Pin when the track's middle meets the screen's middle, so
            // the photos are centred vertically while they slide.
            start: "center center",
            // Pin for exactly as many px of scroll as the row must move:
            // 1px down = 1px sideways. Then unpin and the page continues.
            end: () => `+=${distance()}`,
            pin: true,
            // iOS momentum scrolling can carry the page a few px past the
            // pin's start before ScrollTrigger catches it, which shows as a
            // small jump. anticipatePin applies the pin slightly early
            // (based on scroll speed) so a fast flick lands smoothly.
            anticipatePin: 1,
            scrub: SCRUB_LAG,
            // Re-run the function values above on refresh, so a resized
            // or rotated screen gets a correctly re-measured distance.
            invalidateOnRefresh: true,
          },
        });
      });

      // Reduced motion: deliberately no branch. Nothing runs, so the
      // static swipe carousel below is exactly what she gets.

      /* ---------------- Guard: re-measure when the row changes ---------------- */
      // ScrollTrigger re-measures (refresh) on load and on window resize,
      // but NOT when the row's own content changes. Example: photos added
      // or removed while the page is open (dev hot reload) → the slide
      // distance stays measured for the OLD row → the row overshoots and
      // leaves whitespace. A ResizeObserver watches the row itself and
      // triggers a refresh whenever its width actually changes.
      let lastWidth = row.offsetWidth;
      let frame = 0;
      const observer = new ResizeObserver(() => {
        const width = row.offsetWidth;
        // RO also fires once on observe() and for height-only changes;
        // only a WIDTH change affects the slide distance.
        //
        // And only a REAL one: anything under MIN_WIDTH_CHANGE is rounding
        // noise (a sub-pixel resize tipping offsetWidth by 1px). A refresh
        // mid-pin skips the scrub lag and visibly snaps the row forward, so
        // it must never fire for noise. Real content changes (a photo added
        // or removed) are hundreds of px. lastWidth is NOT updated on
        // noise, so small drifts can't add up unnoticed.
        if (Math.abs(width - lastWidth) < MIN_WIDTH_CHANGE) return;
        lastWidth = width;
        // Batch bursts of changes into one refresh on the next frame:
        // refresh() re-measures every ScrollTrigger on the page, so we
        // don't want to run it several times in a row.
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => ScrollTrigger.refresh());
      });
      observer.observe(row);

      return () => {
        observer.disconnect();
        cancelAnimationFrame(frame);
        mm.revert();
      };
    },
    { scope: rootRef },
  );

  return (
    <div ref={rootRef}>
      {/*
        The window.
        - -mx-4 / md:-mx-20 cancels RoomSection's side padding so the track
          bleeds to the screen edges (plates slide off-screen instead of
          being clipped at a margin).
        - overflow-x-auto + snap-x snap-mandatory: the native swipe
          carousel, which is what Reduce Motion gets. With motion on, the
          pin branch overrides the overflow to hidden while it runs.
        - scroll-px-* makes snapping align plates with the heading's left
          edge, not the screen edge.
        - Scrollbar hidden on phones; thin on desktop for the reduced-
          motion case, where it's the visible affordance for a mouse.
        - role="region" + aria-label + tabIndex={0}: a scrollable box must
          be keyboard-reachable (arrow keys scroll it) and announced.
      */}
      <div
        ref={winRef}
        role="region"
        aria-label={label}
        tabIndex={0}
        className="-mx-4 snap-x snap-mandatory overflow-x-auto scroll-px-4 pb-6 [scrollbar-width:none] md:-mx-20 md:scroll-px-20 md:[scrollbar-width:thin]"
      >
        {/*
          The row.
          - w-max: exactly as wide as its plates, so offsetWidth = the
            row's true length (used for the slide distance).
          - px-*: the side padding lives HERE, inside the row, so it's
            counted in that width — the last plate stops at the same
            margin the first one starts at.
          - items-end: plates rest on a shared "table line"; each plate's
            lift (margin-bottom, set in TableRoom) raises it off that line.
        */}
        <div ref={rowRef} className="flex w-max items-end gap-4 px-4 md:gap-10 md:px-20">
          {children}
        </div>
      </div>
    </div>
  );
}
