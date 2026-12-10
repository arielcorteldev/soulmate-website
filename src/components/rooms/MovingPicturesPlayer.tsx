/**
 * MovingPicturesPlayer.tsx — the one controller for every clip in the room.
 *
 * The clips themselves are rendered by MovingPicturesRoom (a Server
 * Component) and passed in as `children`. This client component never
 * renders a video; it finds them in its own subtree and drives them, the
 * same split as ElsewhereParallax reading the collage's markup.
 *
 * Three observers, three jobs:
 *
 *   warmUp      one screen BEFORE a clip arrives → preload="auto"
 *               (start buffering, so it's ready when she gets there)
 *
 *   visibility  a clip is ≥ 50% on screen → play it; below 50% → pause.
 *               Each stage is a full screen with a Night gap between, so
 *               two clips can never both be ≥ 50% visible: at most ONE
 *               clip plays at a time, with no extra bookkeeping.
 *
 *   room        the whole room leaves the screen → pause all, re-mute,
 *               reset the button. Coming back always starts silent.
 *
 *   scroll ──► warmUp ──► visibility ──► play / pause
 *                                ▲
 *   button ── sound on/off ──────┘  (the playing clip picks up the state)
 *
 * IntersectionObserver instead of scroll listeners: the browser does the
 * geometry off the main thread and only calls us when something CROSSES a
 * threshold. It works the same with Lenis (desktop) and native iOS scroll,
 * because Lenis still moves the real page scroll position.
 */
"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Start one clip, with or without sound, and handle the browser saying no.
 *
 * play() returns a Promise that REJECTS when playback isn't allowed.
 * Two rejections matter:
 *
 *   NotAllowedError  The browser refused. Usually: sound was on, but this
 *                    clip hasn't been "unlocked" by a tap (iOS Safari
 *                    unlocks media per element, on a user gesture). We
 *                    fall back to muted and tell the caller, so the button
 *                    honestly goes back to "Tap for sound".
 *                    Also: iPhone Low Power Mode blocks even MUTED
 *                    autoplay. Then the poster just stays, and tapping the
 *                    button (a real gesture) starts it.
 *
 *   AbortError       pause() interrupted a play() that was still loading,
 *                    because she scrolled past quickly. Expected, harmless.
 */
function playClip(video: HTMLVideoElement, withSound: boolean, onSoundRefused: () => void) {
  video.muted = !withSound;
  video.play().catch((error: DOMException) => {
    if (error.name === "NotAllowedError" && withSound) {
      video.muted = true;
      onSoundRefused();
      // Muted play is usually still allowed. If not (Low Power Mode),
      // there's nothing more to do without a tap, so swallow the error.
      video.play().catch(() => {});
    }
  });
}

export function MovingPicturesPlayer({ children }: { children: ReactNode }) {
  const scopeRef = useRef<HTMLDivElement>(null);

  /*
   * Sound lives in TWO places, on purpose:
   *   soundOn (state) → re-renders the button text
   *   soundOnRef      → read by the observer callbacks
   * The observers are created once, in an effect, so a plain state value
   * inside them would be frozen at its first value (a "stale closure").
   * The ref is a box whose current value they can always read.
   */
  const [soundOn, setSoundOn] = useState(false);
  const soundOnRef = useRef(false);

  /** The clip that's currently ≥ 50% on screen (null between clips). */
  const visibleRef = useRef<HTMLVideoElement | null>(null);

  /** Turn sound off everywhere in our state: ref and button together. */
  const resetSound = useCallback(() => {
    soundOnRef.current = false;
    setSoundOn(false);
  }, []);

  useEffect(() => {
    const scope = scopeRef.current;
    if (!scope) return;
    const videos = Array.from(scope.querySelectorAll("video"));

    // React doesn't reliably put `muted` into the server HTML, and iOS only
    // autoplays videos that are muted, so set the PROPERTY here to be sure.
    for (const video of videos) video.muted = true;

    // The video is opacity-0 over its poster until its first real frame
    // is playing. Then the data attribute fades it in (CSS in the room).
    // Without this, some browsers flash a black box between "starting"
    // and "has a frame", which looks like a glitch over the poster.
    const onFirstFrame = (event: Event) => {
      (event.currentTarget as HTMLVideoElement).dataset.playing = "";
    };
    for (const video of videos) video.addEventListener("playing", onFirstFrame, { once: true });

    // 1. Warm up: rootMargin "100% 0px" grows the viewport by one screen
    //    above and below, so this fires a screen before a clip appears.
    //    preload="auto" lets the browser start buffering. (iOS treats it
    //    as a hint and may wait for play(); either way, no harm done.)
    //    Each clip only needs this once, hence unobserve.
    const warmUp = new IntersectionObserver(
      (entries, observer) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          (entry.target as HTMLVideoElement).preload = "auto";
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: "100% 0px" },
    );

    // 2. Visibility: the callback fires each time a clip crosses 50%, in
    //    either direction. By the spec, a ratio ≥ 0.5 means it just came
    //    in past the line, and < 0.5 means it just went out.
    const visibility = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const video = entry.target as HTMLVideoElement;
          if (entry.intersectionRatio >= 0.5) {
            visibleRef.current = video;
            playClip(video, soundOnRef.current, resetSound);
          } else {
            if (visibleRef.current === video) visibleRef.current = null;
            video.pause();
          }
        }
      },
      { threshold: 0.5 },
    );

    // 3. Room: no threshold means "any pixel visible". When the last pixel
    //    of the room leaves, silence everything. The visibility observer
    //    already paused each clip, but sound state is room-level, so it's
    //    reset here: she never scrolls back into a room that's suddenly
    //    loud.
    const room = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) return;
      resetSound();
      visibleRef.current = null;
      for (const video of videos) {
        video.muted = true;
        video.pause();
      }
    });

    for (const video of videos) {
      warmUp.observe(video);
      visibility.observe(video);
    }
    room.observe(scope);

    // Cleanup on unmount (and on dev-mode re-runs): stop observing and
    // drop the listeners, so nothing keeps calling into a dead component.
    return () => {
      warmUp.disconnect();
      visibility.disconnect();
      room.disconnect();
      for (const video of videos) video.removeEventListener("playing", onFirstFrame);
    };
  }, [resetSound]);

  /**
   * The button. This runs INSIDE her tap, which is exactly what matters
   * on iOS: calling play() with sound from a real user gesture is what
   * unlocks audio for that clip. So turning sound on doesn't just flip
   * `muted`, it calls play() again from within the tap. That also starts
   * a clip that Low Power Mode had blocked.
   */
  const toggleSound = () => {
    const next = !soundOnRef.current;
    soundOnRef.current = next;
    setSoundOn(next);

    const video = visibleRef.current;
    if (!video) return; // between clips: the next one picks up the state
    if (next) playClip(video, true, resetSound);
    else video.muted = true;
  };

  return (
    <div ref={scopeRef} className="relative">
      {/*
        The sound button, ONE for the whole room.

        `sticky` + a zero-height wrapper: the wrapper takes up no space in
        the layout, and its sticky offset (one screen minus 4.5rem) holds
        the button near the bottom of the screen for as long as the clips
        are scrolling past. When the room ends, the wrapper reaches the
        bottom of its container and scrolls away with the last clip.

        z-10 keeps it above the clips, which come later in the DOM.
      */}
      <div className="sticky top-[calc(100svh-4.5rem)] z-10 h-0">
        <button
          type="button"
          onClick={toggleSound}
          // min-h-11 = 44px, the minimum comfortable tap target on iPhone.
          // A Night chip behind paper text keeps it readable (AA) over any
          // frame of video, bright or dark.
          className="label inline-flex min-h-11 items-center bg-night/70 px-4 text-paper backdrop-blur-sm"
        >
          {soundOn ? "Sound on" : "Tap for sound"}
        </button>
      </div>

      {children}
    </div>
  );
}
