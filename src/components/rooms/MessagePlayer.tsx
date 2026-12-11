/**
 * MessagePlayer.tsx — everything that MOVES in the Coda.
 *
 * MessageRoom (a Server Component) renders the stage, frame and video and
 * passes them in as `children`. This client component finds them through
 * their data-message-* attributes and drives them. Same split as the
 * Interlude's MovingPicturesPlayer / MovingPicturesExpand.
 *
 * Three jobs:
 *
 * 1. THE LIGHTS GO DOWN, FOR GOOD: the page background fades paper → Night
 *    as the room arrives (scrubbed), and never fades back. The page ends
 *    in the dark, like a screening.
 *
 * 2. THE FRAME OPENS BY ITSELF, the same move as the Interlude's hero:
 *
 *      ┌───────────┐ centred ┌───────────┐  tap   ┌───────────┐
 *      │  ┌─────┐  │ ──────► │███████████│ ─────► │███████████│
 *      │  │post.│  │  1.6s   │█ poster ██│        │█  video  █│
 *      │  └─────┘  │         │███████████│        │███████████│
 *      │           │         │  [Play]   │        │  [Pause]  │
 *      └───────────┘         └───────────┘        └───────────┘
 *        inset 34%    ──►      inset 0             play() WITH sound
 *        no button             button fades in
 *                              40% into the open
 *
 *    Scroll only decides WHEN it starts (the stage's centre reaching the
 *    screen's centre); then it runs on time, once. Because it fires with
 *    the stage centred, the full-bleed frame already fills the screen.
 *
 * 3. TAP → PLAY. Why a tap and not autoplay: iOS only plays SOUND when
 *    play() is called inside a real user gesture. Autoplaying muted would
 *    mean she misses the first words of a spoken message. So play() is
 *    called synchronously, straight from the click handler.
 *
 *    The button is driven by the video's own events (not guesses, because
 *    play() can be refused and the browser can pause on its own):
 *
 *      idle ──tap──► playing ◄──tap──► paused
 *                       │
 *                     ended ──tap "Watch again"──► playing (from 0:00)
 *
 *    Scrolling the video under 50% on screen pauses it. Coming back shows
 *    "Play": it never resumes by itself, so sound never starts uninvited.
 *
 * Reduce Motion: no fade (the section's own bg-night gives a hard edge),
 * no mask (the frame is full from the start, see MessageRoom), no open.
 * The button and playback are identical: playback is HER choice, so it
 * isn't motion we impose.
 */
"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { MQ } from "@/lib/motion";

/**
 * The small window's inset, % cropped off EACH side. Must match the
 * closed mask in MessageRoom's server HTML (inset(34%)), or the frame
 * would jump when the tween takes over.
 */
const START_INSET = 34;

/**
 * How long the open takes, in seconds. Same as the Interlude's hero: the
 * top of the 1.2–1.6s "slow and heavy" range, for the page's last moment.
 * The ease is the default expo.out from lib/gsap.ts.
 */
const EXPAND_DURATION = 1.6;

/**
 * How far into the open the Play button appears, as a fraction of the
 * tween (0–1). Why not at the very end: expo.out does most of its moving
 * early and then crawls into place. At 0.4 of the TIME (0.64s) the frame
 * is already about 94% open (expo.out at 0.4 = 1 − 2^(−10 × 0.4) ≈ 0.94),
 * so it looks open to the eye, and waiting the full 1.6s felt late.
 * Raise it toward 1 to hold the button back longer.
 */
const BUTTON_AT = 0.4;

/** Lag on the scrubbed Night fade. Same as the Interlude's. */
const FADE_LAG = 0.5;

/** What the button shows, mirrored from the video's own events. */
type Status = "idle" | "playing" | "paused" | "ended";

const LABELS: Record<Status, string> = {
  idle: "Play",
  playing: "Pause",
  paused: "Play",
  ended: "Watch again",
};

/** Read a palette token from globals.css, so the hex values live in ONE place. */
function token(name: string, fallback: string) {
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return value || fallback;
}

/** All four sides written out: GSAP tweens clip-path number by number. */
const inset = (pct: number) => `inset(${pct}% ${pct}% ${pct}% ${pct}%)`;

export function MessagePlayer({ children }: { children: ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<Status>("idle");

  /**
   * Has the frame finished opening? The button stays hidden until then, so
   * there's nothing to tap while the video is still a small window: the
   * open always comes first, then the invitation to play.
   * Starts false on the server too, so the button is hidden in the first
   * HTML and never flashes in before the open.
   */
  const [opened, setOpened] = useState(false);

  /* ---------------- 1 + 2. Night fade, and the open ---------------- */
  useGSAP(
    () => {
      const root = rootRef.current;
      // The section is rendered by RoomSection, outside this component.
      const section = root?.closest("section");
      if (!root || !section) return;

      const mm = gsap.matchMedia();

      mm.add(MQ.motion, () => {
        // Let the body's fade show through the section. matchMedia records
        // this and puts bg-night back if Reduce Motion is switched on.
        gsap.set(section, { backgroundColor: "transparent" });

        // We fade <body>, not the section, for the same reason as the
        // Interlude: layout.tsx gives the body bg-paper, and the body sits
        // behind every room, so the tail of Room IV darkens with it and
        // there's no hard edge.
        //
        // immediateRender: false is essential. The Interlude's fade-OUT
        // tween also animates body's background (night → paper). A fromTo
        // normally paints its START value as soon as it's created, so two
        // of them would fight on page load. With false, this one stays
        // silent until its own scroll range is reached.
        gsap.fromTo(
          document.body,
          { backgroundColor: token("--color-paper", "#f2f1ed") },
          {
            backgroundColor: token("--color-night", "#0f0f0e"),
            ease: "none",
            immediateRender: false,
            // Room top travels from the bottom of the screen to 40% from
            // the top: the heading emerges as the page darkens around it.
            scrollTrigger: { trigger: section, start: "top bottom", end: "top 40%", scrub: FADE_LAG },
          },
        );
        // No fade-out tween on purpose: the page ends on Night.

        /* ---------- 2. The frame opens by itself ---------- */
        const stage = root.querySelector<HTMLElement>("[data-message-stage]");
        const frame = root.querySelector<HTMLElement>("[data-message-frame]");
        if (!stage || !frame) return;

        gsap.fromTo(
          frame,
          // Starts where the server HTML's closed mask already is, so there's
          // no jump when GSAP takes over. Both ends have all four values,
          // because GSAP tweens clip-path number by number.
          { clipPath: inset(START_INSET) },
          {
            clipPath: inset(0),
            // Timed, not scrubbed: scroll only picks the moment. Ease is the
            // default expo.out (lib/gsap.ts). Clip-path only uncovers; the
            // video never moves or scales ("reveal, don't fly").
            duration: EXPAND_DURATION,
            scrollTrigger: {
              trigger: stage,
              // The stage's centre (where the small window sits) reaches the
              // middle of the screen, so the whole open happens in plain view
              // and lands with the frame filling the screen.
              start: "center center",
              // One-way: scrolling back up doesn't shrink it again.
              once: true,
            },
            // Runs every frame of the open. Once the tween passes BUTTON_AT,
            // reveal the Play button. setOpened(true) again on later frames
            // is harmless: React skips a re-render when the value is the
            // same.
            //
            // A regular function (not an arrow) on purpose: GSAP calls it
            // with `this` = the tween, so we read the progress from `this`.
            // Don't store the tween in a const and read that instead: if
            // the page is already scrolled past the trigger (a refresh or
            // hot reload partway down), ScrollTrigger renders the tween
            // WHILE gsap.fromTo() is still building it, so onUpdate runs
            // before the const is assigned → "Cannot access before
            // initialization".
            onUpdate: function (this: gsap.core.Tween) {
              if (this.progress() >= BUTTON_AT) setOpened(true);
            },
          },
        );
      });

      // Reduce Motion: there's no open (the frame is full from the start),
      // so the button is there from the start too.
      mm.add(MQ.reduced, () => {
        setOpened(true);
      });

      return () => mm.revert();
    },
    { scope: rootRef },
  );

  /* ---------------- 3. Events + observers ---------------- */
  useEffect(() => {
    const root = rootRef.current;
    const video = root?.querySelector("video");
    if (!root || !video) return;

    // The button mirrors the video. Note the order the browser fires them
    // in at the end of a video: `pause` THEN `ended`. Checking video.ended
    // inside onPause stops the label flashing "Play" for a frame.
    const onPlay = () => setStatus("playing");
    const onPause = () => setStatus(video.ended ? "ended" : "paused");
    const onEnded = () => setStatus("ended");
    // Fade the video in over its poster on its first real frame (CSS in
    // MessageRoom). It stays visible after that, so when the message ends
    // it rests on its LAST frame rather than snapping back to the poster.
    const onFirstFrame = () => {
      video.dataset.playing = "";
    };

    video.addEventListener("play", onPlay);
    video.addEventListener("pause", onPause);
    video.addEventListener("ended", onEnded);
    video.addEventListener("playing", onFirstFrame, { once: true });

    // Warm up: rootMargin "100% 0px" grows the viewport by a screen above
    // and below, so buffering starts a screen before she arrives.
    const warmUp = new IntersectionObserver(
      ([entry], observer) => {
        if (!entry.isIntersecting) return;
        video.preload = "auto";
        observer.disconnect();
      },
      { rootMargin: "100% 0px" },
    );

    // Pause when she scrolls it under half on screen. Only pause: never
    // play from here. A message with sound must start from her tap.
    const visibility = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio < 0.5) video.pause();
      },
      { threshold: 0.5 },
    );

    warmUp.observe(video);
    visibility.observe(video);

    return () => {
      warmUp.disconnect();
      visibility.disconnect();
      video.removeEventListener("play", onPlay);
      video.removeEventListener("pause", onPause);
      video.removeEventListener("ended", onEnded);
      video.removeEventListener("playing", onFirstFrame);
    };
  }, []);

  /* ---------------- 3. Tap → play ---------------- */
  // A plain click handler: it only runs on her tap, never during render.
  const onTap = () => {
    const video = rootRef.current?.querySelector("video");
    if (!video) return;

    // Playing → this tap is "Pause".
    if (!video.paused) {
      video.pause();
      return;
    }

    // Synchronously inside her tap: start the video WITH sound. "Watch
    // again" rewinds to 0:00 first. If the browser still refuses (rare
    // after a real tap), the button stays on "Play", because status only
    // changes on the video's real events.
    if (video.ended) video.currentTime = 0;
    video.muted = false;
    video.play().catch(() => {});
  };

  return (
    <div ref={rootRef} className="relative">
      {children}

      {/*
        The one button. Absolute at the bottom-centre of this wrapper, which
        is the bottom of the stage: over the bottom of the full-bleed frame.

        Hidden until the frame is mostly open (`opened`, see BUTTON_AT),
        then it fades in while the open finishes settling.
        `invisible` (visibility: hidden), not just opacity-0: a see-through
        button could still be tapped, focused with Tab, and read by a screen
        reader. Visibility hides it from all three. Transitioning BOTH
        opacity and visibility lets the fade play: visibility flips to
        visible at the start of the fade-in.

        z-10 keeps it above the video. min-h-11 = 44px, the minimum
        comfortable tap target on iPhone. The Night chip behind paper text
        keeps it readable (AA) over any frame, bright or dark: same style
        as the Interlude's sound button.
      */}
      <button
        type="button"
        onClick={onTap}
        className={`label absolute bottom-8 left-1/2 z-10 inline-flex min-h-11 -translate-x-1/2 items-center bg-night/70 px-4 text-paper backdrop-blur-sm transition-[opacity,visibility] duration-700 ease-archive ${
          opened ? "visible opacity-100" : "invisible opacity-0"
        }`}
      >
        {LABELS[status]}
      </button>
    </div>
  );
}
