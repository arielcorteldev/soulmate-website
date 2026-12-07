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
 * Room I uses it now; Elsewhere, Ordinary Days and The Wall will reuse it,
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
    />
  );
}
