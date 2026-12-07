/**
 * plates.ts — YOUR SLICE. Every photograph in the archive.
 *
 * How to add a photo:
 *   1. Drop the file in src/assets/plates/  (JPG or PNG; export at ~2400px
 *      on the long edge — Next.js generates smaller sizes automatically)
 *   2. Import it at the top of this file:
 *        import firstRamen from "@/assets/plates/first-ramen.jpg";
 *   3. Add an entry to the array below:
 *        {
 *          id: "first-ramen",
 *          room: "table",
 *          image: firstRamen,
 *          alt: "Two bowls of ramen on a wooden counter",
 *          title: "noodles in the rain",
 *          date: "2025-03",
 *          place: "Cebu",
 *          tableNote: "Tonkotsu ramen",
 *        },
 *
 * Array order = display order inside each room, and the order plate
 * numbers (No. 001, 002…) are assigned in.
 */
import type { Plate } from "./types";

export const plates: Plate[] = [];
