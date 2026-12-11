/**
 * OrdinaryDaysReveal.tsx — Room III's scroll motion: each cell unmasks once
 * as it scrolls in. The room's only client component (until the viewer
 * arrives).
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
 * No stagger, on purpose. Cells in one row share the same top edge, so
 * their triggers fire together and the whole row opens at once, as one
 * quiet line. A left-to-right ripple was tried and dropped: the Overture's
 * centre-out cascade already owns that move, and this room should feel
 * plainer than the rooms around it.
 *
 *     scroll ─► row's top edge reaches 85% ─► every cell in it opens together
 *
 * Which behaviour runs is decided by gsap.matchMedia:
 *
 *   MQ.motion  → the reveal (identical on phone and desktop, so one branch)
 *   MQ.reduced → no branch → the motion-safe: mask class doesn't apply
 *                either, so every photo is simply visible
 *
 * matchMedia undoes everything a branch did when its query stops matching
 * (e.g. toggling Reduce Motion), including the triggers.
 */
"use client";

import { useRef, type ReactNode } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { MQ } from "@/lib/motion";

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
        gsap.utils.toArray<HTMLElement>("[data-od-reveal]").forEach((mask) => {
          gsap.to(mask, {
            // The closed mask (inset 100% from the top) is already in the
            // HTML. Opening the top inset to 0 uncovers the photo where it
            // hangs, like a blind being raised: "reveal, don't fly".
            clipPath: "inset(0% 0% 0% 0%)",
            // duration + ease come from the defaults in lib/gsap.ts
            // (1.4s, expo.out): the "slow and heavy" rule.
            scrollTrigger: {
              trigger: mask,
              // A little above the bottom edge, so she sees the row open.
              start: "top 85%",
              // Plays the first time, then the trigger removes itself.
              // Scrolling back up doesn't re-hide the photo; once seen, it
              // stays hung.
              once: true,
            },
          });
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
