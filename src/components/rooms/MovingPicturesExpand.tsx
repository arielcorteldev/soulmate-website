/**
 * MovingPicturesExpand.tsx — the Interlude's scroll choreography.
 *
 * Three things: a scroll-scrubbed fade, and two reveals that play once.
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
 * 2. THE HERO EXPANDS: the first clip scrolls in as a small window. Once
 *    it's centred on screen, its frame's clip-path opens to the full
 *    frame ON ITS OWN, in time rather than with scroll:
 *
 *      ┌─────────────┐      ┌─────────────┐
 *      │   ┌─────┐   │      │█████████████│
 *      │   │clip │   │ ───► │█████████████│   inset(34%) → inset(0%)
 *      │   └─────┘   │ 1.6s │█████████████│
 *      └─────────────┘      └─────────────┘
 *     hero centred           full-bleed
 *
 *    No pin: a pin only earns its place when scrolling DRIVES something.
 *    With a timed expand it would just freeze her scroll for a screen.
 *
 *    A uniform inset (the same % on all four sides) shrinks the window
 *    to the frame's own shape, so the small frame is a miniature of the
 *    final picture (a tall one on a phone). clip-path only CROPS: the
 *    video never scales or moves, it's uncovered ("reveal, don't fly").
 *
 * 3. LATER CLIPS UNMASK: every clip after the hero opens once as it
 *    enters, like a blind being raised (the same reveal as Room II's
 *    photos). One move per screen: each clip has its own screen.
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
 * How small the hero starts: the % cropped off EACH side. 34% leaves a
 * window 32% of the frame's width and height (100 − 2 × 34). Tuned down
 * from 28% (a 44% window) after viewing on the iPhone: smaller start,
 * more dramatic open.
 */
const HERO_START_INSET = 34;

/**
 * How long the hero takes to open, in seconds. The top of the 1.2–1.6s
 * "slow and heavy" range: it's the room's big moment, so it gets the
 * longest landing. The ease is the default expo.out from lib/gsap.ts.
 */
const HERO_EXPAND_DURATION = 1.6;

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
      // The hero is marked in MovingPicturesRoom's markup with data
      // attributes, so this file doesn't depend on its class names.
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

        // Out: night → paper as the room's bottom leaves, timed so the last
        // clip is about half off-screen when it starts.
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

        /* ---------------- 2. The hero expands ---------------- */
        if (!stage || !frame) return; // no clips: only the fade runs

        const inset = (pct: number) => `inset(${pct}% ${pct}% ${pct}% ${pct}%)`;

        gsap.fromTo(
          frame,
          // Both ends written out with all four values: GSAP interpolates
          // clip-path by matching numbers pairwise, so the two strings
          // need the same shape.
          //
          // A fromTo paints its START value as soon as it's created, so the
          // hero scrolls in already small, and opens later.
          { clipPath: inset(HERO_START_INSET) },
          {
            clipPath: inset(0),
            // Timed, not scrubbed: the scroll position only decides WHEN it
            // starts. Ease comes from the lib/gsap.ts default (expo.out):
            // a quick opening that settles slowly into full-bleed.
            duration: HERO_EXPAND_DURATION,
            scrollTrigger: {
              trigger: stage,
              // "In frame" = the stage's centre (where the small window
              // sits) reaches the middle of the screen, so the whole
              // opening happens in plain view, not half below the fold.
              start: "center center",
              // Plays once. Scrolling back up doesn't shrink it again,
              // same as the later clips' reveals.
              once: true,
            },
          },
        );
      });

      /* ---------------- 3. Later clips unmask ---------------- */
      // Its own matchMedia branch, outside the hero's: the hero section
      // above returns early when there are no clips, and this must not
      // depend on that. Same query, so it runs and reverts together.
      mm.add(MQ.motion, () => {
        gsap.utils.toArray<HTMLElement>("[data-clip-reveal]").forEach((frame) => {
          // The closed mask (inset 100% from the top) is already in the
          // HTML; opening the top inset to 0 uncovers the clip downwards.
          // Nothing moves: the clip is uncovered where it hangs.
          gsap.to(frame, {
            clipPath: "inset(0% 0% 0% 0%)",
            // duration + ease from lib/gsap.ts defaults (1.4s, expo.out).
            scrollTrigger: {
              trigger: frame,
              // A little above the bottom edge, so she sees it happen.
              start: "top 85%",
              // Plays the first time only. Scrolling back up doesn't
              // re-hide a clip she has already seen.
              once: true,
            },
          });
        });
      });

      return () => mm.revert();
    },
    { scope: rootRef },
  );

  return <div ref={rootRef}>{children}</div>;
}
