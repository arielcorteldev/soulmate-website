/**
 * MovingPicturesRoom.tsx — the Interlude, "Moving Pictures".
 *
 * The lights go down: a Night room holding ONE video, Ariel's POV edit
 * of the moments he filmed of her. (It used to be a stack of five clips;
 * one edit reads as a single piece instead of a feed.)
 *
 *   ┌──────────────────────────┐
 *   │ Interlude · Moving Pict. │  RoomSection: marker + heading, on Night
 *   │ [heading]                │
 *   ├──────────────────────────┤ ─┐
 *   │                          │  │ one screen (.h-screen-stable), edge to
 *   │        the video         │  │ edge (breaks out of the section's
 *   │                          │  │ side padding)
 *   └──────────────────────────┘ ─┘
 *
 * The frame is two layers:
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
 *   - MovingPicturesPlayer: plays the video while it's on screen, pauses
 *     it when it isn't, owns the "Tap for sound" button
 *   - MovingPicturesExpand: the Night fade, and the frame's opening move.
 *     It finds the frame through the data-hero-* attributes below, so the
 *     two files agree on markers, not classes.
 */
import Image from "next/image";
import type { MovingPicture, Room } from "@/content/types";
import { RoomSection } from "@/components/rooms/RoomSection";
import { MovingPicturesPlayer } from "@/components/rooms/MovingPicturesPlayer";
import { MovingPicturesExpand } from "@/components/rooms/MovingPicturesExpand";

interface MovingPicturesRoomProps {
  room: Room;
  /** The one video, read straight from content/movingPictures.ts. */
  video: MovingPicture;
}

export function MovingPicturesRoom({ room, video }: MovingPicturesRoomProps) {
  return (
    <RoomSection room={room} tone="night">
      <MovingPicturesExpand>
        <MovingPicturesPlayer>
          {/*
            The stage: exactly one screen tall (svh, so iOS's collapsing
            toolbar never makes it jump), with the frame centred in it.

            -mx-4 md:-mx-20 cancels RoomSection's side padding (px-4
            md:px-20) exactly, so the stage spans the full screen width.
            Because it's an exact cancel, never more, it can't cause
            horizontal overflow.

            data-hero-stage: MovingPicturesExpand starts the opening move
            when this stage's centre reaches the middle of the screen.
          */}
          <div
            data-hero-stage=""
            className="h-screen-stable -mx-4 mt-16 flex items-center justify-center md:-mx-20 md:mt-24"
          >
            {/*
              The frame, sized for a vertical video:

              Phone (default): it fills the whole screen (w-full h-full;
              when BOTH sides are set, the inline aspect-ratio is ignored
              and object-cover crops the tiny difference between the
              video's 9:16 and the phone's screen shape).

              Desktop (md:): filling a wide screen with a vertical video
              would crop it to a thin strip of someone's face. So the frame
              keeps the full screen HEIGHT and the inline aspect-ratio works
              out the width, leaving Night on both sides, like a cinema
              screen in a dark room. md:max-w-full stops it ever being wider
              than the screen (a square edit on a tall iPad, say).

              data-hero-frame: the element whose clip-path opens.
            */}
            <div
              data-hero-frame=""
              className="relative h-full w-full overflow-hidden md:w-auto md:max-w-full"
              // The video's own shape, from the poster's real pixels. Only
              // takes effect on desktop, where one side is left free.
              style={{ aspectRatio: `${video.poster.width} / ${video.poster.height}` }}
            >
              <Image
                src={video.poster}
                // Empty alt = "decorative": the <video> on top carries the
                // description. Giving both the alt would make a screen
                // reader announce the same video twice.
                alt=""
                fill
                // Desktop: full height × 9/16 ≈ 57% of the viewport HEIGHT
                // wide, so the hint is in vh. A wide monitor shouldn't
                // fetch a poster sized for 100vw when it shows a third of it.
                sizes="(min-width: 768px) 57vh, 100vw"
                placeholder="blur"
                className="object-cover"
              />
              <video
                src={video.src}
                // Read by screen readers instead of the (invisible) poster.
                aria-label={video.alt}
                // The three attributes iOS needs for silent inline autoplay:
                //   muted       — iOS only autoplays silent videos
                //   playsInline — otherwise iPhone opens it fullscreen
                //   loop        — it keeps going while she watches
                // Caveat: React doesn't reliably write `muted` into the
                // server HTML (a long-standing React quirk), so the player
                // also sets `video.muted = true` in JS.
                muted
                playsInline
                loop
                // Download NOTHING on page load: the edit is several MB and
                // the room is far down the page. The player switches it to
                // preload="auto" a screen before it arrives.
                preload="none"
                // Hidden over the poster until its first frame plays, then
                // a soft fade (the player sets data-playing). The ease is
                // the CSS twin of expo.out, so it feels like the rest.
                className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-700 ease-archive data-[playing]:opacity-100"
              />
            </div>
          </div>
        </MovingPicturesPlayer>
      </MovingPicturesExpand>
    </RoomSection>
  );
}
