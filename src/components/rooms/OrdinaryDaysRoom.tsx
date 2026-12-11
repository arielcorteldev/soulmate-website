/**
 * OrdinaryDaysRoom.tsx — Room III, "Ordinary Days": a grid of every day.
 *
 * All the ordinary days at once, as a calm grid of same-size cropped
 * photos with balanced whitespace between them. Tapping one opens it
 * full-size in the shared PhotoViewer:
 *
 *   phone: 3 columns              desktop: 6 columns
 *   ┌─┐    ┌─┐    ┌─┐             ┌─┐   ┌─┐   ┌─┐   ┌─┐   ┌─┐   ┌─┐
 *   └─┘    └─┘    └─┘             └─┘   └─┘   └─┘   └─┘   └─┘   └─┘
 *
 *   ┌─┐    ┌─┐    ┌─┐             ┌─┐   ┌─┐   ┌─┐   ┌─┐   ┌─┐   ┌─┐
 *   └─┘    └─┘    └─┘             └─┘   └─┘   └─┘   └─┘   └─┘   └─┘
 *   every cell 4:5, photo cropped to fill it (object-cover); small
 *   photos, lots of paper: the room is built to hold MANY photos, so
 *   the whitespace, not the photo size, sets the calm.
 *
 * How it stays different from the Overture's contact sheet (also a grid
 * of cropped photos):
 *   Overture: 3:4 cells, 6px ink lines, one screen, looked at.
 *   Room III: 4:5 cells, wide paper gaps, scrolls, tapped to open.
 *
 * Division of labour:
 *   OrdinaryDaysRoom (this file, Server Component): WHAT is shown. The
 *     grid, the cells and the photos, rendered to HTML on the server.
 *   OrdinaryDaysReveal (client): HOW it appears. It unmasks each cell
 *     once as it scrolls in.
 *   OrdinaryDaysGallery (client): what a TAP does. One listener for the
 *     whole grid opens the tapped photo in the shared PhotoViewer.
 *
 *   OrdinaryDaysGallery        ← listens for taps, owns the viewer
 *   └─ OrdinaryDaysReveal      ← opens the masks on scroll
 *      └─ grid of <button data-od-index>   ← server HTML
 */
import type { DisplayPlate, Room } from "@/content/types";
import { RoomSection } from "@/components/rooms/RoomSection";
import { PlateImage } from "@/components/PlateImage";
import { OrdinaryDaysReveal } from "@/components/rooms/OrdinaryDaysReveal";
import { OrdinaryDaysGallery } from "@/components/rooms/OrdinaryDaysGallery";

interface OrdinaryDaysRoomProps {
  room: Room;
  plates: DisplayPlate[];
}

/**
 * The `sizes` hint: each cell is about a quarter of a phone screen and a
 * ninth of a desktop one (6 columns minus the wide gaps). Rounded up, so
 * the browser never picks a file that's too small. Small cells mean small
 * downloads, which matters here: this room will hold a lot of photos.
 * Every cell is the same size, so one value fits every photo.
 */
const CELL_SIZES = "(min-width: 768px) 12vw, 26vw";

export function OrdinaryDaysRoom({ room, plates }: OrdinaryDaysRoomProps) {
  return (
    <RoomSection room={room}>
      {/* No photos yet: show the heading only, like Rooms I and II. */}
      {plates.length > 0 && (
        // The two client wrappers (taps outside, reveals inside) receive
        // the grid as children; the grid itself is still rendered here, on
        // the server. The gallery also gets the plates as data, because
        // the viewer draws the full-size photo itself.
        <OrdinaryDaysGallery plates={plates}>
          <OrdinaryDaysReveal className="mt-16 md:mt-24">
            {/* The grid. Columns are equal (grid-cols-N = repeat(N, 1fr)),
                and each cell's height comes from its 4:5 aspect ratio, so
                every cell is exactly the same size, whatever the photo.

                Gaps (the same across and down, so the paper reads evenly):
                  phone    3 cols, 40px gap → cells about 90px wide on an
                           iPhone, the gap almost half a photo's width
                  tablet   6 cols, 32px gap (a bigger gap would shrink the
                           cells to stamps at 768px)
                  desktop  6 cols, 64px → 80px on wide screens; at 1440px a
                           cell is about 150px wide with 80px of paper
                           around it
                The whitespace is the point: there will be a lot of photos
                here, and generous gaps keep a long grid feeling calm instead
                of crowded. Make photos smaller before making gaps tighter. */}
            <ul className="grid grid-cols-3 gap-10 md:grid-cols-6 md:gap-8 lg:gap-16 xl:gap-20">
              {plates.map((plate, index) => (
                <li key={plate.id}>
                  {/* The cell is a real <button>, because tapping it opens
                      the photo full-size. A button gets keyboard focus and
                      Enter/Space for free, which a clickable <div> wouldn't.

                      data-od-index: which photo this is. OrdinaryDaysGallery
                      reads it off the tapped button to know what to open,
                      and uses it to hand focus back to this cell when the
                      viewer closes.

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
                    data-od-index={index}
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
        </OrdinaryDaysGallery>
      )}
    </RoomSection>
  );
}
