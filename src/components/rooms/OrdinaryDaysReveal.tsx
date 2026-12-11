/**
 * OrdinaryDaysReveal.tsx — Room III's scroll motion: the grid unmasks once,
 * row by row. The room's only client component (until the viewer arrives).
 *
 * Like Room II's ElsewhereParallax, it receives the grid already rendered
 * by the server (OrdinaryDaysRoom) as `children`, and only adds motion on
 * top. It finds what to animate by a data attribute:
 *
 *   wrapper (this component's div)
 *   └─ grid
 *      └─ button (cell)
 *         └─ [data-od-reveal]  the cell's mask → opened once (clip-path)
 *
 * Row by row, with ScrollTrigger.batch:
 *
 *   A normal ScrollTrigger per cell would open the three cells of a row at
 *   the exact same moment, which reads as a block. batch() instead
 *   collects every cell that enters within the same short window (which,
 *   for a grid, is one row) and hands them over together, so we can open
 *   them with a small stagger. A row arrives as a ripple, left to right:
 *
 *     scroll ─► row enters at 85% ─► batch = [cell 1, cell 2, cell 3]
 *               ─► open cell 1, +0.12s cell 2, +0.12s cell 3
 *
 * Which behaviour runs is decided by gsap.matchMedia:
 *
 *   MQ.motion  → the reveal (identical on phone and desktop, so one branch)
 *   MQ.reduced → no branch → the motion-safe: mask class doesn't apply
 *                either, so every photo is simply visible
 *
 * matchMedia undoes everything a branch did when its query stops matching
 * (e.g. toggling Reduce Motion), including the batch's triggers.
 */
"use client";

import { useRef, type ReactNode } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { MQ } from "@/lib/motion";

/**
 * Delay between neighbouring cells in a row, in seconds. Small on purpose:
 * long enough to read as a ripple, short enough that the whole row is
 * open before she scrolls on. The reveal itself is the default 1.4s.
 */
const ROW_STAGGER = 0.12;

interface OrdinaryDaysRevealProps {
  /** Classes for the wrapper, set by the room. */
  className?: string;
  /** The grid of photos, already rendered by the server. */
  children: ReactNode;
}

export function OrdinaryDaysReveal({ className = "", children }: OrdinaryDaysRevealProps) {
  const rootRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(MQ.motion, () => {
        // Scoped selector: useGSAP's scope means this only finds masks
        // inside this room, never another room's.
        const masks = gsap.utils.toArray<HTMLElement>("[data-od-reveal]");

        ScrollTrigger.batch(masks, {
          // A little above the bottom edge, so she sees the row open.
          start: "top 85%",
          // Each cell reveals once, then its trigger removes itself.
          // Scrolling back up doesn't re-hide anything; once seen, it
          // stays hung.
          once: true,
          // `batch` = the cells that entered together (one row, in
          // document order, so the stagger runs left to right).
          onEnter: (batch) =>
            gsap.to(batch, {
              // The closed mask (inset 100% from the top) is already in the
              // HTML. Opening the top inset to 0 uncovers each photo where
              // it hangs, like a blind being raised: "reveal, don't fly".
              clipPath: "inset(0% 0% 0% 0%)",
              stagger: ROW_STAGGER,
              // duration + ease come from the defaults in lib/gsap.ts
              // (1.4s, expo.out): the "slow and heavy" rule.
            }),
        });
      });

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
