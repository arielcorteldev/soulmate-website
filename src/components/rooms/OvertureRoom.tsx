/**
 * OvertureRoom.tsx — Room 00, the opening screen (Server Component).
 *
 * One full screen, built as two stacked layers. OvertureIntro (client) wraps
 * both and runs the timeline; everything in this file is server HTML.
 *
 *   ┌──────────────────────────────┐
 *   │ layer 2: opener photo        │ ← ON TOP, but clipped to nothing at
 *   │                              │   first. Beat ③ opens the clip from
 *   ├──────────────────────────────┤   the hairline out to full screen.
 *   │ layer 1: cover (ink)         │
 *   │        Ariel & Ivana         │ ← beat ①: letters rise
 *   │        ───────────           │ ← beat ②: hairline fills…
 *   │        013 plates            │   …while the count runs 000 → 013
 *   └──────────────────────────────┘
 *
 * Why the photo goes on top: clip-path can only cut an element down to a
 * shape, it can't punch a hole in one. So rather than open a hole in the
 * cover, we grow a window in the photo, starting from the hairline.
 *
 * The photo's shape depends on the SCREEN's orientation:
 *
 *   portrait (phones)              landscape (desktop, rotated phone)
 *   ┌──────────┐                   ┌──────────────────────────┐
 *   │          │                   │ ink      ┌──────┐        │
 *   │  photo   │ full-bleed,       │          │photo │ 85svh, │
 *   │ (cover)  │ cropped to fill   │          │      │ framed │
 *   └──────────┘                   └──────────┴──────┴────────┘
 *
 * A portrait photo stretched across a wide screen gets enlarged far past
 * its real pixels and cropped hard, so on landscape screens it hangs as a
 * plate instead: uncropped, at a size the file can actually support.
 *
 * The photo is in the HTML from the start, so it's already loaded by the
 * time beat ③ reveals it. It doesn't use RoomSection: that shell is a
 * padded catalogue page with a marker and heading, and this room is
 * full-bleed. The section still has id="overture" so the index nav links
 * to it.
 */
import Image from "next/image";
import type { Overture, Room } from "@/content/types";
import { padPlateCount } from "@/lib/format";
import { OvertureIntro } from "./OvertureIntro";

interface OvertureRoomProps {
  room: Room;
  overture: Overture;
  /** Total plates in the archive, from getPlateCount() (a selector fact). */
  plateCount: number;
}

export function OvertureRoom({ room, overture, plateCount }: OvertureRoomProps) {
  const headingId = `${room.id}-heading`;
  const [first, second] = overture.names;
  const plateWord = plateCount === 1 ? "plate" : "plates";

  return (
    <section
      id={room.id}
      aria-labelledby={headingId}
      data-room={room.id}
      // h-screen-stable = 100svh (never 100vh, which jumps with Safari's
      // toolbar). overflow-hidden keeps the full-bleed photo in the frame.
      className="relative h-screen-stable overflow-hidden bg-ink text-paper"
    >
      <OvertureIntro>
        {/* Layer 1: the cover. Solid ink, names and loader stacked in a
            centred column, filling the section. On landscape screens it
            stays visible around the photo plate as the ink "wall". */}
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-ink px-4">
          {/* The page's only <h1>: the names are the title of the archive.
              - whitespace-nowrap + a vw-based size keep "Ariel & Ivana" on
                ONE line at every width. The intro splits it into lines, and
                one line means a resize can't re-wrap it mid-animation.
              - clamp(48px, 18vw, 176px): about 70px on an iPhone, capped on
                big screens.
              - leading-[1.1] gives the line mask room for the italic "&".
              - motion-safe:invisible hides it ONLY when motion is allowed,
                until the timeline shows it (no flash of finished names).
                With Reduce Motion it's visible without any JavaScript. */}
          <h1
            id={headingId}
            data-overture-names
            className="font-serif text-[clamp(3rem,18vw,11rem)] leading-[1.1] font-normal tracking-[-0.01em] whitespace-nowrap motion-safe:invisible"
          >
            {/* "&" is a typographic choice, not personal content, so it's
                written here rather than in overture.ts. Italic, like the
                emotional word in every room heading. */}
            {first} <em className="italic">&amp;</em> {second}
          </h1>

          {/* Beat ②: the plate-count loader. Rendered in its FINISHED state
              ("013 plates", full hairline). The intro rewinds it to 000 and
              counts up. Hidden by motion-safe:invisible, like the names,
              until the timeline reaches it. */}
          <div data-overture-loader className="mt-10 flex flex-col items-center gap-4 motion-safe:invisible">
            {/* The hairline. origin-left so it fills left to right. In beat ③
                the photo's clip starts as exactly this line's rectangle, so
                the line itself becomes the slit. */}
            <div data-overture-line className="h-px w-[min(60vw,24rem)] origin-left bg-paper-line" />

            {/* paper-line on ink ≈ 12:1 contrast. (Graphite, used for labels
                on paper, would fail AA on this dark ground.) tabular-nums
                gives every digit the same width, so the label doesn't jitter. */}
            <p className="label text-paper-line tabular-nums">
              {/* Sighted users see the counter. Screen readers get one clean
                  sentence instead of hearing "000, 001, 002…" as it changes. */}
              <span aria-hidden="true">
                {/* data-count carries the target as a number, so the client
                    never has to parse it back out of "013". */}
                <span data-overture-count data-count={plateCount}>
                  {padPlateCount(plateCount)}
                </span>{" "}
                {plateWord}
              </span>
              <span className="sr-only">
                {plateCount} {plateWord} in the archive
              </span>
            </p>
          </div>
        </div>

        {/* Layer 2: the opener photo, above the cover.
            motion-safe:[clip-path:inset(50%_0_50%_0)] clips it to a
            zero-height line (top and bottom insets meet in the middle), so
            it's invisible until beat ③ opens it.
            motion-reduce:opacity-0 is the Reduce Motion version: no clip,
            just fully transparent, so the names show first and the intro
            crossfades the photo in. Both are CSS, not JavaScript, so the
            photo never flashes on screen before the intro has loaded.

            Portrait screens: `absolute inset-0`, the full screen.
            Landscape screens (the `landscape:` variant = the
            `orientation: landscape` media query): the plate. inset-auto
            releases the four edges, top/left 1/2 + -translate-1/2 centres
            it, and h-[85svh] sets its height. Its width then comes from
            landscape:aspect-(--plate-ratio), explained below. */}
        <div
          data-overture-photo
          className="absolute inset-0 motion-safe:[clip-path:inset(50%_0_50%_0)] motion-reduce:opacity-0 landscape:inset-auto landscape:top-1/2 landscape:left-1/2 landscape:aspect-(--plate-ratio) landscape:h-[85svh] landscape:-translate-x-1/2 landscape:-translate-y-1/2"
          // The photo's own ratio (1800 / 2400 = 3:4), read from the static
          // import, so the plate never crops the photo, and a different photo
          // later frames itself correctly.
          //
          // Passed as a CSS variable, and applied only through the
          // `landscape:` class above. It can't be a plain inline aspectRatio:
          // an absolutely positioned box with an aspect-ratio takes its
          // height from the ratio and ignores inset-0, which would shrink the
          // portrait full-bleed photo to a 3:4 box at the top of the screen.
          style={{ "--plate-ratio": `${overture.opener.width} / ${overture.opener.height}` } as React.CSSProperties}
        >
          {/* `fill` stretches the image over this positioned wrapper, and
              object-cover crops it to the wrapper's shape (a no-op on the
              landscape plate, whose ratio already matches the photo).
              `sizes` tells the browser how wide the image will be DRAWN, so
              it downloads a matching file from the srcset:
                - landscape: the plate is 85vh tall × 3/4 wide ≈ 64vh
                - portrait: object-cover scales the 3:4 photo to the full
                  screen HEIGHT, then crops the sides. So it's drawn
                  100vh × 3/4 = 75vh wide, wider than the screen (100vw).
                  On an iPhone that's about 630px × 3 (Retina) ≈ 1900
                  device pixels. "100vw" here would fetch a file one third
                  of that.
              `preload` (Next 16's replacement for the deprecated `priority`):
              this is the first big image on the page (the LCP image), so the
              browser fetches it right away instead of waiting to discover it. */}
          <Image
            src={overture.opener}
            alt={overture.alt}
            fill
            preload
            sizes="(orientation: landscape) 64vh, 75vh"
            placeholder="blur"
            className="object-cover"
            // object-position from the content's focal point. Only matters for
            // the portrait full-bleed crop. An inline style, not a Tailwind
            // class: Tailwind only generates classes it finds written out in
            // the source, so a class built from data at runtime
            // (object-[70%_65%]) would have no CSS behind it.
            style={{ objectPosition: overture.focus ?? "50% 50%" }}
          />
        </div>
      </OvertureIntro>
    </section>
  );
}
