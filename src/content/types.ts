/**
 * types.ts — the CONTRACT between content and components.
 *
 * Data flow of the whole site:
 *
 *   content/*.ts  (your photos, videos, letters — plain data)
 *        │
 *        ▼
 *   lib/content.ts  (selectors: orientation, group by room, count)
 *        │
 *        ▼
 *   app/page.tsx ──► rooms/*  (components only RENDER what they're given)
 *
 * Components never import content files directly. They receive data
 * shaped by these types. That's what makes content swappable: you can
 * add 50 photos without touching a single component.
 */
import type { StaticImageData } from "next/image";

/* ------------------------------------------------------------------ */
/* Rooms                                                               */
/* ------------------------------------------------------------------ */

/** Every room on the page, in a fixed set. Add an id here to add a room. */
export type RoomId =
  | "overture"
  | "table"
  | "elsewhere"
  | "moving-pictures"
  | "ordinary-days"
  | "letters"
  | "wall";

/** Rooms that hold photographs (plates). */
export type PhotoRoomId = Extract<RoomId, "table" | "elsewhere" | "ordinary-days">;

/** Static description of a room: its label and headline. */
export interface Room {
  id: RoomId;
  /** Catalogue marker shown in mono, e.g. "I", "II", "Interlude". */
  marker: string;
  /** Short name used in the index nav, e.g. "At the Table". */
  name: string;
  /**
   * Headline in serif. Wrap the emotional word in *asterisks* to italicise
   * it (garcy-style): "Food is the *thread*".
   */
  heading: string;
}

/* ------------------------------------------------------------------ */
/* Overture (the opening screen)                                       */
/* ------------------------------------------------------------------ */

/**
 * The data behind Room 00: the names that assemble letter by letter, and
 * the photo the slit mask opens onto.
 *
 * It's one object, not an array, because there is exactly one Overture.
 * Nothing here needs deriving (no orientation, no grouping), so it skips
 * the selectors and page.tsx reads it directly, the same way it reads rooms.
 */
export interface Overture {
  /**
   * Exactly two names, in display order. A tuple type ([string, string])
   * instead of string[] makes TypeScript reject one name or three at
   * build time, so the intro's layout can rely on there being two.
   */
  names: [string, string];
  /**
   * The full-bleed opener. Shown edge to edge on a 3× iPhone screen, so
   * the source should be ≥2400px on the long edge (see plates.ts header).
   */
  opener: StaticImageData;
  /** Screen-reader description of the opener. Never shown, like all alt text. */
  alt: string;
  /**
   * Optional focal point: which part of the photo stays in view when the
   * screen crops it. A phone (tall) trims the sides; a desktop (wide) trims
   * the top and bottom. "50% 50%" (the default) keeps the centre;
   * "70% 65%" keeps a spot right of centre and a bit below the middle.
   * Lives here, next to the photo, because the right value depends on
   * where the people are in THIS photo. Swap the photo, revisit this.
   *
   * The template literal type only accepts "<number>% <number>%", so a
   * typo like "70 65" or "70%,65%" fails the build instead of silently
   * doing nothing.
   */
  focus?: `${number}% ${number}%`;
}

/* ------------------------------------------------------------------ */
/* Plates (photographs)                                                */
/* ------------------------------------------------------------------ */

/**
 * One photograph, exactly as YOU write it in content/plates.ts.
 *
 * Deliberately minimal: photos carry NO visible text on the site (no
 * labels, titles, dates or captions — a design decision, see CLAUDE.md).
 * The only words attached to a photo are its alt text, which screen
 * readers announce but nobody sees.
 */
export interface Plate {
  /** Stable unique slug, e.g. "first-ramen". Used as React key + anchor. */
  id: string;
  /** Which room hangs this photo. */
  room: PhotoRoomId;
  /**
   * A static import: `import ramen from "@/assets/plates/ramen.jpg"`.
   * Static imports give Next.js the width/height and a blur placeholder
   * automatically — no manual sizing.
   */
  image: StaticImageData;
  /** Describes the photo for screen readers. Required — no exceptions. */
  alt: string;
}

/**
 * A plate after the selectors have processed it — what components receive.
 * The only derived data is layout data; components never compute it.
 */
export interface DisplayPlate extends Plate {
  /** Derived from image width/height — drives layout decisions (sizing). */
  orientation: "portrait" | "landscape" | "square";
}

/* ------------------------------------------------------------------ */
/* Moving pictures (videos)                                            */
/* ------------------------------------------------------------------ */

export interface MovingPicture {
  id: string;
  /** Path under /public, e.g. "/videos/laughing.mp4" (H.264 MP4 for iPhone). */
  src: string;
  /** Static import of a still frame, shown before the video loads. */
  poster: StaticImageData;
  /** Most of your clips are vertical, so "portrait" is the common case. */
  orientation: "portrait" | "landscape";
  /**
   * Read by screen readers; never shown. Like photos, videos carry no
   * visible text (no caption, date or place) — see CLAUDE.md.
   */
  alt: string;
}

/* ------------------------------------------------------------------ */
/* Letters                                                             */
/* ------------------------------------------------------------------ */

export interface Letter {
  id: string;
  /** Optional title in serif. */
  title?: string;
  /** "YYYY-MM-DD". */
  date?: string;
  /** One string per paragraph. The Letters room reveals them word by word. */
  paragraphs: string[];
  /** Sign-off line, e.g. "— A." */
  signature?: string;
}
