/**
 * letters.ts — the written pieces (Room IV).
 *
 * One object per letter, one string per paragraph:
 *   {
 *     id: "birthday-2026",
 *     paragraphs: ["First paragraph…", "Second paragraph…"],
 *     signature: "— A.",
 *   },
 *
 * Right now there's ONE letter, and it's a placeholder: every [bracketed]
 * line below is waiting for the real words. Paste each paragraph of the
 * real letter as its own string (a blank line in your draft = a new
 * string here). Length doesn't matter: the room flows, so a long letter
 * just scrolls longer. Nothing gets cut off.
 *
 * Array order is display order, if more letters are ever added.
 */
import type { Letter } from "./types";

export const letters: Letter[] = [
  {
    id: "birthday-letter",
    paragraphs: [
      "[First paragraph of your letter. A few sentences long, so the room can be tested with something close to the real length.]",
      "[Second paragraph. The words start out in graphite and turn to ink as they cross the reading line, so she reads at her own pace.]",
      "[Third paragraph. Long letters are fine here: the room isn't pinned, so the whole letter scrolls past and nothing gets cut off on her phone.]",
      "[Last paragraph, right before the sign-off.]",
    ],
    signature: "[— A.]",
  },
];
