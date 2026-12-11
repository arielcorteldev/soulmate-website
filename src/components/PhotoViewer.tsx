/**
 * PhotoViewer.tsx — open a photo full-size, and flip through the rest.
 *
 * Room III (Ordinary Days) is its only user. It lives in components/,
 * not components/rooms/, because it's a self-contained viewer that knows
 * nothing about the room around it (the room hands it photos + an index).
 *
 * It's a CONTROLLED component: the room decides which photo is open
 * (`index`), and the viewer only renders and animates it:
 *
 *   room (client wrapper)                        PhotoViewer
 *   ─────────────────────                        ───────────
 *   tap a cell ─► index = 3, cellSize ────────►  showModal(), mask opens
 *   onNavigate(4) ◄─ swipe / arrow / button ───  wipes photo 4 in
 *   onClose()     ◄─ Close / tap / Escape ─────  mask closes, dialog closes
 *
 * Built on the native <dialog> element, opened with showModal(). That
 * gives us, for free and correctly:
 *   - a focus trap (Tab stays inside the viewer)
 *   - Escape to close (as a `cancel` event, which we animate)
 *   - everything behind it inert (no clicks, no screen reader wandering)
 *   - the top layer: it sits above every room, no z-index wars
 *
 * Motion (one move at a time, "reveal, don't fly"):
 *   open     paper fades in, then the photo unmasks: its clip-path starts
 *            as a cell-sized window in the middle of the photo and opens
 *            to the whole photo. Nothing travels across the screen.
 *   next     the new photo wipes in from the right (prev: from the left).
 *   close    the reverse of open: the window shrinks, the paper fades out.
 *   Reduce Motion: plain opacity fades instead of every mask. Swipe and
 *   the arrows still work, because they're interaction, not animation.
 *
 * Photos carry no text: there is no "3 / 8" counter here on purpose (it
 * would be a number on a photo). The only words are the button labels.
 */
"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, type PointerEvent, type KeyboardEvent } from "react";
import type { DisplayPlate } from "@/content/types";
import { gsap } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/motion";
import { PlateImage } from "@/components/PlateImage";

interface PhotoViewerProps {
  /** Every photo she can flip through, in order. */
  plates: DisplayPlate[];
  /** Which photo is open, or null when the viewer is closed. */
  index: number | null;
  /**
   * The tapped cell's size in px. The opening mask starts as a window this
   * size, so the photo seems to grow out of a thumbnail-sized opening.
   */
  cellSize: { width: number; height: number } | null;
  /** Asked to show another photo (swipe, arrow key, ← → buttons). */
  onNavigate: (index: number) => void;
  /** Called once the closing animation has finished and the dialog is shut. */
  onClose: () => void;
}

/** Fully open mask: nothing clipped. */
const OPEN = "inset(0% 0% 0% 0%)";

/**
 * How far a finger must travel sideways (px) to count as a swipe. Below
 * this, it's a tap. 50px is far enough to ignore a wobbly tap, short
 * enough that a lazy flick still works.
 */
const SWIPE_THRESHOLD = 50;

/** Below this much movement (px), a pointer press counts as a tap. */
const TAP_SLOP = 10;

export function PhotoViewer({ plates, index, cellSize, onNavigate, onClose }: PhotoViewerProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const paperRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);

  // Guards against a second close starting while one is animating (e.g.
  // Escape pressed twice), which would call dialog.close() mid-tween.
  const closingRef = useRef(false);
  // The index we showed last render, so we can tell "opened" from
  // "flipped to another photo".
  const prevIndexRef = useRef<number | null>(null);
  // Which way the last flip went: 1 = next (wipe from the right),
  // -1 = previous (wipe from the left).
  const directionRef = useRef<1 | -1>(1);
  // Where a pointer went down, to tell a swipe from a tap on release.
  const pointerStartRef = useRef<{ x: number; y: number } | null>(null);

  const isOpen = index !== null;
  const plate = index !== null ? plates[index] : null;
  const hasSiblings = plates.length > 1;

  /**
   * The clip-path for "a cell-sized window in the middle of the photo".
   * inset() trims each side of the frame, so trimming half the difference
   * from each side leaves a centred window the size of the tapped cell.
   * Math.max(0, …): if the photo is smaller than the cell on one side
   * (unlikely), don't trim that side at all.
   */
  const cellWindow = useCallback((): string => {
    const frame = frameRef.current;
    if (!frame || !cellSize) return OPEN;
    const box = frame.getBoundingClientRect();
    const x = Math.max(0, (box.width - cellSize.width) / 2);
    const y = Math.max(0, (box.height - cellSize.height) / 2);
    return `inset(${y}px ${x}px ${y}px ${x}px)`;
  }, [cellSize]);

  /* ---------------- Open ---------------- */
  // useLayoutEffect, not useEffect: it runs after React has put the photo
  // in the DOM but BEFORE the browser paints. So we can open the dialog,
  // measure the frame and set the closed mask without one frame of the
  // full photo flashing first.
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!isOpen || !dialog || dialog.open) return;

    dialog.showModal();
    // Lock the page behind. <html> is the scroll container; hiding its
    // overflow stops iOS from scrolling the page under her finger. (On
    // desktop, data-lenis-prevent on the dialog keeps Lenis out too.)
    document.documentElement.style.overflow = "hidden";

    if (prefersReducedMotion()) {
      gsap.fromTo([paperRef.current, frameRef.current], { opacity: 0 }, { opacity: 1, duration: 0.3, ease: "none" });
      return;
    }

    // Paper first, quickly, so the grid is covered before the photo opens.
    gsap.fromTo(paperRef.current, { opacity: 0 }, { opacity: 1, duration: 0.5, ease: "power2.out" });
    // Then the mask: from a cell-sized window to the whole photo, with
    // the default slow expo.out from lib/gsap.ts. opacity: 1 resets it in
    // case a reduced-motion close left the frame faded out.
    gsap.fromTo(frameRef.current, { clipPath: cellWindow(), opacity: 1 }, { clipPath: OPEN, delay: 0.1 });
  }, [isOpen, cellWindow]);

  /* ---------------- Flip to another photo ---------------- */
  useLayoutEffect(() => {
    const prev = prevIndexRef.current;
    prevIndexRef.current = index;
    // Only a change from one open photo to another is a flip. Opening
    // (null → n) and closing (n → null) are handled elsewhere.
    if (prev === null || index === null || prev === index) return;

    if (prefersReducedMotion()) {
      gsap.fromTo(frameRef.current, { opacity: 0 }, { opacity: 1, duration: 0.3, ease: "none" });
      return;
    }

    // Next: start fully clipped from the LEFT, so the photo is uncovered
    // from its right edge inward, as if it slid in from the right without
    // actually moving. Previous: the mirror image.
    const from = directionRef.current === 1 ? "inset(0% 0% 0% 100%)" : "inset(0% 100% 0% 0%)";
    gsap.fromTo(frameRef.current, { clipPath: from }, { clipPath: OPEN, duration: 0.9 });
  }, [index]);

  /* ---------------- Close ---------------- */
  const requestClose = useCallback(() => {
    const dialog = dialogRef.current;
    if (!dialog || closingRef.current) return;
    closingRef.current = true;

    const finish = () => {
      dialog.close();
      document.documentElement.style.overflow = "";
      closingRef.current = false;
      onClose();
    };

    const tl = gsap.timeline({ onComplete: finish });
    if (prefersReducedMotion()) {
      tl.to([frameRef.current, paperRef.current], { opacity: 0, duration: 0.25, ease: "none" });
      return;
    }
    // The reverse of opening: the photo closes back to a cell-sized
    // window, then the paper fades and the grid shows again. expo.inOut
    // so it starts gently instead of snapping shut.
    tl.to(frameRef.current, { clipPath: cellWindow(), opacity: 0, duration: 0.6, ease: "expo.inOut" }).to(
      paperRef.current,
      { opacity: 0, duration: 0.4, ease: "power2.in" },
      "-=0.3", // overlap the last 0.3s, so it reads as one move
    );
  }, [cellWindow, onClose]);

  // Safety net: if the room unmounts while the viewer is open (e.g. hot
  // reload in dev), never leave the page unscrollable.
  useEffect(() => {
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, []);

  /* ---------------- Navigation ---------------- */
  const go = useCallback(
    (step: 1 | -1) => {
      if (index === null || !hasSiblings || closingRef.current) return;
      directionRef.current = step;
      // Wrap around both ends, so she can keep flipping in one direction.
      onNavigate((index + step + plates.length) % plates.length);
    },
    [index, hasSiblings, plates.length, onNavigate],
  );

  const onKeyDown = (event: KeyboardEvent<HTMLDialogElement>) => {
    if (event.key === "ArrowRight") go(1);
    if (event.key === "ArrowLeft") go(-1);
  };

  // Swipe and tap share one gesture: where the pointer goes down vs where
  // it comes up. Buttons are skipped, so tapping "Close" or an arrow is
  // handled by the button itself, never twice.
  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).closest("button")) return;
    pointerStartRef.current = { x: event.clientX, y: event.clientY };
  };

  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const start = pointerStartRef.current;
    pointerStartRef.current = null;
    if (!start) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;

    // Mostly sideways and far enough: a swipe. A finger moving LEFT pulls
    // the next photo in from the right, like turning a page.
    if (Math.abs(dx) > SWIPE_THRESHOLD && Math.abs(dx) > Math.abs(dy)) {
      go(dx < 0 ? 1 : -1);
      return;
    }
    // Barely moved: a tap. Tap anywhere (photo or paper) settles back.
    if (Math.abs(dx) < TAP_SLOP && Math.abs(dy) < TAP_SLOP) requestClose();
  };

  return (
    // The dialog fills the screen. The browser's default dialog styles
    // (border, padding, max sizes, centring margin) are all reset so it's
    // a plain full-screen layer. Its own background stays transparent:
    // the paper is a separate layer so it can fade on its own.
    //
    // - aria-label: names the dialog for screen readers.
    // - onCancel: Escape fires `cancel` and closes instantly by default.
    //   preventDefault() + requestClose() makes Escape animate like
    //   every other way out.
    // - data-lenis-prevent: Lenis ignores wheel events inside this
    //   element, so scrolling over the viewer never moves the page.
    // - touch-none: the browser leaves her finger to us (no page panning
    //   or pinch), which is what makes the swipe reliable on iOS.
    <dialog
      ref={dialogRef}
      aria-label="Photo viewer"
      onCancel={(event) => {
        event.preventDefault();
        requestClose();
      }}
      onKeyDown={onKeyDown}
      data-lenis-prevent
      className="fixed inset-0 m-0 h-full max-h-none w-full max-w-none overflow-hidden border-0 bg-transparent p-0 text-ink backdrop:bg-transparent"
    >
      {plate && (
        <div
          className="relative size-full touch-none select-none [-webkit-touch-callout:none]"
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
          onPointerCancel={() => (pointerStartRef.current = null)}
        >
          {/* The paper: covers the page behind with the site's own ground.
              aria-hidden because it's only a backdrop. */}
          <div ref={paperRef} aria-hidden="true" className="absolute inset-0 bg-paper" />

          {/* The stage: centres the photo on the screen. */}
          <div className="relative flex size-full items-center justify-center">
            {/* The frame: exactly the photo's shape, as big as fits.
                width = the smaller of 92% of the screen's width and 80% of
                its height × the photo's ratio, so a portrait is limited by
                height and a landscape by width, and neither is ever
                cropped. aspect-ratio then sets the height from that width.
                svh (not vh) per the mobile rules. This is the element the
                mask (clip-path) animates. */}
            <div
              ref={frameRef}
              className="relative"
              style={{
                width: `min(92vw, calc(80svh * ${plate.image.width / plate.image.height}))`,
                aspectRatio: `${plate.image.width} / ${plate.image.height}`,
              }}
            >
              <PlateImage
                plate={plate}
                // Full-size view: up to 92% of a phone's width, or about
                // 80% of a desktop's. Generous, so it's always sharp.
                sizes="(min-width: 768px) 80vw, 92vw"
                className="absolute inset-0 size-full"
              />
            </div>
          </div>

          {/* Close. Mono label, top right, a 44px tap target (min-h-11 /
              min-w-11). The site's focus ring applies. */}
          <button
            type="button"
            onClick={requestClose}
            className="label absolute top-4 right-4 flex min-h-11 min-w-11 cursor-pointer items-center justify-center px-3 text-ink md:top-8 md:right-8"
          >
            Close
          </button>

          {/* Previous / next, centred at the bottom on every screen so a
              thumb reaches them on the phone. Hidden with only one photo.
              The arrows are visible text, so aria-label gives them a real
              name for screen readers. */}
          {hasSiblings && (
            <div className="absolute inset-x-0 bottom-6 flex justify-center gap-6 md:bottom-10">
              <button
                type="button"
                aria-label="Previous photo"
                onClick={() => go(-1)}
                className="label flex min-h-11 min-w-11 cursor-pointer items-center justify-center text-ink"
              >
                ←
              </button>
              <button
                type="button"
                aria-label="Next photo"
                onClick={() => go(1)}
                className="label flex min-h-11 min-w-11 cursor-pointer items-center justify-center text-ink"
              >
                →
              </button>
            </div>
          )}
        </div>
      )}
    </dialog>
  );
}
