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
 * There's ONE letter. Each paragraph of the draft is its own string (a
 * blank line in the draft = a new string here), including the greeting
 * and the closing lines. Length doesn't matter: the room flows, so a long
 * letter just scrolls longer. Nothing gets cut off.
 *
 * Array order is display order, if more letters are ever added.
 */
import type { Letter } from "./types";

export const letters: Letter[] = [
  {
    id: "birthday-letter",
    paragraphs: [
      "Lablab,",
      "Thank you for who I am today. A big part of the person I’ve become is because of you. Thank you for making me want to be the best version of myself. Thank you for being the reason for me to keep going, to keep trying, and to never give up, even if I keep failing.",
      "Thank you for making me happy. For making me laugh. For filling my days, my heart, and my stomach. Thank you for being my favorite foodie partner, my movie trip buddy, and the person who makes every weekend something to look forward to, no matter how exhausting the workdays have been.",
      "Thank you for planning trips with me and sharing the excitement of discovering new places together. We haven’t traveled as much as we’d like to yet, but just thinking about all the adventures waiting for us makes me happy. I look forward to seeing more places, trying more food, making more memories, and experiencing more of life with you.",
      "Thank you for accepting me. Thank you for your patience, for giving me all these chances, and for choosing not to give up on us. Thank you for always being there, for understanding me.",
      "Thank you for every little thing and every big thing. For the moments we remember and even the ordinary ones we might overlook.",
      "Thank you for being born today. Happy Birthday, Lablab.",
      "Thank you for loving me.",
      "I love you, forever and always.",
      "Stay with me, and let’s keep adding more memories here.",
    ],
    signature: "— Ariel",
  },
];
