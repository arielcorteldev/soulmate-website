/**
 * SmoothScroll.tsx — wires Lenis (smooth scroll) to GSAP ScrollTrigger.
 *
 * The system in one picture:
 *
 *   wheel/trackpad ──► Lenis (eases the scroll position)
 *                          │  on every "scroll" event
 *                          ▼
 *                   ScrollTrigger.update()  ──► scroll animations recalc
 *
 *   gsap.ticker (one requestAnimationFrame loop for everything)
 *        └─► lenis.raf(time)   ← Lenis runs on GSAP's clock, so both
 *                                stay in the exact same frame.
 *
 * Rules from the visual direction:
 *   - Touch devices: Lenis OFF. iOS native momentum scrolling feels better
 *     than any JS smoothing, and fighting it causes jank.
 *   - Reduce Motion: Lenis OFF (smoothing is itself motion).
 *
 * This component renders nothing extra; it just wraps the page.
 */
"use client";

import { useEffect, type ReactNode } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { isTouchDevice, prefersReducedMotion } from "@/lib/motion";

export function SmoothScroll({ children }: { children: ReactNode }) {
  useEffect(() => {
    // On iPhone, Safari's toolbar shows/hides while scrolling, which
    // resizes the viewport. Without this, ScrollTrigger would recalculate
    // every pinned section on each toolbar change → visible jumps.
    ScrollTrigger.config({ ignoreMobileResize: true });

    // Touch or reduced motion → keep native scrolling, set up nothing.
    if (isTouchDevice() || prefersReducedMotion()) return;

    const lenis = new Lenis({
      // lerp = how much of the remaining distance to cover each frame.
      // Lower = heavier, slower glide. 0.08 matches "slow and heavy".
      lerp: 0.08,
      wheelMultiplier: 0.9,
      // Make <a href="#table"> links glide with Lenis instead of jumping.
      anchors: true,
    });

    // 1) Every time Lenis moves the page, tell ScrollTrigger to re-check.
    lenis.on("scroll", ScrollTrigger.update);

    // 2) Drive Lenis from GSAP's ticker. GSAP gives seconds, Lenis wants ms.
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);

    // 3) Disable GSAP's lag smoothing so a slow frame doesn't make the
    //    scroll position and the animations drift apart.
    gsap.ticker.lagSmoothing(0);

    // Cleanup: runs on unmount (and twice in dev Strict Mode, which is
    // exactly why cleanup must fully undo the setup above).
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);

  return <>{children}</>;
}
