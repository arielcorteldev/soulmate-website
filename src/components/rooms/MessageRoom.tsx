/**
 * MessageRoom.tsx — the Coda: a video message from Ariel.
 *
 * One vertical video on Night, the emotional close. Only the Appendix
 * (WallRoom) follows it, still on Night.
 *
 *   ┌──────────────────────────┐
 *   │ Coda · [Room name]       │  RoomSection: marker + heading, on Night
 *   │ [Heading]                │
 *   ├──────────────────────────┤ ─┐
 *   │        ┌──────┐          │  │ the stage: exactly one screen tall,
 *   │        │poster│          │  │ edge to edge
 *   │        └──────┘          │  │
 *   │         [Play]           │  │ ← the one button (MessagePlayer)
 *   └──────────────────────────┘ ─┘
 *
 * The frame arrives masked down to a small window in the middle of the
 * stage and opens to full-bleed by itself once it's centred. Then it waits
 * on the poster: her tap starts the video with sound (see MessagePlayer
 * for why playback must be a tap).
 *
 * The frame is two layers, like the Interlude's clips:
 *   <video>   (top)    transparent until its first frame plays
 *   <Image>   (under)  the poster: optimised, sized, blur placeholder
 *
 * This file is a Server Component: it renders WHAT is shown. The client
 * wrapper, MessagePlayer, finds the stage, frame and video through the
 * data-message-* attributes below, so the two files agree on markers, not
 * on class names.
 */
import Image from "next/image";
import type { MovingPicture, Room } from "@/content/types";
import { RoomSection } from "@/components/rooms/RoomSection";
import { MessagePlayer } from "@/components/rooms/MessagePlayer";

interface MessageRoomProps {
  room: Room;
  video: MovingPicture;
}

export function MessageRoom({ room, video }: MessageRoomProps) {
  return (
    <RoomSection room={room} tone="night">
      <MessagePlayer>
        {/*
          The stage. -mx-4 md:-mx-20 cancels RoomSection's side padding
          exactly, so the stage spans the full screen width without ever
          overflowing. h-screen-stable = 100svh, so iOS's collapsing toolbar
          never makes it jump. `relative` anchors the Play button.
        */}
        <div
          data-message-stage=""
          className="h-screen-stable relative -mx-4 mt-16 flex items-center justify-center md:-mx-20 md:mt-24"
        >
          {/*
            The frame. Same sizing as the Interlude's vertical clips:
              phone   → fills the stage (both sides set, so the inline
                        aspect-ratio is ignored and object-cover crops the
                        small difference between 9:16 and the screen)
              desktop → full height, width from the aspect-ratio, centred
                        on Night like a cinema screen

            motion-safe:[clip-path:inset(34%)] is the CLOSED small window,
            already in the server HTML so the full frame never flashes
            before the JS takes over. 34% off each side leaves a window
            32% of the frame's size, the same start as the Interlude's hero
            (HERO_START_INSET), so the two rooms open the same way.
            motion-safe: means Reduce Motion gets the full frame from the
            start, and nothing needs to open it.
          */}
          <div
            data-message-frame=""
            className="relative h-full w-full overflow-hidden motion-safe:[clip-path:inset(34%)] md:w-auto md:max-w-full"
            // The video's own shape, from the poster's real pixels.
            style={{ aspectRatio: `${video.poster.width} / ${video.poster.height}` }}
          >
            <Image
              src={video.poster}
              // Empty alt: the <video> on top carries the description, so a
              // screen reader doesn't announce the message twice.
              alt=""
              fill
              // Phone: full width. Desktop: full height × 9/16 ≈ 57vh wide.
              sizes="(min-width: 768px) 57vh, 100vw"
              placeholder="blur"
              className="object-cover"
            />
            <video
              src={video.src}
              aria-label={video.alt}
              // playsInline: otherwise iPhone jumps to its own fullscreen
              // player. NOT muted and NOT loop, unlike the Interlude: this
              // is a spoken message, started by her tap, played once, and
              // it rests on its last frame when it ends.
              playsInline
              // Download nothing until she's near. MessagePlayer switches
              // this to "auto" a screen before the stage arrives.
              preload="none"
              // Hidden over the poster until its first frame plays, then a
              // soft fade (MessagePlayer sets data-playing).
              className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-700 ease-archive data-[playing]:opacity-100"
            />
          </div>
        </div>
      </MessagePlayer>
    </RoomSection>
  );
}
