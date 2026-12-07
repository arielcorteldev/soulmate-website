/**
 * OvertureIntro.tsx — the self-playing intro timeline (client).
 *
 * The only client part of the Overture. OvertureRoom (a Server Component)
 * renders both layers (the ink cover with names + loader, and the photo
 * above it) as plain HTML. This wrapper runs ONE GSAP timeline on them:
 *
 *   load ──► ① names assemble letter by letter
 *            ② plate-count loader 000 → NN, hairline fills
 *              (starts while ① is still landing, so they overlap)
 *            ③ the photo opens out of the hairline: a slit that grows to
 *              full screen (clip-path inset), after a short hold on 013
 *
 * With Reduce Motion none of that runs. The names and "013 plates" show
 * still, then the photo crossfades in over them. A fade changes opacity
 * only, with nothing moving across the screen, which is why it's fine under
 * Reduce Motion. Without it, the static screen would be just the photo and
 * the names would never be seen.
 *
 * Everything arrives as `children`, so it's real HTML before any JavaScript
 * runs (good for screen readers and slow connections). This file only finds
 * the parts by their data attributes and animates them.
 */
"use client";

import { useRef, type ReactNode } from "react";
import { gsap, SplitText, useGSAP } from "@/lib/gsap";
import { MQ } from "@/lib/motion";
import { padPlateCount } from "@/lib/format";

/** A short beat of empty ink before the first letter, so the page has
 *  settled (fonts painted, layout stable) before anything moves. */
const START_DELAY = 0.4;
/** Seconds between letters. 13 characters × 0.06 ≈ 0.8s to start them all. */
const LETTER_STAGGER = 0.06;
/** When the loader starts, in seconds from the first letter. The last
 *  letters are still settling then, so the two beats hand over smoothly
 *  instead of waiting on each other. */
const COUNT_START = 1;
/** How long 000 → total takes. */
const COUNT_DURATION = 1.6;
/**
 * The loader's ease. Deliberately NOT the expo.out default: expo.out would
 * jump 000 → 010 almost instantly and then crawl the last few plates. An
 * even, slow-in-slow-out pace reads as "counting", like a real loader.
 */
const COUNT_EASE = "power2.inOut";
/** A breath on the finished "013 plates" before the slit opens. */
const REVEAL_HOLD = 0.4;
/** When the slit starts opening: right after the count lands, plus the hold. */
const REVEAL_START = COUNT_START + COUNT_DURATION + REVEAL_HOLD;
/** How long the slit takes to open to full screen. */
const REVEAL_DURATION = 1.6;
/**
 * expo.inOut, not the expo.out default: expo.out moves fastest in its very
 * first frames, so the hairline would burst open and you'd miss the moment
 * the line BECOMES the slit. inOut leaves the line for a beat, then opens
 * heavily and settles slowly.
 */
const REVEAL_EASE = "expo.inOut";

/** Reduce Motion: how long the names hold before the photo fades in. */
const FADE_HOLD = 2;
/** Reduce Motion: length of the crossfade. Slow, so it reads as calm. */
const FADE_DURATION = 1.2;

export function OvertureIntro({ children }: { children: ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const root = rootRef.current;
      // Found by attribute rather than passed as a ref: the <h1> is rendered
      // by the server parent, and this keeps that parent in charge of markup.
      const names = root?.querySelector<HTMLElement>("[data-overture-names]");
      const loader = root?.querySelector<HTMLElement>("[data-overture-loader]");
      const line = root?.querySelector<HTMLElement>("[data-overture-line]");
      const counter = root?.querySelector<HTMLElement>("[data-overture-count]");
      const photo = root?.querySelector<HTMLElement>("[data-overture-photo]");
      if (!root || !names || !loader || !line || !counter || !photo) return;

      // The target number, set by the server from getPlateCount().
      const total = Number(counter.dataset.count);

      const mm = gsap.matchMedia();

      // Only when motion is allowed. With Reduce Motion this branch never
      // runs, and the names show as plain server-rendered text (see the CSS
      // note in OvertureRoom about `motion-safe:invisible`).
      mm.add(MQ.motion, () => {
        // Split into lines AND chars, with a mask on each line:
        //   <h1>
        //     <div class="mask" overflow:clip>   ← the line's clip edge
        //       <div>A</div><div>r</div>…        ← each letter, its own box
        // Each letter starts pushed below its line's clip edge and rises into
        // place, so it is REVEALED, not flown in ("Reveal, don't fly").
        // The mask is per line, not per letter, because a per-letter clip
        // would shave the overhanging sides of the italic "&".
        //
        // SplitText created inside matchMedia is reverted with it, so if
        // Reduce Motion is switched on, the <h1> goes back to plain text.
        // aria "auto" (the default) puts the full text in an aria-label
        // and hides the single letters, so screen readers read "Ariel &
        // Ivana", not "A, r, i, e, l…".
        const split = SplitText.create(names, { type: "lines,chars", mask: "lines" });

        // GSAP tweens numbers on any object, not just elements. We animate
        // this plain { value } from 0 to the total and, on every frame,
        // write the rounded value into the counter's text.
        const progress = { value: 0 };
        // Rewind the server's finished "013" to "000" now, at setup, so the
        // first frame the loader is visible can never show the end number.
        counter.textContent = padPlateCount(0);

        // Beat ③'s starting shape: the hairline's exact rectangle, written as
        // a clip-path inset() = how far to cut in from each edge of the photo.
        //
        //   ┌──────── photo (= the cover's box) ────────┐
        //   │                 ↕ top                     │
        //   │← left →[══════ hairline ══════]← right →  │
        //   │                 ↕ bottom                  │
        //   └───────────────────────────────────────────┘
        //
        // offsetTop/offsetLeft/offsetWidth are layout values: they ignore
        // CSS transforms, so they give the line's FULL width even while
        // beat ② still has it scaled down. They're measured from the cover,
        // the line's nearest positioned ancestor, which has the same box as
        // the photo. A function, so it's measured when beat ③ starts (fonts
        // settled, final layout), not at setup.
        const slit = () => {
          const box = line.offsetParent as HTMLElement;
          const top = line.offsetTop;
          const left = line.offsetLeft;
          const right = box.clientWidth - left - line.offsetWidth;
          const bottom = box.clientHeight - top - line.offsetHeight;
          return `inset(${top}px ${right}px ${bottom}px ${left}px)`;
        };

        gsap
          .timeline({ delay: START_DELAY })
          // The <h1> is CSS-hidden until now so the finished names never
          // flash before the letters drop below their masks. autoAlpha sets
          // opacity AND visibility together.
          .set(names, { autoAlpha: 1 })
          // Beat ①. yPercent 110 = just past the line's bottom edge, so a
          // letter is fully hidden. Ease and duration come from the "slow
          // and heavy" defaults in lib/gsap.ts (expo.out, 1.4s).
          .from(split.chars, { yPercent: 110, stagger: LETTER_STAGGER }, 0)
          // Beat ②. Everything below starts at COUNT_START, an absolute
          // position on the timeline (seconds after the first letter), so
          // the counter and the hairline move as one.
          .set(loader, { autoAlpha: 1 }, COUNT_START)
          .to(
            progress,
            {
              value: total,
              duration: COUNT_DURATION,
              ease: COUNT_EASE,
              onUpdate: () => {
                counter.textContent = padPlateCount(Math.round(progress.value));
              },
            },
            COUNT_START,
          )
          // The hairline grows from nothing to full width, in step with the
          // count: scaleX 0 → 1, anchored on the left.
          .from(
            line,
            { scaleX: 0, transformOrigin: "left center", duration: COUNT_DURATION, ease: COUNT_EASE },
            COUNT_START,
          )
          // Beat ③. The photo's clip goes from the hairline's rectangle to
          // no cut at all, so the line widens and deepens into the full
          // photo. Both ends are in px so GSAP can blend them number by
          // number. immediateRender: false delays measuring slit() until
          // the beat actually starts. Until then, the CSS clip in
          // OvertureRoom keeps the photo hidden.
          .fromTo(
            photo,
            { clipPath: slit },
            {
              clipPath: "inset(0px 0px 0px 0px)",
              duration: REVEAL_DURATION,
              ease: REVEAL_EASE,
              immediateRender: false,
            },
            REVEAL_START,
          );

        // Cleanup for this matchMedia branch. mm.revert() undoes everything
        // GSAP set on elements (including the photo's clip: with Reduce
        // Motion on, the CSS clip no longer applies, so the photo shows), but the counter's TEXT was written by our
        // own onUpdate, which GSAP doesn't track. If Reduce Motion switches
        // on mid-count, put the finished number back by hand.
        return () => {
          counter.textContent = padPlateCount(total);
        };
      });

      // Reduce Motion: a crossfade only. The photo starts transparent from
      // CSS (motion-reduce:opacity-0 in OvertureRoom), so here we only fade
      // it up. power1.inOut: an even fade with soft ends. expo's punch would
      // read as a flash. If Reduce Motion is switched off, matchMedia reverts
      // this and the motion branch above takes over.
      mm.add(MQ.reduced, () => {
        gsap.to(photo, {
          opacity: 1,
          delay: FADE_HOLD,
          duration: FADE_DURATION,
          ease: "power1.inOut",
        });
      });

      // mm.revert() kills the timeline and un-splits the text. useGSAP calls
      // this on unmount (and on dev hot reloads).
      return () => mm.revert();
    },
    { scope: rootRef },
  );

  return (
    // Just the animation scope: fills the section so both layers inside it
    // (cover, photo) can position themselves with `absolute inset-0`.
    <div ref={rootRef} className="absolute inset-0">
      {children}
    </div>
  );
}
