/**
 * LettersInk.tsx — Room IV's one move: the letter is "read" as she scrolls.
 * Every word starts in a light "unread" grey and turns to ink as the scroll
 * reaches it.
 *
 * Like OrdinaryDaysReveal, it receives the letter already rendered by the
 * server (LettersRoom) as `children` and only adds motion on top:
 *
 *   wrapper (this component's div)   ← the ScrollTrigger's trigger
 *   └─ article                        ← colour: unread (motion-safe)
 *      ├─ <p> paragraphs              ← split into words by SplitText
 *      └─ <p.label> signature         ← split too, inked last; starts
 *                                        graphite (small text needs AA 4.5:1)
 *
 * How the scroll maps to the words:
 *
 *   scroll ↓          ┌─────────────────┐
 *                     │ inked words     │  ink
 *   reading line ───► ├─────────────────┤  65% down the screen
 *                     │ waiting words   │  unread
 *                     └─────────────────┘
 *
 *   letter's top reaches the line    → first word starts inking
 *   letter's bottom reaches the line → last word (the signature) is ink
 *
 * In between, the words ink in reading order at a steady rate. It's ONE
 * tween with a stagger, driven by ONE ScrollTrigger for the whole letter,
 * not a trigger per word: a 300-word letter would otherwise mean 300
 * triggers re-measuring on every resize.
 *
 * It's scrubbed, not played: scroll back up and the words go back to
 * unread. The reading position follows her thumb, which is the "read at
 * your pace" idea. No pin: the letter is too long to fit one phone screen
 * (see LettersRoom.tsx), so the page just keeps scrolling. (A version that
 * pinned each paragraph for its own screen was tried and dropped: about
 * 12–15 phone screens of scrolling against flow's 3, and the middle of the
 * letter dragged.)
 *
 * Which behaviour runs is decided by gsap.matchMedia:
 *
 *   MQ.motion  → split + ink (identical on phone and desktop, one branch)
 *   MQ.reduced → no branch → the article's motion-safe:text-unread class
 *                doesn't apply either, so the letter is simply ink
 *
 * matchMedia undoes everything a branch did when its query stops matching
 * (toggling Reduce Motion): the tween and trigger are killed and the
 * SplitText created inside it is reverted, so the original <p>s come back.
 */
"use client";

import { useRef, type ReactNode } from "react";
import { gsap, SplitText, useGSAP } from "@/lib/gsap";
import { MQ } from "@/lib/motion";

/**
 * Where the reading line sits, measured from the TOP of the screen. 65%
 * means about two thirds down: below the middle, where the eye naturally
 * rests while reading a scrolling page, so the words ink just as she
 * reaches them rather than after she's read past.
 */
const READING_LINE = "65%";

/**
 * Scrub lag in seconds: how long the inking takes to catch up with the
 * scroll. Gentler than Room I's 1s. Here the motion is tied to reading,
 * and a full second of lag would leave words she's already read still
 * unread.
 */
const SCRUB_LAG = 0.6;

/**
 * How many words fade at once. Each word's fade lasts 1 unit of the
 * timeline and the next word starts 1 / WORD_OVERLAP later, so about 4
 * words are mid-fade at any moment. That gives the inked edge a soft
 * gradient instead of a hard on/off line. A higher number means a softer edge.
 */
const WORD_OVERLAP = 4;

interface LettersInkProps {
  /** Classes for the wrapper, set by the room (spacing above the letter). */
  className?: string;
  /** The letter, already rendered by the server. */
  children: ReactNode;
}

export function LettersInk({ className = "", children }: LettersInkProps) {
  const rootRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root) return;

      const mm = gsap.matchMedia();

      mm.add(MQ.motion, () => {
        // Every <p> in this letter: the paragraphs AND the signature.
        // Scoped to this component by useGSAP's scope, so it never finds
        // text in another room.
        const blocks = gsap.utils.toArray<HTMLElement>("p");

        // Split each <p> into one <span> per word. Words only, no lines:
        // nothing here depends on where the lines wrap, so a resize or the
        // web font loading late never needs a re-split.
        //
        // aria "auto" (the default) keeps it readable for VoiceOver: each
        // <p> gets an aria-label with its full text and the word spans are
        // aria-hidden, so a screen reader reads whole sentences, not 300
        // separate words.
        //
        // Created inside the matchMedia branch, so mm.revert() un-splits it.
        const split = SplitText.create(blocks, { type: "words" });

        // The target colour comes from the design tokens in globals.css
        // (Tailwind v4 puts them on :root as CSS variables), so ink is
        // defined in ONE place. Read once here because GSAP needs a real
        // colour value to tween between; it can't animate "var(--…)".
        const ink = getComputedStyle(document.documentElement).getPropertyValue("--color-ink").trim();

        // split.words is every word of every <p>, in DOM order, so the
        // stagger inks them in reading order and the signature comes last.
        // Each word starts unread because it inherits the article's
        // motion-safe:text-unread colour (the signature's words inherit its
        // own motion-safe:text-graphite); GSAP reads that as the "from".
        gsap.to(split.words, {
          color: ink,
          // "none" = linear: scroll position maps straight to how far the
          // reading has got. Any easing would make the inking speed up and
          // slow down for no reason.
          ease: "none",
          duration: 1,
          stagger: 1 / WORD_OVERLAP,
          scrollTrigger: {
            trigger: root,
            start: `top ${READING_LINE}`,
            end: `bottom ${READING_LINE}`,
            scrub: SCRUB_LAG,
          },
        });
      });

      return () => mm.revert();
    },
    { scope: rootRef },
  );

  return (
    <div ref={rootRef} className={className}>
      {children}
    </div>
  );
}
