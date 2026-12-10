/**
 * OverturePress.tsx — press-and-hold for the Overture's contact sheet on
 * touch screens. The touch twin of the desktop hover spotlight.
 *
 * On desktop, CSS :hover does everything (see OvertureGrid). A finger has
 * no hover, so on her iPhone this component stands in for it: holding a
 * plate marks that cell with `data-pressed`, and OvertureGrid's CSS reacts
 * to the attribute exactly the way it reacts to :hover.
 *
 *   finger down on a cell ──HOLD_DELAY──▶ cell gets data-pressed
 *                                          ├─ photo zooms to 110%
 *                                          └─ the other 11 dim to 35%
 *   finger lifts / leaves ──────────────▶ attribute removed → settles back
 *   finger starts a scroll ─────────────▶ iOS fires pointercancel → cleared
 *
 * WHY A WRAPPER, NOT A CLIENT GRID
 * OvertureGrid stays a Server Component (its 12 <Image>s render to plain
 * HTML). This wrapper only adds event listeners around it. It renders a
 * `display: contents` div: it makes no box of its own, so the sheet's
 * layout and its `:has(> …)` selectors (which look at the sheet's DIRECT
 * children) don't change. Events still bubble through it, which is all it
 * needs: one set of listeners here handles all 12 cells (event delegation).
 *
 * WHY A DOM ATTRIBUTE, NOT REACT STATE
 * The cells were rendered on the server and arrive here as `children`;
 * this component can't give them props. Setting one attribute directly is
 * also cheaper than re-rendering the grid on every touch. React never
 * writes `data-pressed` itself, so it never overwrites ours.
 */
"use client";

import { useEffect, useRef, type PointerEvent, type ReactNode } from "react";

/**
 * How long a finger must rest on a plate before the spotlight starts, in
 * ms. Long enough that a finger that lands only to start a scroll (iOS
 * cancels it within ~100ms) never flashes the dim; short enough that a
 * deliberate hold feels instant.
 */
const HOLD_DELAY = 150;

/** The attribute OvertureGrid's CSS keys on. Must match the classes there. */
const PRESSED = "data-pressed";

export function OverturePress({ children }: { children: ReactNode }) {
  // The pending hold timer, and the cell currently lit. Refs, not state:
  // changing them must never re-render anything.
  const timer = useRef<number | undefined>(undefined);
  const pressed = useRef<HTMLElement | null>(null);

  /** Cancel a pending hold and switch off any lit cell. */
  function release() {
    window.clearTimeout(timer.current);
    pressed.current?.removeAttribute(PRESSED);
    pressed.current = null;
  }

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    // Mouse and pen keep the CSS :hover version. Without this check a
    // mouse click-and-hold would light a cell too, on top of the hover.
    if (event.pointerType !== "touch") return;

    // Which cell did the finger land on? closest() walks up from the
    // touched element (usually the <img>) to its cell. Landing in a 6px
    // gutter finds no cell: nothing lights, the same as hover there.
    const cell = (event.target as HTMLElement).closest<HTMLElement>(
      "[data-overture-plate]",
    );
    if (!cell) return;

    release(); // a second finger replaces the first, never two lit cells
    timer.current = window.setTimeout(() => {
      cell.setAttribute(PRESSED, "");
      pressed.current = cell;
    }, HOLD_DELAY);
  }

  // Clean up if the component unmounts mid-hold (e.g. a dev hot reload):
  // a timer left running would light a cell that's no longer on screen.
  useEffect(() => release, []);

  return (
    <div
      className="contents"
      onPointerDown={onPointerDown}
      // Finger lifted: the spotlight settles back (CSS does the 1.4s ease).
      onPointerUp={release}
      // The important one: iOS fires pointercancel the moment it takes the
      // touch over for scrolling. So a swipe that starts on the grid
      // cancels the hold before HOLD_DELAY, and if it's already lit, the
      // light goes out as the page starts to move.
      onPointerCancel={release}
      onPointerLeave={release}
      // A long press on iOS/Android can open a context menu (the image
      // "Save / Share" sheet). Holding is the interaction here, so don't
      // let the menu interrupt it. The callout itself is also turned off
      // in CSS (-webkit-touch-callout on the sheet), since iOS Safari
      // doesn't always route it through this event.
      onContextMenu={(event) => event.preventDefault()}
    >
      {children}
    </div>
  );
}
