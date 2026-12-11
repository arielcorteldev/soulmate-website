/**
 * OrdinaryDaysGallery.tsx — connects Room III's grid to the PhotoViewer.
 *
 * The grid itself is rendered on the server (OrdinaryDaysRoom). This small
 * client wrapper only listens for taps and remembers which photo is open:
 *
 *   tap a cell (<button data-od-index="3">)
 *        │  the click bubbles up to this wrapper's one listener
 *        ▼
 *   open = { index: 3, cellSize }  ──►  <PhotoViewer index={3} … />
 *        ▲                                   │
 *        └──── onNavigate(4) / onClose() ◄───┘
 *
 * Why one listener on the wrapper (event delegation) instead of an
 * onClick on every cell: the cells stay plain server-rendered HTML, so
 * the grid ships no per-photo JavaScript however many photos the room
 * holds. Keyboard users are covered too: Enter or Space on a focused
 * <button> fires a click, which bubbles up here the same way.
 */
"use client";

import { useCallback, useRef, useState, type MouseEvent, type ReactNode } from "react";
import type { DisplayPlate } from "@/content/types";
import { PhotoViewer } from "@/components/PhotoViewer";

interface OrdinaryDaysGalleryProps {
  /** Every photo in the room, in grid order (index = data-od-index). */
  plates: DisplayPlate[];
  /** The grid, already rendered by the server. */
  children: ReactNode;
}

interface OpenState {
  index: number;
  /** The tapped cell's size, so the viewer's mask can start from it. */
  cellSize: { width: number; height: number };
}

export function OrdinaryDaysGallery({ plates, children }: OrdinaryDaysGalleryProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState<OpenState | null>(null);

  const onClick = (event: MouseEvent<HTMLDivElement>) => {
    // closest(): the tap may land on the <img> inside the button, so walk
    // up to the cell that owns it. Not a cell? Not ours to handle.
    const cell = (event.target as HTMLElement).closest<HTMLElement>("[data-od-index]");
    if (!cell) return;
    const box = cell.getBoundingClientRect();
    setOpen({
      index: Number(cell.dataset.odIndex),
      cellSize: { width: box.width, height: box.height },
    });
  };

  const onNavigate = useCallback((index: number) => {
    setOpen((current) => (current ? { ...current, index } : current));
  }, []);

  const onClose = useCallback(() => {
    // Give focus back to the cell of the photo she was LAST looking at
    // (she may have flipped away from the one she tapped). Keyboard and
    // screen-reader users land where they left off in the grid.
    // preventScroll: never jump the page while doing it.
    //
    // Done explicitly because Safari doesn't focus a button when it's
    // clicked, so the dialog's built-in "return focus" would land on
    // <body> there.
    //
    // Reads `open` from this render (hence the dependency below) rather
    // than inside a setOpen(updater): updaters must be pure, and React
    // may run them twice in development, which would focus twice.
    if (open) {
      rootRef.current
        ?.querySelector<HTMLElement>(`[data-od-index="${open.index}"]`)
        ?.focus({ preventScroll: true });
    }
    setOpen(null);
  }, [open]);

  return (
    // The click listener for the whole grid (see the note at the top).
    // A click handler on a <div> is fine here: the real targets are the
    // <button>s inside, which provide keyboard and screen-reader access.
    <div ref={rootRef} onClick={onClick}>
      {children}
      <PhotoViewer
        plates={plates}
        index={open?.index ?? null}
        cellSize={open?.cellSize ?? null}
        onNavigate={onNavigate}
        onClose={onClose}
      />
    </div>
  );
}
