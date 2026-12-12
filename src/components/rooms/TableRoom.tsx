/**
 * TableRoom.tsx — Room I, "At the Table": a stack of prints.
 *
 * Each plate is a print. It scrolls up, sticks at the centre of the
 * screen, and the next one slides up over it, so the pile grows date upon
 * date, like prints dropped one by one on the table:
 *
 *   stack <ul> (one block parent for ALL prints)
 *   ├─ li  sticky top:10svh  h:80svh   ← print 1, tilt −5°
 *   ├─ li  sticky top:10svh  h:80svh   ← print 2 (80svh below print 1 in flow)
 *   ├─ …                                  each arrives after 80svh more scroll
 *   ├─ li  sticky top:10svh  h:80svh   ← print 13, painted over the rest
 *   └─ spacer h:40svh                  ← the finished pile rests, then leaves
 *
 * The whole room is CSS. There's no GSAP and no "use client": the browser's
 * own scrolling does the motion, so this ships zero JavaScript. On iPhone
 * it rides native momentum scrolling, with no pin for a fast flick to
 * overshoot. Reduce Motion needs no special branch either: nothing here is
 * an animation, it's just how sticky boxes scroll, so she gets the same
 * stack. It's still "one move per screen": sticky is the only move (no
 * mask, no parallax).
 *
 * How sticky works here, and why the structure matters:
 *
 *   - A sticky element sticks only while its PARENT is on screen. If each
 *     print had its own wrapper, it would unstick as soon as its wrapper
 *     scrolled past. So every print is a direct child of the same <ul>,
 *     and the pile stays together until the <ul> itself ends.
 *   - Every slot is exactly 80svh tall, so print N+1 sits 80svh below
 *     print N in the normal flow. When print N is stuck, print N+1 needs
 *     80svh more scroll to arrive. That's "0.8 of a screen per print",
 *     the same for every print whatever its shape.
 *   - This slot height is the room's ONLY speed control. Sticky moves 1:1
 *     with her scroll, so there's no duration or ease to tune: "slower
 *     stacking" can only mean "more scroll between prints". (60svh was
 *     tried when this stack lived in Room III, and felt rushed.)
 *   - Each slot sticks at top 10svh and centres its photo, so a photo's
 *     centre sits at 10 + 80/2 = 50svh, the middle of the screen. If you
 *     change the slot height, keep top = (100 − height) / 2. A photo
 *     taller than its slot just overflows evenly and stays centred.
 *   - Later siblings paint over earlier ones by default, so the newest
 *     print lands on top without any z-index.
 *   - Sticky breaks if any ancestor has overflow: hidden (it would become
 *     the scroll container). The stack uses overflow-x: clip instead, which
 *     trims a rotated corner without creating a scroll container. html and
 *     body also use clip (globals.css), so nothing above us breaks it.
 *
 * Total hold: 13 prints × 0.8 + 0.4 rest ≈ 10.8 screens, on every device.
 * That's the documented exception to "pins last at most one screen"
 * (CLAUDE.md). Every print adds 0.8 of a screen, so adding plates to
 * Room I makes the room longer.
 */
import type { CSSProperties } from "react";
import type { DisplayPlate, Room } from "@/content/types";
import { RoomSection } from "@/components/rooms/RoomSection";
import { PlateImage } from "@/components/PlateImage";

interface TableRoomProps {
  room: Room;
  plates: DisplayPlate[];
}

/**
 * Hand-set tilt per print, in degrees, and a small sideways nudge in % of
 * the print's own width. Index = print position (print 1 uses [0]).
 *
 * One value per print (13, one for each of Room I's plates), so no two
 * prints share a lean. If plates are added, the lists wrap around
 * (see printStyle), so nothing breaks; add values here to keep them unique.
 *
 * Hand-set rather than random so the pile looks the same on every visit
 * and on the server and client alike. The signs alternate so neighbours
 * lean against each other, the way real prints land when dropped one by
 * one. Range ±2–6°: ±1–3° read as "slightly crooked" rather than "tossed
 * on a pile", and much past 6° starts reading as a gimmick instead.
 */
const TILTS = [-5, 4, -3, 6, -4.5, 2.5, -2, 5, -3.5, 4.5, -6, 3, -2.5] as const;
const NUDGES = [-4, 3, -2, 4, -3, 2, -1, 3, -2, 4, -3, 2, -1] as const;

/**
 * Print size, by orientation. Every print is full size: shape is the only
 * thing that changes it.
 *
 *   phone   → size by WIDTH (h-auto). Portraits at 64vw are about 85vw tall,
 *             well inside an 80svh slot on an iPhone. Landscapes go wider
 *             (74vw), so the two shapes feel about the same weight.
 *             Why not bigger: a TILTED print takes more width than its own
 *             (w·cos θ + h·sin θ, plus the nudge), and its shadow spreads
 *             ~36px past that. On a 390px iPhone these sizes leave 30–62px
 *             to the screen edge on every print, so no corner or shadow is
 *             clipped. (At 72vw / 86vw, the two landscape prints ran 7–12px
 *             past the edge and every shadow was cut off in a straight line.)
 *   desktop → size by HEIGHT (w-auto). Portraits take 76svh, nearly the
 *             whole slot, so a print fills most of the screen the way it
 *             does on a phone. The px cap only bites on very tall
 *             monitors. Landscapes are shorter (60svh) so they don't run
 *             wider than the screen can comfortably hold.
 *
 * Full class names in a lookup (not built from strings) so Tailwind's
 * scanner finds them: it generates CSS only for class strings it can read
 * in the source, never for ones glued together at runtime.
 */
const PRINT_SIZE = {
  portrait: "w-[64vw] h-auto md:w-auto md:h-[min(76svh,860px)]",
  square: "w-[64vw] h-auto md:w-auto md:h-[min(68svh,760px)]",
  landscape: "w-[74vw] h-auto md:w-auto md:h-[min(60svh,680px)]",
} as const;

/**
 * The `sizes` hint, by orientation: the widest each shape gets drawn.
 * Desktop values are generous on purpose (sized for a 16:10 laptop, where
 * height-based prints come out widest relative to the screen), so the
 * browser never picks a file too small and the print never looks soft.
 */
const PRINT_SIZES = {
  portrait: "(min-width: 768px) 45vw, 64vw",
  square: "(min-width: 768px) 55vw, 64vw",
  landscape: "(min-width: 768px) 65vw, 74vw",
} as const;

/** Tilt + nudge for print `index`, as an inline style. */
function printStyle(index: number): CSSProperties {
  return {
    // The individual `rotate` and `translate` properties (not `transform`),
    // so each reads as its own setting. Supported in every current browser,
    // including iOS Safari 14.5+. `% length` wraps around if there are ever
    // more prints than hand-set values.
    rotate: `${TILTS[index % TILTS.length]}deg`,
    translate: `${NUDGES[index % NUDGES.length]}% 0`,
  };
}

export function TableRoom({ room, plates }: TableRoomProps) {
  return (
    <RoomSection room={room}>
      {/* No photos yet: show the heading only. */}
      {plates.length > 0 && (
        <>
          {/*
            The stack. A plain block (never flex) holding every print as a
            sibling, so they all share one sticky parent (see the top note).

            overflow-x-clip: a tilted print's corners poke out a few pixels
            past its box. clip trims them without becoming a scroll
            container, so sticky keeps working and the page never scrolls
            sideways ("no horizontal overflow, ever").

            -mx-4 md:-mx-20 cancels RoomSection's side padding, so the stack
            runs edge to edge and that clip happens at the SCREEN edge, not
            at the padding. Otherwise the padding is a hard line that slices
            tilted corners and shadows (prints stay centred either way:
            each slot centres its print in the full width).
          */}
          <ul className="-mx-4 mt-16 overflow-x-clip md:-mx-20 md:mt-24">
            {plates.map((plate, index) => (
              // One slot per print: sticky at 10svh, exactly 80svh tall, the
              // photo centred inside it. flex here only centres the photo
              // within the slot; it's the slot's parent (the <ul>) that must
              // stay a block.
              <li key={plate.id} className="sticky top-[10svh] flex h-[80svh] items-center justify-center">
                {/* The print: tilt + nudge + shadow on a wrapper, so the
                    image itself stays a plain PlateImage.

                    The shadow is what makes the pile read as separate prints
                    lying on top of each other. Without it, two photos with
                    similar colours would merge into one collage.

                    Two layers, the way a real print on a pile casts light:
                      1. tight + dark (1px down, 3px blur): the contact edge
                         where the print touches the one beneath it.
                      2. wide + soft (12px down, 36px blur): the print
                         sitting slightly above the pile.
                    Both in ink (never pure black), so the shadow stays warm
                    like the paper. */}
                <div
                  style={printStyle(index)}
                  className="shadow-[0_1px_3px_rgb(22_21_19/0.3),0_12px_36px_rgb(22_21_19/0.32)]"
                >
                  <PlateImage
                    plate={plate}
                    sizes={PRINT_SIZES[plate.orientation]}
                    className={PRINT_SIZE[plate.orientation]}
                  />
                </div>
              </li>
            ))}
            {/* The rest: once the last print lands, the pile holds for 40svh
                more before the room scrolls away. Without this, the stack
                would end the instant the last print arrived, and it would
                leave straight away. aria-hidden: a blank spacer, nothing to
                announce. */}
            <li aria-hidden="true" className="h-[40svh]" />
          </ul>

          {/* The count, as a quiet catalogue note under the pile. No gesture
              hint: once the first print sticks, scrolling down is obviously
              the move. It's a room-level number, never on or under one
              photo, so it keeps the "photos carry no text" rule. */}
          <p className="label mt-2 text-graphite">
            {plates.length} {plates.length === 1 ? "plate" : "plates"}
          </p>
        </>
      )}
    </RoomSection>
  );
}
