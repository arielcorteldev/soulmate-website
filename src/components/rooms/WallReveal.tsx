/**
 * WallReveal.tsx — the Wall's arrival: the lights go down, then the stage
 * unmasks once as it scrolls in, and the line fades in over it.
 *
 * THE LIGHTS GO DOWN, FOR GOOD: as the room arrives, the page background
 * fades paper → Night (scrubbed) and never fades back. The page ends in
 * the dark, like a screening. It's a background change, not a move inside
 * the room, so it doesn't break "one move per screen": it happens while
 * the heading scrolls in, before the stage opens.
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
 * simply there, and the section's own bg-night gives a hard Night edge
 * instead of the fade.
 */
"use client";

import { useRef, type ReactNode } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { MQ } from "@/lib/motion";

/** When the line starts fading in, in seconds after the stage starts opening. */
const LINE_AT = 0.6;

/** Lag on the scrubbed Night fade. Same as the Interlude's. */
const FADE_LAG = 0.5;

/** Read a palette token from globals.css, so the hex values live in ONE place. */
function token(name: string, fallback: string) {
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return value || fallback;
}

export function WallReveal({ children }: { children: ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(MQ.motion, () => {
        /* ---------- The lights go down ---------- */
        // The section is rendered by RoomSection, outside this component.
        const section = rootRef.current?.closest("section");
        if (section) {
          // Let the body's fade show through the section. matchMedia
          // records this and puts bg-night back if Reduce Motion is
          // switched on.
          gsap.set(section, { backgroundColor: "transparent" });

          // We fade <body>, not the section, for the same reason as the
          // Interlude: layout.tsx gives the body bg-paper, and the body
          // sits behind every room, so the tail of Room IV darkens with it
          // and there's no hard edge.
          //
          // immediateRender: false is essential. The Interlude's fade-OUT
          // tween also animates body's background (night → paper). A fromTo
          // normally paints its START value as soon as it's created, so two
          // of them would fight on page load. With false, this one stays
          // silent until its own scroll range is reached.
          gsap.fromTo(
            document.body,
            { backgroundColor: token("--color-paper", "#f2f1ed") },
            {
              backgroundColor: token("--color-night", "#0f0f0e"),
              ease: "none",
              immediateRender: false,
              // Room top travels from the bottom of the screen to 40% from
              // the top: the heading emerges as the page darkens around it.
              scrollTrigger: { trigger: section, start: "top bottom", end: "top 40%", scrub: FADE_LAG },
            },
          );
          // No fade-out tween on purpose: the page ends on Night.
        }

        /* ---------- The arrival ---------- */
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
