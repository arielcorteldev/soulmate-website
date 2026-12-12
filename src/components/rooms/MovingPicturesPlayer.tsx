/**
 * MovingPicturesPlayer.tsx — the controller for the Interlude's one video.
 *
 * The video itself is rendered by MovingPicturesRoom (a Server Component)
 * and passed in as `children`. This client component never renders it;
 * it finds it in its own subtree and drives it, the same split as
 * ElsewhereParallax reading the collage's markup.
 *
 * Three observers, three jobs:
 *
 *   warmUp      one screen BEFORE the video arrives → preload="auto"
 *               (start buffering, so it's ready when she gets there)
 *
 *   visibility  the video is ≥ 50% on screen → play it; below 50% → pause
 *
 *   room        the whole room leaves the screen → re-mute and reset the
 *               button. Coming back always starts silent.
 *
 *   scroll ──► warmUp ──► visibility ──► play / pause
 *                                ▲
 *   button ── sound on/off ──────┘  (playback picks up the state)
 *
 * Reduce Motion: the video NEVER autoplays. A looping video that starts
 * on its own and can't be paused fails accessibility (WCAG 2.2.2), and
 * someone who asked their phone for less motion shouldn't get moving
 * pictures uninvited. The same button becomes "Tap to play" / "Pause",
 * and a tapped video plays with sound (she chose it).
 *
 * IntersectionObserver instead of scroll listeners: the browser does the
 * geometry off the main thread and only calls us when something CROSSES a
 * threshold. It works the same with Lenis (desktop) and native iOS scroll,
 * because Lenis still moves the real page scroll position.
 */
"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { MQ } from "@/lib/motion";

/* ------------------------------------------------------------------ */
/* Reduce Motion, read live                                            */
/* ------------------------------------------------------------------ */

/**
 * The OS "Reduce Motion" setting, as React state that updates when she
 * flips it. useSyncExternalStore is React's built-in way to read a value
 * that lives OUTSIDE React (here, a media query) and re-render when it
 * changes, without the useState + useEffect dance (which renders once
 * with the wrong value first).
 *
 * The server has no screen to ask, so getServerSnapshot says "false"
 * (motion allowed); the browser then corrects it while hydrating.
 */
function subscribeReduced(onChange: () => void) {
  const query = window.matchMedia(MQ.reduced);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}
const isReduced = () => window.matchMedia(MQ.reduced).matches;

function usePrefersReducedMotion() {
  return useSyncExternalStore(subscribeReduced, isReduced, () => false);
}

/**
 * Start the video, with or without sound, and handle the browser saying no.
 *
 * play() returns a Promise that REJECTS when playback isn't allowed.
 * Two rejections matter:
 *
 *   NotAllowedError  The browser refused. Usually: sound was on, but the
 *                    video hasn't been "unlocked" by a tap (iOS Safari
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
function playVideo(video: HTMLVideoElement, withSound: boolean, onSoundRefused: () => void) {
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

  /** The video element, found once the room has mounted. */
  const videoRef = useRef<HTMLVideoElement | null>(null);

  /**
   * Is the video ≥ 50% on screen right now? The button reads this so a
   * tap while she's scrolled half past it doesn't start it off-screen.
   */
  const onScreenRef = useRef(false);

  /** For the button: is the video playing right now? (Reduce Motion label.) */
  const [playing, setPlaying] = useState(false);
  const reduced = usePrefersReducedMotion();

  /** Turn sound off everywhere in our state: ref and button together. */
  const resetSound = useCallback(() => {
    soundOnRef.current = false;
    setSoundOn(false);
  }, []);

  useEffect(() => {
    const scope = scopeRef.current;
    const video = scope?.querySelector("video");
    if (!scope || !video) return;
    videoRef.current = video;

    // React doesn't reliably put `muted` into the server HTML, and iOS only
    // autoplays videos that are muted, so set the PROPERTY here to be sure.
    video.muted = true;

    // The video is opacity-0 over its poster until its first real frame
    // is playing. Then the data attribute fades it in (CSS in the room).
    // Without this, some browsers flash a black box between "starting"
    // and "has a frame", which looks like a glitch over the poster.
    const onFirstFrame = () => {
      video.dataset.playing = "";
    };
    video.addEventListener("playing", onFirstFrame, { once: true });

    // Keep `playing` honest by listening to the video itself, not by
    // guessing from our own calls: play() can be refused, and the video
    // can be paused by the observers, the button, or the browser.
    const syncPlaying = () => setPlaying(!video.paused);
    video.addEventListener("play", syncPlaying);
    video.addEventListener("pause", syncPlaying);

    // 1. Warm up: rootMargin "100% 0px" grows the viewport by one screen
    //    above and below, so this fires a screen before the video appears.
    //    preload="auto" lets the browser start buffering. (iOS treats it
    //    as a hint and may wait for play(); either way, no harm done.)
    //    It only needs to happen once, hence disconnect.
    const warmUp = new IntersectionObserver(
      ([entry], observer) => {
        if (!entry.isIntersecting) return;
        video.preload = "auto";
        observer.disconnect();
      },
      { rootMargin: "100% 0px" },
    );

    // 2. Visibility: the callback fires each time the video crosses 50%,
    //    in either direction. By the spec, a ratio ≥ 0.5 means it just
    //    came in past the line, and < 0.5 means it just went out.
    const visibility = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio >= 0.5) {
          onScreenRef.current = true;
          // Reduce Motion: just remember it's on screen, so the button can
          // play it. Never start it on our own. Checked live (not once at
          // mount) so flipping the setting takes effect immediately.
          if (!isReduced()) playVideo(video, soundOnRef.current, resetSound);
        } else {
          onScreenRef.current = false;
          video.pause();
        }
      },
      { threshold: 0.5 },
    );

    // 3. Room: no threshold means "any pixel visible". When the last pixel
    //    of the room leaves, silence everything. The visibility observer
    //    already paused the video, but sound is reset here: she never
    //    scrolls back into a room that's suddenly loud.
    const room = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) return;
      resetSound();
      onScreenRef.current = false;
      video.muted = true;
      video.pause();
    });

    warmUp.observe(video);
    visibility.observe(video);
    room.observe(scope);

    // Cleanup on unmount (and on dev-mode re-runs): stop observing and
    // drop the listeners, so nothing keeps calling into a dead component.
    return () => {
      warmUp.disconnect();
      visibility.disconnect();
      room.disconnect();
      video.removeEventListener("playing", onFirstFrame);
      video.removeEventListener("play", syncPlaying);
      video.removeEventListener("pause", syncPlaying);
    };
  }, [resetSound]);

  /**
   * The button. This runs INSIDE her tap, which is exactly what matters
   * on iOS: calling play() with sound from a real user gesture is what
   * unlocks audio for the video. So turning sound on doesn't just flip
   * `muted`, it calls play() again from within the tap. That also starts
   * a video that Low Power Mode had blocked.
   */
  const toggleSound = () => {
    const video = videoRef.current;

    // Reduce Motion: the button is play/pause.
    if (isReduced()) {
      if (!video || !onScreenRef.current) return;
      if (video.paused) {
        // A real tap, so sound is allowed: she chose to watch it.
        soundOnRef.current = true;
        setSoundOn(true);
        playVideo(video, true, resetSound);
      } else {
        video.pause();
      }
      return;
    }

    const next = !soundOnRef.current;
    soundOnRef.current = next;
    setSoundOn(next);

    // Not on screen (the button is still in view at the room's edges):
    // just remember the choice; the visibility observer applies it when
    // the video comes back past 50%.
    if (!video || !onScreenRef.current) return;
    if (next) playVideo(video, true, resetSound);
    else video.muted = true;
  };

  return (
    <div ref={scopeRef} className="relative">
      {/*
        The sound button.

        `sticky` + a zero-height wrapper: the wrapper takes up no space in
        the layout, and its sticky offset (one screen minus 4.5rem) holds
        the button near the bottom of the screen while the video scrolls
        past. When the room ends, the wrapper reaches the bottom of its
        container and scrolls away with the video.

        z-10 keeps it above the video, which comes later in the DOM.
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
          {reduced ? (playing ? "Pause" : "Tap to play") : soundOn ? "Sound on" : "Tap for sound"}
        </button>
      </div>

      {children}
    </div>
  );
}
