/**
 * WallReveal.tsx — the Wall's one arrival move: the stage unmasks once as
 * it scrolls in, then the line fades in over it.
 *
 * Like OrdinaryDaysReveal, it receives the room already rendered by the
 * server (WallRoom, with WallDrag inside) as `children` and only adds
 * motion on top. It finds what to animate by data attribute:
 *
 *   [data-wall-stage]  the window onto the wall → opened once (clip-path)
 *   [data-wall-line]   "The archive is still open." → faded in (opacity)
 *
 * The timeline, started once when the stage's top reaches 85% down:
 *
 *   0s ──────────── 1.4s        stage: blind raises (inset top 100% → 0)
 *        0.6s ────────── 2.0s   line: opacity 0 → 1
 *
 * The line starts at 0.6s, when most of the wall is already showing, so
 * the photos arrive first and the words settle over them. The two overlap
 * so it reads as ONE arrival, not two separate moves ("one move per
 * screen"). Nothing slides: the wall is uncovered where it hangs, and the
 * line only fades ("reveal, don't fly").
 *
 * Both closed states are already in the server HTML (motion-safe: classes
 * in WallRoom), so nothing flashes before this runs. Reduce Motion: no
 * branch runs and those classes don't apply, so the wall and the line are
 * simply there.
 */
"use client";

import { useRef, type ReactNode } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { MQ } from "@/lib/motion";

/** When the line starts fading in, in seconds after the stage starts opening. */
const LINE_AT = 0.6;

export function WallReveal({ children }: { children: ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(MQ.motion, () => {
        // Scoped by useGSAP: only finds this room's elements.
        const stage = rootRef.current?.querySelector<HTMLElement>("[data-wall-stage]");
        const line = rootRef.current?.querySelector<HTMLElement>("[data-wall-line]");
        if (!stage || !line) return;

        gsap
          .timeline({
            scrollTrigger: {
              trigger: stage,
              // A little above the bottom edge, so she sees it open. Same
              // start as Room III's cells.
              start: "top 85%",
              // Plays the first time, then the trigger removes itself.
              // Scrolling back up doesn't close the wall again.
              once: true,
            },
          })
          // Duration and ease come from lib/gsap.ts (1.4s, expo.out).
          .to(stage, { clipPath: "inset(0% 0% 0% 0%)" })
          // `opacity`, never `autoAlpha`: autoAlpha also sets visibility:
          // hidden, which would drop the line (an h3) from the
          // accessibility tree until it fades in. Same rule as the
          // Overture's names.
          .to(line, { opacity: 1 }, LINE_AT);
      });

      return () => mm.revert();
    },
    { scope: rootRef },
  );

  return <div ref={rootRef}>{children}</div>;
}
