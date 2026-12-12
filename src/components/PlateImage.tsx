/**
 * PlateImage.tsx — one photograph, and nothing else.
 *
 * Photos on this site carry no visible text (no label, title, date or
 * caption — see CLAUDE.md). So a plate is just a well-behaved <Image>:
 *
 *   static import ──► next/image ──► srcset (right size per screen)
 *                                └─► blur placeholder while loading
 *
 * Plain Server Component: no state, no animation. It's the reusable unit —
 * Room I uses it now; Elsewhere and Ordinary Days can reuse it,
 * each passing its own sizing, which is why sizing comes in via props.
 */
import Image from "next/image";
import type { DisplayPlate } from "@/content/types";

interface PlateImageProps {
  plate: DisplayPlate;
  /**
   * The `sizes` hint for the browser: how wide this image will render at
   * each breakpoint. Without it, next/image assumes 100vw and the phone
   * would download a far larger file than it displays.
   */
  sizes: string;
  /** Tailwind classes that size and place the image; each room decides. */
  className?: string;
}

export function PlateImage({ plate, sizes, className = "" }: PlateImageProps) {
  return (
    <Image
      src={plate.image}
      // alt is the one piece of text a photo keeps: invisible on screen,
      // but it's what a screen reader says instead of showing the photo.
      alt={plate.alt}
      sizes={sizes}
      // Static imports come with a tiny blurred preview (blurDataURL);
      // this opts in to showing it while the full image loads, so a slow
      // connection shows a soft colour field, never an empty box.
      placeholder="blur"
      // bg-placeholder = the token for empty photo frames, a fallback
      // behind the blur. object-cover only matters if a room ever forces
      // both width AND height; with one dimension auto it's a no-op.
      className={`block bg-placeholder object-cover ${className}`}
      // Lock the box to the ORIGINAL photo's ratio, so loading the file
      // can never change the layout.
      //
      // Why it's needed: rooms size a plate by one side only (a fixed
      // height, width auto, or the reverse), so the other side comes from a
      // ratio. Without this, the browser's default is
      // `aspect-ratio: auto <width> / <height>`. The "auto" means: use the
      // width/height attributes UNTIL the image loads, then switch to the
      // downloaded file's own ratio. Next.js serves a resized file (e.g.
      // 960×1280 → 640×853), and rounding makes its ratio a hair off
      // (0.7503 vs 0.75). So each plate changes size by a fraction of a
      // pixel as it loads. In Room I's old sideways scrub that tipped the
      // row's width by 1px mid-scrub, which made ScrollTrigger re-measure
      // while pinned, and the row jumped (the photo 5–6 glitch). Any
      // ScrollTrigger measuring a room can still be nudged the same way.
      //
      // An explicit ratio without "auto" ignores the file and keeps the
      // reserved box final from the first paint.
      style={{ aspectRatio: `${plate.image.width} / ${plate.image.height}` }}
    />
  );
}
