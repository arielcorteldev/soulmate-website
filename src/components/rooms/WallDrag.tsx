"use client";

/**
 * WallDrag.tsx — makes the Wall's canvas draggable.
 *
 * WallRoom (a Server Component) renders the stage, the canvas and all 86
 * prints, and passes them in as `children`. This client component finds
 * the two it needs through data attributes, the same handshake as
 * MovingPicturesPlayer:
 *
 *   data-wall-stage   the window (75svh, overflow hidden) = drag BOUNDS
 *   data-wall-canvas  the big sheet of prints              = drag TARGET
 *
 * How a drag flows:
 *
 *   pointer down on a print ─► Draggable moves the CANVAS (x, y transform)
 *          │                    bounds: the canvas edges may never come
 *          │                    inside the stage, so there's never an
 *          │                    empty Night corner showing
 *          ▼
 *   let go ─► InertiaPlugin keeps it gliding, slowing to a stop at or
 *             before the edge (the "slow and heavy" feel)
 *
 * Why the page still scrolls: Draggable only listens on the canvas, and
 * the stage's overflow-hidden clips the canvas, so only touches INSIDE the
 * stage reach it. A swipe on the Night above or below the stage is a
 * normal page scroll. A mouse wheel is never a drag, so on desktop the
 * wheel always scrolls the page, even over the wall.
 */
import { useRef, type ReactNode } from "react";
import { Draggable, gsap, useGSAP } from "@/lib/gsap";
import { MQ } from "@/lib/motion";

/**
 * How much the canvas resists being pulled past its edge (0 = not at all,
 * 1 = a hard wall). 0.85 lets it give a little, then pull back, so the edge
 * feels like a soft stop and not a bug.
 */
const EDGE_RESISTANCE = 0.85;

export function WallDrag({ children }: { children: ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const root = rootRef.current;
      const stage = root?.querySelector<HTMLElement>("[data-wall-stage]");
      const canvas = root?.querySelector<HTMLElement>("[data-wall-canvas]");
      if (!stage || !canvas) return;

      const mm = gsap.matchMedia();

      // One setup for both cases, told apart by `conditions`. The drag
      // exists either way: under Reduce Motion it's still HER hand moving
      // the wall, not an animation playing at her. Only the glide after
      // letting go (inertia) is motion she didn't make, so that's what
      // Reduce Motion turns off.
      //
      // matchMedia re-runs this if Reduce Motion is toggled while the page
      // is open: the old Draggable is killed (cleanup below) and a new one
      // is made with the right inertia setting.
      mm.add({ reduced: MQ.reduced, motion: MQ.motion }, (context) => {
        const reduced = Boolean(context.conditions?.reduced);

        const [draggable] = Draggable.create(canvas, {
          // Any direction: it's a wall to wander, not a row.
          type: "x,y",
          bounds: stage,
          edgeResistance: EDGE_RESISTANCE,
          inertia: !reduced,
          // Hand cursors on desktop say "this moves" before she tries it.
          cursor: "grab",
          activeCursor: "grabbing",
        });

        // The canvas is sized in vw, so resizing or rotating the phone
        // changes its size, and a spot that was in bounds may not be any
        // more. applyBounds() pulls it back inside.
        const onResize = () => draggable.applyBounds(stage);
        window.addEventListener("resize", onResize);

        // Returned cleanup: runs on unmount and when matchMedia re-runs.
        return () => {
          window.removeEventListener("resize", onResize);
          draggable.kill();
        };
      });

      return () => mm.revert();
    },
    { scope: rootRef },
  );

  return <div ref={rootRef}>{children}</div>;
}
