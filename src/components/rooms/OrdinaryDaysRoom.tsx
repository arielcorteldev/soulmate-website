/**
 * OrdinaryDaysRoom.tsx — Room III, "Ordinary Days": a grid of every day.
 *
 * All the ordinary days at once, as a calm grid of same-size cropped
 * photos with balanced whitespace between them. Tapping one opens it
 * full-size (the viewer arrives in the next step):
 *
 *   phone: 3 columns          desktop: 4 columns
 *   ┌──┐ ┌──┐ ┌──┐            ┌──┐  ┌──┐  ┌──┐  ┌──┐
 *   │  │ │  │ │  │            │  │  │  │  │  │  │  │
 *   └──┘ └──┘ └──┘            └──┘  └──┘  └──┘  └──┘
 *   ┌──┐ ┌──┐ ┌──┐            ┌──┐  ┌──┐  ┌──┐  ┌──┐
 *   │  │ │  │ │  │            │  │  │  │  │  │  │  │
 *   └──┘ └──┘ └──┘            └──┘  └──┘  └──┘  └──┘
 *   every cell 4:5, photo cropped to fill it (object-cover)
 *
 * How it stays different from the Overture's contact sheet (also a grid
 * of cropped photos):
 *   Overture: 3:4 cells, 6px ink lines, one screen, looked at.
 *   Room III: 4:5 cells, wide paper gaps, scrolls, tapped to open.
 *
 * Division of labour (same split as Room II):
 *   OrdinaryDaysRoom (this file, Server Component): WHAT is shown. The
 *     grid, the cells and the photos, rendered to HTML on the server.
 *   OrdinaryDaysReveal (client component): HOW it appears. It unmasks
 *     the cells once, row by row, as they scroll in.
 */
import type { DisplayPlate, Room } from "@/content/types";
import { RoomSection } from "@/components/rooms/RoomSection";
import { PlateImage } from "@/components/PlateImage";
import { OrdinaryDaysReveal } from "@/components/rooms/OrdinaryDaysReveal";

interface OrdinaryDaysRoomProps {
  room: Room;
  plates: DisplayPlate[];
}

/**
 * The `sizes` hint: each cell is about a third of a phone screen and a
 * quarter of a desktop one. Slightly generous (it ignores the gaps and
 * side padding), so the browser never picks a file that's too small.
 * Every cell is the same size, so one value fits every photo.
 */
const CELL_SIZES = "(min-width: 768px) 25vw, 34vw";

export function OrdinaryDaysRoom({ room, plates }: OrdinaryDaysRoomProps) {
  return (
    <RoomSection room={room}>
      {/* No photos yet: show the heading only, like Rooms I and II. */}
      {plates.length > 0 && (
        // OrdinaryDaysReveal renders this wrapper and opens the masks
        // inside it; everything below is still rendered here, on the server.
        <OrdinaryDaysReveal className="mt-16 md:mt-24">
          {/* The grid. Columns are equal (grid-cols-N = repeat(N, 1fr)),
              and each cell's height comes from its 4:5 aspect ratio, so
              every cell is exactly the same size, whatever the photo.

              Gaps: on phones the gap equals the 16px side padding
              (RoomSection's px-4), so the whitespace between photos
              matches the whitespace at the screen edges: that's the
              "balanced" look. Desktop's 80px side padding would make the
              cells too small on a tablet, so the gap grows in two steps
              (48px, then 80px on wide screens). */}
          <ul className="grid grid-cols-3 gap-4 md:grid-cols-4 md:gap-12 lg:gap-20">
            {plates.map((plate) => (
              <li key={plate.id}>
                {/* The cell is a real <button>, because tapping it will open
                    the photo full-size (the viewer is the next build step;
                    until then the button does nothing). A button gets
                    keyboard focus and Enter/Space for free, which a
                    clickable <div> wouldn't.

                    aria-label replaces the button's contents for screen
                    readers, so it says what the button DOES plus what the
                    photo shows. The image's own alt would otherwise be
                    read without saying that it opens.

                    - group: lets the photo inside react to the button's
                      hover and focus (group-hover:, group-focus-visible:).
                    - aspect-[4/5]: the cell's fixed shape.
                    - The focus ring comes from globals.css (chili outline on
                      :focus-visible), and stays visible: the mask clips the
                      inner div, never the button itself. */}
                <button
                  type="button"
                  data-od-open
                  aria-label={`Open photo: ${plate.alt}`}
                  className="group relative block aspect-[4/5] w-full cursor-pointer"
                >
                  {/* The mask: OrdinaryDaysReveal opens this with clip-path.
                      A separate inner layer (not the button) so the mask
                      never hides the keyboard focus ring.

                      motion-safe:[clip-path:inset(100%_0_0_0)] is the CLOSED
                      mask, already in the server HTML, so the photo never
                      flashes before the JS opens it (same as Room II).
                      motion-safe: means it only applies when Reduce Motion
                      is off, so a reduced-motion visitor never gets a
                      hidden photo that nothing will open.

                      overflow-hidden: keeps the hover zoom below inside the
                      cell, so the photo grows within its frame. */}
                  <div
                    data-od-reveal
                    className="absolute inset-0 overflow-hidden motion-safe:[clip-path:inset(100%_0_0_0)]"
                  >
                    {/* The photo fills the whole cell and object-cover crops
                        what doesn't fit, centred. absolute inset-0 + size-full
                        set BOTH width and height, which overrides PlateImage's
                        own aspect-ratio lock (that only matters when one side
                        is auto), so every photo takes the cell's 4:5 shape.

                        Hover (desktop) or keyboard focus: the photo zooms to
                        105% inside its cell, the same slow move as the
                        Overture's spotlight. Tailwind v4's hover: only applies
                        on devices that can hover, so a phone never gets a
                        "stuck" zoom after a tap. motion-safe: Reduce Motion
                        gets no zoom. */}
                    <PlateImage
                      plate={plate}
                      sizes={CELL_SIZES}
                      className="absolute inset-0 size-full transition-transform duration-[1400ms] ease-archive motion-safe:group-hover:scale-105 motion-safe:group-focus-visible:scale-105"
                    />
                  </div>
                </button>
              </li>
            ))}
          </ul>
        </OrdinaryDaysReveal>
      )}
    </RoomSection>
  );
}
