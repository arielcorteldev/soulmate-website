/**
 * OrdinaryDaysReveal.tsx — Room III's only motion: each photo unmasks once.
 * The ONLY client component in this room.
 *
 * Like Room II's ElsewhereParallax, it receives the photos already rendered
 * by the server (OrdinaryDaysRoom) as `children`, and only adds motion on
 * top. It finds what to animate by a data attribute:
 *
 *   wrapper (this component's div)
 *   └─ column
 *      └─ [data-od-reveal]  each photo's mask → opened once (clip-path)
 *
 * The reveal loop mirrors ElsewhereParallax's on purpose (same mask, same
 * trigger, same once), so photos in Rooms II and III arrive the same way.
 * It's duplicated rather than imported because ElsewhereParallax also owns
 * parallax and the backdrop drift, which this room must NOT have.
 *
 * Which behaviour runs is decided by gsap.matchMedia:
 *
 *   MQ.motion  → the reveal (identical on phone and desktop, so one branch;
 *                there's no parallax here to scale down for touch)
 *   MQ.reduced → no branch → the motion-safe: mask class doesn't apply
 *                either, so every photo is simply visible
 *
 * matchMedia undoes everything a branch did when its query stops matching
 * (e.g. toggling Reduce Motion), including the inline clip-path.
 */
"use client";

import { useRef, type ReactNode } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { MQ } from "@/lib/motion";

interface OrdinaryDaysRevealProps {
  /** Classes for the wrapper, set by the room. */
  className?: string;
  /** The column of photos, already rendered by the server. */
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
            // The starting mask (clip-path: inset(100% 0 0 0), fully closed
            // from the top) is already in the HTML. Opening the top inset
            // to 0 uncovers the photo where it hangs, like a blind being
            // raised: "reveal, don't fly". Nothing moves.
            clipPath: "inset(0% 0% 0% 0%)",
            // duration + ease come from the defaults in lib/gsap.ts
            // (1.4s, expo.out): the "slow and heavy" rule.
            scrollTrigger: {
              trigger: mask,
              // A little above the bottom edge, so she sees it happen.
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
