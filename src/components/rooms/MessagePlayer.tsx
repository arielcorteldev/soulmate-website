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
 * 2. TAP → OPEN + PLAY, as one gesture:
 *
 *      ┌───────────┐  tap   ┌───────────┐
 *      │  ┌─────┐  │ ─────► │███████████│  clip-path inset 34% → 0 (1.6s)
 *      │  │post.│  │        │███████████│  + video.play() WITH sound
 *      │  └─────┘  │        │███████████│  + page glides so the stage
 *      │  [Play]   │        │  [Pause]  │    fills the screen exactly
 *      └───────────┘        └───────────┘
 *
 *    Why a tap and not autoplay: iOS only plays SOUND when play() is
 *    called inside a real user gesture. Autoplaying muted would mean she
 *    misses the first words of a spoken message. So play() is the very
 *    first thing the click handler does, synchronously, before anything
 *    else can break the "inside the gesture" chain.
 *
 *    The open is one-way: once full-bleed, it stays full-bleed.
 *
 * 3. THE BUTTON, driven by the video's own events (not guesses, because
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
 * no mask (the frame is full from the start, see MessageRoom), no glide.
 * The button and playback are identical: playback is HER choice, so it
 * isn't motion we impose.
 */
"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { MQ, prefersReducedMotion } from "@/lib/motion";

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

  /** Has the frame opened yet? A ref: the click handler reads it, nothing renders from it. */
  const expandedRef = useRef(false);

  /**
   * Undo whatever the tap started (the open + glide tweens, the
   * scroll-cancel listeners). The tap handler fills it in; the effect
   * below calls it on unmount, so nothing keeps animating a dead page.
   */
  const stopTapRef = useRef<(() => void) | null>(null);

  /* ---------------- 1. The lights go down ---------------- */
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
      // Kill the tap's tweens and listeners, if it ever ran.
      stopTapRef.current?.();
    };
  }, []);

  /* ---------------- 2. Tap → open + play ---------------- */
  // A plain click handler: it only runs on her tap, never during render.
  // Its tweens are cleaned up through stopTapRef (see the effect above).
  const onTap = () => {
    const root = rootRef.current;
    const video = root?.querySelector("video");
    const stage = root?.querySelector<HTMLElement>("[data-message-stage]");
    const frame = root?.querySelector<HTMLElement>("[data-message-frame]");
    if (!video || !stage || !frame) return;

    // Playing → this tap is "Pause". Nothing else to do.
    if (!video.paused) {
      video.pause();
      return;
    }

    // FIRST, while we're still synchronously inside her tap: start the
    // video with sound. "Watch again" rewinds to 0:00 before playing.
    // If the browser still refuses (rare after a real tap), the button
    // simply stays on "Play", because status only changes on real events.
    if (video.ended) video.currentTime = 0;
    video.muted = false;
    video.play().catch(() => {});

    // Everything below happens once, on the first tap only.
    if (expandedRef.current) return;
    expandedRef.current = true;

    // Reduce Motion: the frame is already full (no mask) and we don't
    // glide the page. Done.
    if (prefersReducedMotion()) return;

    // Open the window to full-bleed. Timed, not scrubbed. Nothing moves or
    // scales: clip-path only uncovers ("reveal, don't fly").
    const open = gsap.fromTo(
      frame,
      { clipPath: inset(START_INSET) },
      { clipPath: inset(0), duration: EXPAND_DURATION },
    );

    // Glide the page so the stage fills the screen exactly. She may have
    // tapped with the stage a little off-centre, and full-bleed should
    // mean the WHOLE screen. We tween a plain number and write it to the
    // real scroll position each frame. That works for both native iOS
    // scrolling and Lenis on desktop (Lenis re-syncs to the real scroll
    // position when something else moves it).
    const from = window.scrollY;
    const to = from + stage.getBoundingClientRect().top;
    stopTapRef.current = () => open.kill();
    if (Math.abs(to - from) < 2) return; // already aligned

    const scroll = { y: from };
    const glide = gsap.to(scroll, {
      y: to,
      duration: EXPAND_DURATION,
      onUpdate: () => window.scrollTo(0, scroll.y),
      onComplete: stopListening,
    });

    // If she scrolls herself during the glide, let go at once: fighting a
    // finger or a wheel feels broken.
    function cancel() {
      glide.kill();
      stopListening();
    }
    function stopListening() {
      window.removeEventListener("wheel", cancel);
      window.removeEventListener("touchstart", cancel);
    }
    window.addEventListener("wheel", cancel, { passive: true });
    window.addEventListener("touchstart", cancel, { passive: true });

    // On unmount: stop both tweens and drop the listeners.
    stopTapRef.current = () => {
      open.kill();
      cancel();
    };
  };

  return (
    <div ref={rootRef} className="relative">
      {children}

      {/*
        The one button. Absolute at the bottom-centre of this wrapper, which
        is the bottom of the stage: under the small window before the tap,
        over the bottom of the video once it's full-bleed.

        z-10 keeps it above the video. min-h-11 = 44px, the minimum
        comfortable tap target on iPhone. The Night chip behind paper text
        keeps it readable (AA) over any frame, bright or dark: same style
        as the Interlude's sound button.
      */}
      <button
        type="button"
        onClick={onTap}
        className="label absolute bottom-8 left-1/2 z-10 inline-flex min-h-11 -translate-x-1/2 items-center bg-night/70 px-4 text-paper backdrop-blur-sm"
      >
        {LABELS[status]}
      </button>
    </div>
  );
}
