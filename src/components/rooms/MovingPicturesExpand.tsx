/**
 * MovingPicturesExpand.tsx — the Interlude's scroll choreography.
 *
 * Two things: a scroll-scrubbed fade, and one reveal that plays once.
 *
 * 1. THE LIGHTS GO DOWN: the page background fades paper → Night as the
 *    room arrives, and Night → paper as it leaves.
 *
 *      Elsewhere ─────────┐ body bg: paper ──► night   (room top: bottom → 40%)
 *      Moving Pictures    │ section bg: transparent, so body shows through
 *      Ordinary Days ─────┘ body bg: night ──► paper   (room bottom: 60% → 20%)
 *
 *    We fade <body>, not the section, because the body background sits
 *    behind EVERY room: the tail of the room before (and the head of the
 *    room after) darken with it, so there's no hard edge. While this
 *    runs, the section's own bg-night is set transparent so it doesn't
 *    hide the fade.
 *
 *    Why body and not <html>: layout.tsx gives <body> `bg-paper`, and the
 *    body paints ON TOP of html. Fading html would happen underneath an
 *    opaque paper body, invisible. Our inline style beats the class while
 *    motion runs, and matchMedia's revert hands it back to the class.
 *
 * 2. THE EYES OPEN: the video is Ariel's POV, what he sees when he's
 *    with her, so it opens the way a view does: eyes opening. It scrolls
 *    in fully closed (top and bottom meet in the middle, so only Night
 *    shows). Once it's centred on screen, it parts from the centre line
 *    upward and downward to the full frame ON ITS OWN, in time rather
 *    than with scroll:
 *
 *      ┌─────────┐    ┌─────────┐    ┌─────────┐
 *      │         │    │         │    │█████████│
 *      │         │    │█████████│    │█████████│
 *      │ closed  │ ─► │█████████│ ─► │█████████│
 *      │         │    │█████████│    │█████████│
 *      │         │    │         │    │█████████│
 *      └─────────┘    └─────────┘    └─────────┘
 *     inset(50% 0)       1.6s         inset(0)
 *
 *    Why a slit and not the old small window: the Coda (MessagePlayer)
 *    is also one vertical video that opens by itself, with a uniform
 *    small-window inset. Two rooms with the same move would read as
 *    twins. The slit gives the Interlude its own move, and its own
 *    meaning ("my eyes"), while staying in the same family: clip-path,
 *    plays once, expo.out.
 *
 *    No pin: a pin only earns its place when scrolling DRIVES something.
 *    With a timed open it would just freeze her scroll for a screen.
 *
 *    Only the TOP and BOTTOM insets move; left and right stay 0, so the
 *    band is always the frame's full width. clip-path only CROPS: the
 *    video never scales or moves, it's uncovered ("reveal, don't fly").
 *
 * Same behaviour on desktop and iPhone, so ONE branch: MQ.motion (any
 * device, motion allowed). Reduce Motion gets no branch at all:
 * the static room from MovingPicturesRoom, hard Night edge, full frames.
 */
"use client";

import { useRef, type ReactNode } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { MQ } from "@/lib/motion";

/**
 * How thin the slit starts: the % cropped off the TOP and the BOTTOM.
 * 50% is FULLY CLOSED: top and bottom meet in the middle (100 − 2 × 50
 * = a band 0% tall), like closed eyes. The video scrolls in as Night,
 * and the opening parts it from a single line in the centre.
 *
 * It was 48% (a 4% band, about 35px on an iPhone), but that read as a
 * thin rectangle waiting on screen, not as eyes. Lower than 50 brings
 * a visible band back.
 */
const SLIT_START_INSET = 50;

/**
 * How long the eyes take to open, in seconds. The top of the 1.2–1.6s
 * "slow and heavy" range: it's the room's big moment, so it gets the
 * longest landing. The ease is the default expo.out from lib/gsap.ts:
 * a quick first parting, then a slow settle, which is how eyes open.
 */
const SLIT_OPEN_DURATION = 1.6;

/**
 * The background fade has a little less lag: it's ambient, and trailing
 * too far behind the scroll would leave paper text on a half-dark page.
 */
const FADE_LAG = 0.5;

/** Read a palette token from globals.css, so the hex values live in ONE place. */
function token(name: string, fallback: string) {
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return value || fallback;
}

export function MovingPicturesExpand({ children }: { children: ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const root = rootRef.current;
      // The section is rendered by RoomSection, outside this component;
      // closest() walks up the DOM to find it.
      const section = root?.closest("section");
      // The stage and frame are marked in MovingPicturesRoom's markup with
      // data attributes, so this file doesn't depend on its class names.
      // (They're still called data-hero-*, from when the video was the
      // first "hero" clip of five.)
      const stage = root?.querySelector<HTMLElement>("[data-hero-stage]");
      const frame = root?.querySelector<HTMLElement>("[data-hero-frame]");
      if (!root || !section) return;

      const mm = gsap.matchMedia();

      mm.add(MQ.motion, () => {
        const body = document.body;
        const paper = token("--color-paper", "#f2f1ed");
        const night = token("--color-night", "#0f0f0e");

        /* ---------------- 1. The lights go down ---------------- */
        // Let the body fade show through the section. matchMedia records
        // this and puts bg-night back if motion is switched off.
        gsap.set(section, { backgroundColor: "transparent" });

        // In: paper → night while the room's top travels from the bottom
        // of the screen to 40% from the top. The heading is paper-coloured,
        // so it emerges as the page darkens around it.
        gsap.fromTo(
          body,
          { backgroundColor: paper },
          {
            backgroundColor: night,
            ease: "none",
            scrollTrigger: { trigger: section, start: "top bottom", end: "top 40%", scrub: FADE_LAG },
          },
        );

        // Out: night → paper as the room's bottom leaves, timed so the
        // video is about half off-screen when it starts.
        //
        // immediateRender: false matters here. A fromTo normally paints its
        // START value the moment it's created. Two tweens on the same
        // property would then fight on page load: this one would paint
        // Night over the whole page before she has scrolled at all. With
        // false, it stays silent until its own scroll range is reached.
        gsap.fromTo(
          body,
          { backgroundColor: night },
          {
            backgroundColor: paper,
            ease: "none",
            immediateRender: false,
            scrollTrigger: { trigger: section, start: "bottom 60%", end: "bottom 20%", scrub: FADE_LAG },
          },
        );

        /* ---------------- 2. The eyes open ---------------- */
        if (!stage || !frame) return; // no video: only the fade runs

        // inset(top right bottom left). Top and bottom move together, so
        // the band stays centred and opens symmetrically, like eyelids;
        // left and right are always 0, so it's always full width.
        const slit = (pct: number) => `inset(${pct}% 0% ${pct}% 0%)`;

        gsap.fromTo(
          frame,
          // Both ends written out with all four values: GSAP interpolates
          // clip-path by matching numbers pairwise, so the two strings
          // need the same shape.
          //
          // A fromTo paints its START value as soon as it's created, so the
          // video scrolls in already a slit, and opens later.
          { clipPath: slit(SLIT_START_INSET) },
          {
            clipPath: slit(0),
            // Timed, not scrubbed: the scroll position only decides WHEN it
            // starts. Ease comes from the lib/gsap.ts default (expo.out).
            duration: SLIT_OPEN_DURATION,
            scrollTrigger: {
              trigger: stage,
              // "In frame" = the stage's centre (where the slit sits)
              // reaches the middle of the screen, so the whole opening
              // happens in plain view, not half below the fold.
              start: "center center",
              // Plays once. Scrolling back up doesn't shrink it again:
              // she has already seen it open.
              once: true,
            },
          },
        );
      });

      return () => mm.revert();
    },
    { scope: rootRef },
  );

  return <div ref={rootRef}>{children}</div>;
}
