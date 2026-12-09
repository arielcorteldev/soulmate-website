/**
 * OvertureIntro.tsx — the self-playing intro timeline (client).
 *
 * The only client part of the Overture. OvertureRoom (a Server Component)
 * renders both layers (the cover with names + loader, and the photo grid
 * above it) as plain HTML. This wrapper runs ONE GSAP timeline on them:
 *
 *   load ──► ① names assemble letter by letter
 *            ② plate-count loader 000 → NN, hairline fills
 *              (starts while ① is still landing, so they overlap)
 *            ③ names + loader fade out, and the grid's plates unmask one
 *              by one, rippling out from the centre of the screen.
 *              The grid is the Overture's final state.
 *
 *   time ─────────────────────────────────────────────────────────────►
 *   ① letters ████████
 *   ②            ████████████  (count + hairline)
 *   ③ fade                     ██████
 *   ③ plates                     ░▒▓████████  (centre first, edges last)
 *
 * With Reduce Motion none of the movement runs. The names and "013 plates"
 * show still, then the grid crossfades in as they fade out. Opacity only,
 * so nothing moves across the screen.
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
/** A breath on the finished "013 plates" before beat ③. */
const REVEAL_HOLD = 0.4;
/** When beat ③ starts: right after the count lands, plus the hold. */
const REVEAL_START = COUNT_START + COUNT_DURATION + REVEAL_HOLD;

/** The names and loader fade out at the start of beat ③. */
const COVER_FADE_DURATION = 1;
/** An even fade, like the Reduce Motion crossfade. */
const COVER_FADE_EASE = "power1.inOut";

/** The first plate starts unmasking this long after the cover begins to
 *  fade, so the hairline is already dimming and hands over to the grid
 *  instead of competing with it. */
const CASCADE_OFFSET = 0.4;
/**
 * How long the cascade takes to SPREAD: the plate farthest from the centre
 * starts this many seconds after the nearest one. The others fall between,
 * in proportion to their distance (see `rippleDelay`).
 */
const CASCADE_SPREAD = 0.7;
/** Each plate's own unmask. Uses the default expo.out ("slow and heavy"). */
const PLATE_DURATION = 1.2;

/** Reduce Motion: how long the names hold before the grid fades in. */
const FADE_HOLD = 2;
/** Reduce Motion: length of the crossfade. Slow, so it reads as calm. */
const FADE_DURATION = 1.2;

/**
 * The clip-path states of one plate, as inset() = how far to cut in from
 * each edge (top right bottom left). HIDDEN cuts 100% off the top, so
 * nothing is left; SHOWN cuts nothing. Tweening between them uncovers the
 * photo from its bottom edge upwards, the same "rising" direction as the
 * letters in beat ①. HIDDEN must match the CSS starting clip on each plate
 * in OvertureGrid.tsx, so there's no jump when GSAP takes over.
 */
const PLATE_HIDDEN = "inset(100% 0% 0% 0%)";
const PLATE_SHOWN = "inset(0% 0% 0% 0%)";

export function OvertureIntro({ children }: { children: ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const root = rootRef.current;
      // Found by attribute rather than passed as refs: the markup is
      // rendered by the server parents, and this keeps them in charge of it.
      const names = root?.querySelector<HTMLElement>("[data-overture-names]");
      const loader = root?.querySelector<HTMLElement>("[data-overture-loader]");
      const line = root?.querySelector<HTMLElement>("[data-overture-line]");
      const counter = root?.querySelector<HTMLElement>("[data-overture-count]");
      const grid = root?.querySelector<HTMLElement>("[data-overture-grid]");
      if (!root || !names || !loader || !line || !counter || !grid) return;
      // Every plate in the grid, as a real array (GSAP's helper converts
      // the NodeList, and the second argument scopes the search to root).
      const plates = gsap.utils.toArray<HTMLElement>("[data-overture-plate]", root);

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

        // Beat ③'s ripple. Each plate's delay is its distance from the
        // screen's centre (where the hairline was), scaled so the nearest
        // plate starts at 0 and the farthest at CASCADE_SPREAD:
        //
        //   ┌───────────────────────────┐
        //   │ ▢ far → late         ▭    │
        //   │        ▯ near → early     │
        //   │             ✕ centre      │
        //   │   ▭ near            ▢ far │
        //   └───────────────────────────┘
        //
        // Measured on screen rather than worked out from column counts, so
        // the same code is right for both 3×4 (portrait) and 6×2
        // (landscape) without knowing which one is showing. On a uniform
        // grid it ripples from the middle cells out to the corners.
        // Measured once, here: each cell's size comes from CSS
        // (aspect-[3/4] + the column width), so the layout is final before
        // any photo has loaded.
        const rootBox = root.getBoundingClientRect();
        const cx = rootBox.left + rootBox.width / 2;
        const cy = rootBox.top + rootBox.height / 2;
        const distances = plates.map((plate) => {
          const box = plate.getBoundingClientRect();
          return Math.hypot(box.left + box.width / 2 - cx, box.top + box.height / 2 - cy);
        });
        const nearest = Math.min(...distances);
        // `|| 1` guards against dividing by 0 if every plate is the same
        // distance away (e.g. a single plate).
        const range = Math.max(...distances) - nearest || 1;
        // A function-based stagger: GSAP calls it once per target with its
        // index, and uses the return value as that target's delay.
        const rippleDelay = (i: number) => ((distances[i] - nearest) / range) * CASCADE_SPREAD;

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
          // Beat ③, part 1: the names and loader (hairline included) fade
          // out. Opacity only, so the cascade below stays the one move.
          //
          // `opacity`, NOT `autoAlpha` (which beats ① and ② use to SHOW
          // things). At 0, autoAlpha also sets visibility: hidden, and a
          // visibility-hidden element is removed from the accessibility
          // tree. The section is aria-labelledby this <h1>, so screen
          // readers would lose the page's title for good. With opacity
          // alone the names are invisible on screen but still read aloud.
          // (The grid paints above them, so they can't peek through.)
          .to(
            [names, loader],
            { opacity: 0, duration: COVER_FADE_DURATION, ease: COVER_FADE_EASE },
            REVEAL_START,
          )
          // Beat ③, part 2: the cascade. Each plate's clip goes from cut
          // away to whole, starting at its rippleDelay. fromTo with both
          // ends in % so GSAP can blend them number by number; the "from"
          // matches the CSS starting clip, so nothing jumps at hand-off.
          .fromTo(
            plates,
            { clipPath: PLATE_HIDDEN },
            { clipPath: PLATE_SHOWN, duration: PLATE_DURATION, stagger: rippleDelay },
            REVEAL_START + CASCADE_OFFSET,
          );

        // Cleanup for this matchMedia branch. mm.revert() undoes everything
        // GSAP set on elements (the plates' clips, the fades), but the
        // counter's TEXT was written by our own
        // onUpdate, which GSAP doesn't track. If Reduce Motion switches on
        // mid-count, put the finished number back by hand.
        return () => {
          counter.textContent = padPlateCount(total);
        };
      });

      // Reduce Motion: a crossfade only. The grid starts transparent from
      // CSS (motion-reduce:opacity-0 in OvertureRoom; the plates have no
      // clip under Reduce Motion) and fades up, while the names and loader
      // fade down in the same span. Opacity, like the motion branch, so the
      // <h1> stays in the accessibility tree. power1.inOut: an even fade
      // with soft ends; expo's punch would read as a flash. If Reduce Motion
      // is switched off, matchMedia reverts this and the motion branch
      // takes over.
      mm.add(MQ.reduced, () => {
        const fade = { delay: FADE_HOLD, duration: FADE_DURATION, ease: "power1.inOut" };
        gsap.to(grid, { opacity: 1, ...fade });
        gsap.to([names, loader], { opacity: 0, ...fade });
      });

      // mm.revert() kills the timelines and un-splits the text. useGSAP
      // calls this on unmount (and on dev hot reloads).
      return () => mm.revert();
    },
    { scope: rootRef },
  );

  return (
    // Just the animation scope: fills the section so both layers inside it
    // (cover, grid) can position themselves with `absolute inset-0`.
    <div ref={rootRef} className="absolute inset-0">
      {children}
    </div>
  );
}
