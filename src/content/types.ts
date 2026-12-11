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
  | "message"
  | "wall";

/** Rooms that hold photographs (plates). */
export type PhotoRoomId = Extract<RoomId, "table" | "elsewhere" | "ordinary-days">;

/**
 * The Overture's entry in the floor plan: an id and nothing else.
 *
 * Why it's separate from Room: the Overture doesn't use RoomSection (it's
 * full-bleed, and its <h1> is the two names from overture.ts), so a
 * marker, name and heading would never reach the screen. Giving it its own
 * id-only shape means there's no dead text to keep in sync.
 */
export interface OvertureEntry {
  id: "overture";
}

/**
 * Static description of a catalogue room: its label and headline.
 *
 * id excludes "overture", which makes `id` a discriminant: in page.tsx,
 * once `room.id === "overture"` has been handled, TypeScript knows every
 * remaining entry is a full Room with marker, name and heading.
 */
export interface Room {
  id: Exclude<RoomId, "overture">;
  /** Catalogue marker shown in mono, e.g. "I", "II", "Interlude". */
  marker: string;
  /** Room name, shown after the marker in mono: "I · At the Table". */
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
 * One photo in the Overture's opening grid.
 *
 * Its own type rather than a reused `Plate`: a Plate belongs to a room
 * (`room: PhotoRoomId`) and is counted by the loader, while these photos
 * belong only to the opening screen. Keeping them separate means adding a
 * grid photo never changes Room I or the "013 plates" count.
 */
export interface OverturePlate {
  /** Stable unique slug. Used as the React key. */
  id: string;
  /**
   * A static import, so Next.js knows width/height at build time and can
   * make the blur placeholder. The grid crops it to a 3:4 cell.
   */
  image: StaticImageData;
  /** Screen-reader description. Never shown, like all alt text. */
  alt: string;
  /**
   * Optional focal point for the 3:4 crop: which part of the photo stays in
   * the cell. Only matters for photos that aren't already 3:4. A landscape
   * photo loses its sides, so x picks which slice survives: "0%" keeps the
   * left edge, "100%" the right, "50%" (the default) the middle.
   *
   * It lives in the content, next to the photo, because the right value
   * depends on where the people are in THIS photo. Swap the photo, revisit
   * this. The template literal type only accepts "<number>% <number>%", so
   * a typo like "80 50" fails the build instead of silently doing nothing.
   */
  focus?: `${number}% ${number}%`;
}

/**
 * The data behind Room 00: the names that assemble letter by letter, and
 * the grid of photos the intro opens onto.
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
   * The opening contact sheet: exactly 12 photos, in reading order (left
   * to right, top to bottom). Each is cropped to a 3:4 cell. Extras beyond
   * 12 aren't shown, and fewer leave holes (see OvertureGrid.tsx).
   */
  plates: OverturePlate[];
}

/* ------------------------------------------------------------------ */
/* Elsewhere (Room II)                                                 */
/* ------------------------------------------------------------------ */

/**
 * The words behind Room II's collage: the places we've been.
 *
 * They belong to the ROOM, not to any photo. The room sets them as one
 * long serif line behind the whole collage, so no name ever sits on or
 * under a particular photo (the "photos carry no text" rule still holds).
 * That's also why a Plate has no `place` field: nothing needs to know
 * which photo was taken where.
 */
export interface Elsewhere {
  /** Place names in display order, left to right along the backdrop line. */
  places: string[];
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
/* The Wall (the last room)                                            */
/* ------------------------------------------------------------------ */

/**
 * One print on the Wall: every photo in the archive, wherever it hangs.
 *
 * Only the three fields a Plate and an OverturePlate have in common. The
 * Wall doesn't care which room a photo came from (it mixes them all), and
 * it never crops, so it needs no `room`, `orientation` or `focus`. A
 * narrow type also means the Wall can't accidentally depend on them.
 */
export interface WallPlate {
  /** Unique across BOTH sources (see getWallPlates). Used as the React key. */
  id: string;
  image: StaticImageData;
  /** Screen-reader description. Never shown. */
  alt: string;
}

/**
 * The words in the Wall room. Plain room content, like letters.ts, so
 * Ariel edits wording here and never inside a component.
 */
export interface Wall {
  /**
   * The line fixed in the middle of the Wall, above the photos. Use
   * *word* to italicise, as in room headings.
   */
  line: string;
  /** One small mono line under the Wall: the last words on the page. */
  colophon: string;
}

/* ------------------------------------------------------------------ */
/* Moving pictures (videos)                                            */
/* ------------------------------------------------------------------ */

export interface MovingPicture {
  id: string;
  /** Path under /public, e.g. "/videos/laughing.mp4" (H.264 MP4 for iPhone). */
  src: string;
  /**
   * Static import of a still frame, shown before the video loads.
   * Its width/height also tell the selectors the clip's shape (see
   * DisplayMovingPicture), so a poster must have the same aspect ratio
   * as its clip: a frame grab or screenshot of it, not a crop.
   */
  poster: StaticImageData;
  /**
   * Read by screen readers; never shown. Like photos, videos carry no
   * visible text (no caption, date or place) — see CLAUDE.md.
   */
  alt: string;
}

/**
 * A video after the selectors have processed it — what components receive.
 * Same pattern as Plate → DisplayPlate: orientation is a FACT about the
 * file, so it's derived (from the poster's dimensions) instead of typed by
 * hand, which means it can never disagree with the actual clip.
 */
export interface DisplayMovingPicture extends MovingPicture {
  /** Derived from poster width/height. Drives the desktop frame shape. */
  orientation: DisplayPlate["orientation"];
}

/* ------------------------------------------------------------------ */
/* Letters                                                             */
/* ------------------------------------------------------------------ */

/**
 * One letter in Room IV.
 *
 * Deliberately just the words and a sign-off. There's no title and no
 * date: the room shows the letter itself, signed, and nothing else. (Both
 * fields were removed once that was decided, so the type can't hint at
 * text the room never shows.)
 */
export interface Letter {
  /** Stable unique slug. Used as the React key. */
  id: string;
  /**
   * One string per paragraph, in reading order. Each becomes its own <p>,
   * and the room inks them word by word as she scrolls.
   */
  paragraphs: string[];
  /** Sign-off line under the letter, set in mono, e.g. "— A." */
  signature?: string;
}
