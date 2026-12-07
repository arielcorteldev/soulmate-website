/**
 * gsap.ts — the ONE place GSAP plugins get registered.
 *
 * Why a central file?
 * GSAP plugins must be registered before use, and only in the browser.
 * If every component called registerPlugin() itself we'd have duplicated
 * setup scattered everywhere. Instead, components import from here:
 *
 *   import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
 *
 * and registration is guaranteed to have happened.
 *
 * SplitText (splits text into chars/words/lines for animation) is free
 * and included in the gsap package since GSAP 3.13. We'll use it for the
 * Overture names and the Letters word-by-word reveal.
 */
"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

// registerPlugin touches `window`, so guard against the server render.
if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

  // Default ease for every tween: expo.out = fast start, long soft landing.
  // This is the "slow and heavy" motion rule from the visual direction.
  gsap.defaults({ ease: "expo.out", duration: 1.4 });
}

export { gsap, ScrollTrigger, SplitText, useGSAP };
