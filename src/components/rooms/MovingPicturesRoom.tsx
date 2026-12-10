/**
 * MovingPicturesRoom.tsx — the Interlude, "Moving Pictures".
 *
 * The lights go down: a Night room of full-screen clips, stacked one
 * screen each, scrolled straight down.
 *
 *   ┌──────────────────────────┐
 *   │ Interlude · Moving Pict. │  RoomSection: marker + heading, on Night
 *   │ The lights *go down*     │
 *   ├──────────────────────────┤ ─┐
 *   │        clip 1 (hero)     │  │ one screen each (.h-screen-stable),
 *   ├──────────────────────────┤  │ edge to edge (breaks out of the
 *   │        clip 2            │  │ section's side padding)
 *   ├──────────────────────────┤  │
 *   │        clip 3 …          │  │
 *   └──────────────────────────┘ ─┘
 *
 * Each screen is two layers in the same frame:
 *
 *   <video>   (top)    transparent until it has a frame to show
 *   <Image>   (under)  the poster: optimised, sized, blur placeholder
 *
 * So the poster is visible immediately, and the video simply covers it
 * once it starts playing. We don't use the <video poster="…"> attribute
 * because that would load the full-size JPG unoptimised; next/image gives
 * the phone a right-sized file and the blur preview for free.
 *
 * This file is a Server Component: it renders WHAT is shown. The client
 * parts wrap it and decide how it behaves:
 *   - MovingPicturesPlayer: plays the clip on screen, pauses the rest,
 *     owns the one "Tap for sound" button
 *   - MovingPicturesExpand: the Night fade, and the hero's small-frame →
 *     full-bleed expand. It finds the hero through the data-hero-*
 *     attributes below, so the two files agree on markers, not classes.
 */
import Image from "next/image";
import type { DisplayMovingPicture, Room } from "@/content/types";
import { RoomSection } from "@/components/rooms/RoomSection";
import { MovingPicturesPlayer } from "@/components/rooms/MovingPicturesPlayer";
import { MovingPicturesExpand } from "@/components/rooms/MovingPicturesExpand";

interface MovingPicturesRoomProps {
  room: Room;
  /** Already shaped by getMovingPictures(): orientation is attached. */
  clips: DisplayMovingPicture[];
}

/* ------------------------------------------------------------------ */
/* Frame shape per orientation                                         */
/* ------------------------------------------------------------------ */

/**
 * How a clip's frame is sized inside its one-screen stage.
 *
 * Phone (default): a vertical clip fills the whole screen (w-full h-full;
 * when BOTH sides are set, the inline aspect-ratio is ignored and
 * object-cover crops the tiny difference between the clip's 9:16 and the
 * phone's screen shape).
 *
 * Desktop (md:): filling a wide screen with a vertical clip would crop it
 * to a thin horizontal strip of someone's face. So the frame keeps the
 * full screen HEIGHT and lets the inline aspect-ratio work out the width,
 * leaving Night on both sides, like a cinema screen in a dark room.
 * md:max-w-full stops it ever being wider than the screen (a square clip
 * on a tall iPad, say); if it hits that, object-cover crops a little.
 *
 * Landscape clips (none yet) are the reverse on every screen: full WIDTH,
 * height from the ratio, never taller than the stage. Forcing one to
 * fill a vertical phone screen would throw away most of the picture.
 */
const FRAME_CLASSES: Record<DisplayMovingPicture["orientation"], string> = {
  portrait: "h-full w-full md:w-auto md:max-w-full",
  square: "h-full w-full md:w-auto md:max-w-full",
  landscape: "w-full max-h-full",
};

/**
 * The `sizes` hint for the poster, matching FRAME_CLASSES.
 * Portrait on desktop is full height × 9/16 ≈ 57% of the viewport HEIGHT
 * wide, so the hint is in vh: a wide monitor shouldn't fetch a poster
 * sized for 100vw when it shows one about a third of that.
 */
const POSTER_SIZES: Record<DisplayMovingPicture["orientation"], string> = {
  portrait: "(min-width: 768px) 57vh, 100vw",
  square: "(min-width: 768px) 100vh, 100vw",
  landscape: "100vw",
};

export function MovingPicturesRoom({ room, clips }: MovingPicturesRoomProps) {
  return (
    <RoomSection room={room} tone="night">
      {/*
        -mx-4 md:-mx-20 cancels RoomSection's side padding (px-4 md:px-20)
        exactly, so each stage spans the full screen width. Because it's
        an exact cancel, never more, it can't cause horizontal overflow.

        space-y-[12svh] leaves a band of Night between clips, so two
        full-bleed videos never butt against each other and read as one
        picture.

        It's a plain BLOCK with margins, deliberately not `flex flex-col
        gap-…`: GSAP silently turns off pin spacing when a pinned element's
        parent is display:flex. The hero stage is pinned, and without pin
        spacing clip 2 scrolls straight over it before it can expand.
      */}
      <MovingPicturesExpand>
        <MovingPicturesPlayer>
          <div className="-mx-4 mt-16 space-y-[12svh] md:-mx-20 md:mt-24">
            {clips.map((clip, index) => (
              // The stage: exactly one screen tall (svh, so iOS's collapsing
              // toolbar never makes it jump), with the frame centred in it.
              // The FIRST clip is the hero: its stage pins and its frame
              // expands (MovingPicturesExpand). `undefined` omits the
              // attribute entirely on every other clip.
              <div
                key={clip.id}
                data-hero-stage={index === 0 ? "" : undefined}
                className="h-screen-stable flex items-center justify-center"
              >
                {/*
                  The frame. The hero's is opened by the pin (data-hero-frame);
                  every LATER clip unmasks once as it enters (data-clip-reveal).

                  motion-safe:[clip-path:inset(100%_0_0_0)] is that later
                  clips' CLOSED mask, already in the server HTML so no clip
                  flashes before the JS opens it: the same pattern as Room
                  II's photos. motion-safe: means Reduce Motion visitors
                  never get a hidden clip that nothing will open.
                */}
                <div
                  data-hero-frame={index === 0 ? "" : undefined}
                  data-clip-reveal={index === 0 ? undefined : ""}
                  className={`relative overflow-hidden ${FRAME_CLASSES[clip.orientation]} ${
                    index === 0 ? "" : "motion-safe:[clip-path:inset(100%_0_0_0)]"
                  }`}
                  // The clip's own shape, from the poster's real pixels. Only
                  // takes effect where one side is left free (desktop, or a
                  // landscape clip); see FRAME_CLASSES.
                  style={{ aspectRatio: `${clip.poster.width} / ${clip.poster.height}` }}
                >
                  <Image
                    src={clip.poster}
                    // Empty alt = "decorative": the <video> on top carries the
                    // description. Giving both the alt would make a screen
                    // reader announce the same clip twice.
                    alt=""
                    fill
                    sizes={POSTER_SIZES[clip.orientation]}
                    placeholder="blur"
                    className="object-cover"
                  />
                  <video
                    src={clip.src}
                    // Read by screen readers instead of the (invisible) poster.
                    aria-label={clip.alt}
                    // The three attributes iOS needs for silent inline autoplay:
                    //   muted       — iOS only autoplays silent videos
                    //   playsInline — otherwise iPhone opens it fullscreen
                    //   loop        — short clips keep going while she watches
                    // Caveat: React doesn't reliably write `muted` into the
                    // server HTML (a long-standing React quirk), so the player
                    // that comes next also sets `video.muted = true` in JS.
                    muted
                    playsInline
                    loop
                    // Download NOTHING until playback starts. With 5+ clips of
                    // ~4 MB each, letting the browser preload them all would
                    // cost her 20+ MB of data on page load. The player switches
                    // each clip to preload="auto" a screen before it arrives.
                    preload="none"
                    // Hidden over the poster until its first frame plays, then
                    // a soft fade (the player sets data-playing). The ease is
                    // the CSS twin of expo.out, so it feels like the rest.
                    className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-700 ease-archive data-[playing]:opacity-100"
                  />
                </div>
              </div>
            ))}
          </div>
        </MovingPicturesPlayer>
      </MovingPicturesExpand>
    </RoomSection>
  );
}
