/**
 * elsewhere.ts — the words behind Room II, "Elsewhere".
 *
 * The room's photos live in plates.ts (room: "elsewhere") like every other
 * plate. This file holds only the place names, which Room II sets as one
 * huge serif line BEHIND the collage, drifting sideways as she scrolls:
 *
 *   [Place one] · [Place two] · [Place three]
 *
 * Like overture.ts, it's one object with nothing to derive, so it skips
 * the selectors and page.tsx reads it directly.
 *
 * To set the places: replace the [bracketed] placeholders with the real
 * names, in the order you want them read. Any count works; the line just
 * gets longer. The separator (·) is added by the room, not typed here.
 */
import type { Elsewhere } from "./types";

export const elsewhere: Elsewhere = {
  // TODO(Ariel): real place names.
  places: ["[Place one]", "[Place two]", "[Place three]"],
};
