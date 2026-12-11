/**
 * OvertureRoom.tsx — Room 00, the opening screen (Server Component).
 *
 * One full screen, built as two stacked layers. OvertureIntro (client) wraps
 * both and runs the timeline; everything in this file is server HTML.
 *
 *   ┌──────────────────────────────┐
 *   │ photo grid (OvertureGrid)    │ ← ON TOP: each plate clipped to
 *   │ ▯ ▯ ▯ / ▯ ▯ ▯ ▯ ▯ ▯          │   nothing at first; beat ③ unmasks
 *   ├──────────────────────────────┤   them, and the grid is the end state
 *   │ cover (names + loader)       │
 *   │        Ariel & Ivana         │ ← beat ①: letters rise
 *   │        ───────────           │ ← beat ②: hairline fills…
 *   │        013 plates            │   …while the count runs 000 → 013
 *   ├──────────────────────────────┤
 *   │ section background: ink      │ ← the lines between the plates
 *   └──────────────────────────────┘
 *
 * The names are a prelude: they fade out as the grid arrives and don't
 * come back. So the grid simply paints above them (it comes later in the
 * HTML; no z-index needed). The cover has no background of its own: the
 * ink comes from the <section>, underneath everything, and shows through
 * the gutters of the grid as the lines between plates.
 *
 * The grid's layout (12 plates, 3:4 cells, portrait vs landscape) lives in
 * OvertureGrid.tsx. Its photos are in the HTML from the start, so they're
 * already loaded by the time beat ③ reveals them. It doesn't use RoomSection: that shell is a
 * padded catalogue page with a marker and heading, and this room is
 * full-bleed. The section still has id="overture", like every room, so
 * #overture links to it.
 */
import type { Overture, OvertureEntry } from "@/content/types";
import { padPlateCount } from "@/lib/format";
import { OvertureGrid } from "./OvertureGrid";
import { OvertureIntro } from "./OvertureIntro";

interface OvertureRoomProps {
  /** Id only: used for the section's id, data-room and heading id. */
  room: OvertureEntry;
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
      // toolbar). overflow-hidden keeps the absolutely positioned layers in
      // the frame. bg-ink is the wall the grid's plates hang on.
      className="relative h-screen-stable overflow-hidden bg-ink text-paper"
    >
      <OvertureIntro>
        {/* The cover: names and loader stacked in a centred column, filling
            the section, under the grid. No bg-ink of its own: the section
            provides the ink. */}
        <div className="absolute inset-0 flex flex-col items-center justify-center px-4">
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
                it fades with the loader as the plates start unmasking from
                the centre, where it sat. */}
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

        {/* The photo grid, above the cover (later in the HTML = painted on
            top), filling the screen.
            Hidden in CSS (not JavaScript), so it never flashes on screen
            before the intro has loaded, in one of two ways:
              - motion allowed: each PLATE carries its own starting clip
                (see OvertureGrid.tsx), and beat ③ unmasks them one by one.
              - Reduce Motion: this wrapper is fully transparent
                (motion-reduce:opacity-0) and the intro crossfades it in.
            data-overture-grid is the crossfade's hook. */}
        <div data-overture-grid className="absolute inset-0 motion-reduce:opacity-0">
          <OvertureGrid plates={overture.plates} />
        </div>
      </OvertureIntro>
    </section>
  );
}
