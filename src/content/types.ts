/**
 * types.ts — the CONTRACT between content and components.
 *
 * Data flow of the whole site:
 *
 *   content/*.ts  (your photos, videos, letters — plain data)
 *        │
 *        ▼
 *   lib/content.ts  (selectors: number plates, group by room, format labels)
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
/* Plates (photographs)                                                */
/* ------------------------------------------------------------------ */

/**
 * One photograph, exactly as YOU write it in content/plates.ts.
 * Optional fields are optional because not every photo has a story.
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
  /** Short lowercase title, Diane-style: "noodles in the rain". */
  title: string;
  /** "YYYY-MM" or "YYYY-MM-DD". Kept as a string; formatting is a selector job. */
  date?: string;
  /** Free text place: "Cebu", "a tiny place near the pier". */
  place?: string;
  /** What we ate. Shown in chili. This is the food thread. */
  tableNote?: string;
  /** Optional one-line caption / reflection. */
  caption?: string;
}

/**
 * A plate after the selectors have processed it — what components receive.
 * Components never compute numbers or labels themselves.
 */
export interface NumberedPlate extends Plate {
  /** Zero-padded catalogue number across the WHOLE archive: "001". */
  no: string;
  /** Pre-formatted mono label: "No. 003 — Mar 2025 — Cebu". */
  label: string;
  /** Derived from image width/height — drives layout decisions. */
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
  alt: string;
  caption?: string;
  date?: string;
  place?: string;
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
