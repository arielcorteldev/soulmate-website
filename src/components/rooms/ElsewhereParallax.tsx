/**
 * ElsewhereParallax.tsx — Room II's scroll choreography. The ONLY client
 * component in this room.
 *
 * Like Room III's OrdinaryDaysReveal, it receives the photos already rendered by the
 * server (ElsewhereRoom) as `children`, and only adds motion on top. It
 * finds what to move by the data attributes ElsewhereRoom put in the HTML:
 *
 *   wrapper (this component's div, full-bleed)
 *   ├─ (sticky track)
 *   │  └─ [data-elsewhere-backdrop]  the place-name line → drifts LEFT (x)
 *   └─ grid
 *      └─ [data-depth="0|1|2"]       each photo's frame  → rises (y), speed by depth
 *         └─ [data-elsewhere-reveal] its inner frame     → unmasked once (clip-path)
 *
 * Three moves, but still "one move per screen": the room never pins, and
 * the reveal is over in 1.4s the moment a photo arrives. What she feels
 * while scrolling is the parallax alone.
 *
 * Which behaviour runs is decided by gsap.matchMedia with the shared
 * queries in lib/motion.ts:
 *
 *   MQ.desktop → full parallax (strength 1)
 *   MQ.touch   → the same, at PARALLAX_STRENGTH.touch (≈40%, mobile rule)
 *   MQ.reduced → no branch → static collage, every photo visible
 *
 * matchMedia undoes everything a branch did when its query stops matching
 * (resize, rotate, toggling Reduce Motion), including the inline styles.
 */
"use client";

import { useRef, type ReactNode } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { MQ, PARALLAX_STRENGTH } from "@/lib/motion";

/**
 * How far each depth travels, as a share of the screen's height, in EACH
 * direction (so the total trip is double this). Index = data-depth.
 *
 *   depth 0 (back)  ±4%   barely moves: far away
 *   depth 1 (mid)   ±12%
 *   depth 2 (front) ±22%  moves most: close to her
 *
 * Why screen height, not yPercent (a % of the photo's own height):
 * the back photos are the BIGGEST, so a % of their own height would make
 * them travel more than the small front ones, which is backwards. A share
 * of the screen gives every depth the same yardstick.
 */
const DEPTH_TRAVEL = [0.04, 0.12, 0.22] as const;

/** Scrub lag in seconds: the trailing "slow and heavy" feel, as in Room I. */
const SCRUB_LAG = 1;

interface ElsewhereParallaxProps {
  /** Classes for the wrapper (full-bleed + overflow clip), set by the room. */
  className?: string;
  /** The backdrop line and the photo grid, already rendered by the server. */
  children: ReactNode;
}

export function ElsewhereParallax({ className = "", children }: ElsewhereParallaxProps) {
  const rootRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root) return;

      const mm = gsap.matchMedia();

      // One setup for both desktop and touch: they differ only in strength.
      // gsap.matchMedia accepts an object of named queries and tells the
      // setup function which one matched (context.conditions). The two
      // queries never match at the same time, so exactly one is true.
      mm.add({ desktop: MQ.desktop, touch: MQ.touch }, (context) => {
        const strength = context.conditions?.desktop
          ? PARALLAX_STRENGTH.desktop
          : PARALLAX_STRENGTH.touch;

        /* ---------------- 1. Parallax: photos rise at 3 speeds ---------------- */
        // gsap.utils.toArray + a scoped selector string: only elements
        // inside this room (useGSAP's scope), never another room's.
        gsap.utils.toArray<HTMLElement>("[data-depth]").forEach((frame) => {
          const depth = Number(frame.dataset.depth) as 0 | 1 | 2;
          // A function, so it's re-measured on every refresh (resize,
          // rotation) together with invalidateOnRefresh below.
          const travel = () => window.innerHeight * DEPTH_TRAVEL[depth] * strength;

          // From +travel (lower) to -travel (higher) while the photo crosses
          // the screen. Symmetric on purpose: at the MIDDLE of its trip,
          // when the photo is centred on screen, its offset is 0. So the
          // composition from ElsewhereRoom's SLOTS (who overlaps whom) is
          // exactly what she sees at the moment she's looking at it.
          gsap.fromTo(
            frame,
            { y: () => travel() },
            {
              y: () => -travel(),
              // Linear: scroll position IS the timeline; heaviness comes
              // from the scrub lag, not the ease.
              ease: "none",
              scrollTrigger: {
                trigger: frame,
                start: "top bottom", // its top peeks in at the bottom…
                end: "bottom top", //   …until its bottom leaves at the top
                scrub: SCRUB_LAG,
                invalidateOnRefresh: true,
              },
            },
          );
        });

        /* ---------------- 2. Reveal: each photo unmasks once ---------------- */
        // The starting mask (clip-path: inset(100% 0 0 0), fully closed from
        // the top) is already in the HTML via a motion-safe: class, so no
        // photo flashes before this runs. Here we only open it.
        gsap.utils.toArray<HTMLElement>("[data-elsewhere-reveal]").forEach((frame) => {
          gsap.to(frame, {
            // Opening the TOP inset to 0 uncovers the photo downwards, like a
            // blind being raised. "Reveal, don't fly": nothing moves, the
            // photo is just uncovered where it hangs.
            clipPath: "inset(0% 0% 0% 0%)",
            // duration + ease come from the defaults in lib/gsap.ts
            // (1.4s, expo.out): the "slow and heavy" rule.
            scrollTrigger: {
              trigger: frame,
              start: "top 85%", // a little above the bottom edge, so she sees it happen
              // once: plays the first time and then the trigger removes
              // itself. Scrolling back up doesn't re-hide the photo; once
              // seen, it stays hung.
              once: true,
            },
          });
        });

        /* ---------------- 3. Backdrop: the names drift left ---------------- */
        const backdrop = root.querySelector<HTMLElement>("[data-elsewhere-backdrop]");
        if (backdrop) {
          // How far to drift: the part of the line that doesn't fit on the
          // screen, so EVERY name passes by during the room. If the names
          // happen to fit on one screen, still drift a little (10% of the
          // width), so the line never sits dead still behind moving photos.
          //
          // NOT scaled by `strength`, unlike the parallax: on a phone, 40%
          // of the drift would leave the later names off-screen for good.
          // The drift's job is to show every place; the phone's gentleness
          // comes from the scrub, which ties it 1:1 to her own scrolling.
          const drift = () =>
            Math.max(backdrop.scrollWidth - window.innerWidth, window.innerWidth * 0.1);

          gsap.to(backdrop, {
            x: () => -drift(),
            ease: "none",
            scrollTrigger: {
              // The whole collage, so the drift lasts the room's full pass:
              // starts as the room's top enters, ends as its bottom leaves.
              trigger: root,
              start: "top bottom",
              end: "bottom top",
              scrub: SCRUB_LAG,
              invalidateOnRefresh: true,
            },
          });
        }
      });

      // Reduced motion: deliberately no branch. The motion-safe: mask class
      // doesn't apply either, so every photo is visible and nothing moves.

      return () => mm.revert();
    },
    { scope: rootRef },
  );

  return (
    <div ref={rootRef} className={className}>
      {children}
    </div>
  );
}
