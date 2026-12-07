/**
 * PlateFigure.tsx — one photograph as a catalogue plate.
 *
 *   ┌──────────────┐
 *   │    photo     │  ← next/image (static import → blur placeholder, srcset)
 *   └──────────────┘
 *   NO. 001 — MAASIN CITY      ← label   (mono, graphite)  from the selectors
 *   first la asin date         ← title   (serif, ink)
 *   TONKOTSU RAMEN             ← tableNote (mono, chili)  only if present
 *
 * This is a plain Server Component: no state, no animation. It's the
 * reusable unit — Room I uses it now; Elsewhere, Ordinary Days and The
 * Wall will reuse it later, passing their own image sizing via props.
 *
 * Rule from the architecture: components RENDER only. The number, label
 * and orientation arrive pre-computed on `plate` (see lib/content.ts);
 * nothing here formats or counts.
 */
import Image from "next/image";
import type { NumberedPlate } from "@/content/types";

interface PlateFigureProps {
  plate: NumberedPlate;
  /**
   * Tailwind classes that size the IMAGE. Each room decides its own
   * rhythm (fixed width on a phone carousel, fixed height on a desktop
   * row…), so sizing is passed in rather than baked in here.
   */
  imageClassName?: string;
  /**
   * The `sizes` hint for the browser: how wide this image will render at
   * each breakpoint. Without it, next/image assumes 100vw and the phone
   * would download a far larger file than it displays.
   */
  sizes: string;
  className?: string;
}

export function PlateFigure({ plate, imageClassName = "", sizes, className = "" }: PlateFigureProps) {
  return (
    // <figure> + <figcaption> is the semantic pairing for "image with a
    // caption", so screen readers associate the label with the photo.
    <figure className={className}>
      <Image
        src={plate.image}
        alt={plate.alt}
        sizes={sizes}
        // Static imports come with a tiny blurred preview (blurDataURL);
        // this opts in to showing it while the full image loads, so a
        // slow connection shows a soft colour field, never an empty box.
        placeholder="blur"
        // bg-placeholder = the token for empty photo frames, a fallback
        // behind the blur. object-cover only matters if a room ever forces
        // both width AND height; with one dimension auto it's a no-op.
        className={`block bg-placeholder object-cover ${imageClassName}`}
      />

      <figcaption className="mt-3 flex flex-col gap-1">
        {/* Catalogue label, e.g. "No. 001 — Maasin City". */}
        <span className="label text-graphite">{plate.label}</span>
        <span className="font-serif text-2xl leading-tight text-ink">{plate.title}</span>
        {/* The food thread: the one place chili appears in this room.
            Optional, so plates without a note render no empty line. */}
        {plate.tableNote && <span className="label text-chili">{plate.tableNote}</span>}
      </figcaption>
    </figure>
  );
}
