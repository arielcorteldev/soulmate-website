/**
 * page.tsx — the single page: walks the floor plan and hangs each room.
 *
 * This is a Server Component (no "use client"): it runs at build time,
 * reads the content through the selectors, and passes plain data down.
 * Only the animated parts of each room will be client components, so
 * the page ships as little JavaScript as possible.
 *
 * Right now every room is an empty shell (heading only). Each later build
 * step replaces one room's placeholder with its real component.
 */
import { rooms } from "@/content/rooms";
import { overture } from "@/content/overture";
import { elsewhere } from "@/content/elsewhere";
import { getMovingPictures, getPlateCount, getPlatesByRoom } from "@/lib/content";
import type { PhotoRoomId, RoomId } from "@/content/types";
import { RoomSection } from "@/components/rooms/RoomSection";
import { OvertureRoom } from "@/components/rooms/OvertureRoom";
import { TableRoom } from "@/components/rooms/TableRoom";
import { ElsewhereRoom } from "@/components/rooms/ElsewhereRoom";
import { MovingPicturesRoom } from "@/components/rooms/MovingPicturesRoom";
import { OrdinaryDaysRoom } from "@/components/rooms/OrdinaryDaysRoom";
import { CatalogueIndex } from "@/components/CatalogueIndex";

/**
 * Type guard: narrows a RoomId to PhotoRoomId when it holds photos.
 * After `if (isPhotoRoom(id))`, TypeScript KNOWS id is a PhotoRoomId,
 * so we can pass it to getPlatesByRoom() without an unsafe `as` cast.
 */
function isPhotoRoom(id: RoomId): id is PhotoRoomId {
  return id === "table" || id === "elsewhere" || id === "ordinary-days";
}

export default function Home() {
  return (
    <>
      <CatalogueIndex rooms={rooms} />
      <main>
        {rooms.map((room) => {
          // Built rooms: hand the room its pre-shaped data and let it
          // render itself. Each room gets its own branch here as it's built.
          if (room.id === "overture") {
            return <OvertureRoom key={room.id} room={room} overture={overture} plateCount={getPlateCount()} />;
          }
          if (room.id === "table") {
            return <TableRoom key={room.id} room={room} plates={getPlatesByRoom("table")} />;
          }
          if (room.id === "elsewhere") {
            // Photos come through the selector like Room I's; the place
            // names are plain room content, read directly (like overture).
            return (
              <ElsewhereRoom
                key={room.id}
                room={room}
                plates={getPlatesByRoom("elsewhere")}
                places={elsewhere.places}
              />
            );
          }
          if (room.id === "moving-pictures") {
            // Videos go through their own selector, which attaches each
            // clip's orientation (read off its poster).
            return <MovingPicturesRoom key={room.id} room={room} clips={getMovingPictures()} />;
          }
          if (room.id === "ordinary-days") {
            // Same selector as Rooms I and II. The room itself applies the
            // 8-print cap, because that's a design choice, not a data fact.
            return <OrdinaryDaysRoom key={room.id} room={room} plates={getPlatesByRoom("ordinary-days")} />;
          }

          // Not-yet-built rooms keep the skeleton below.
          const count = isPhotoRoom(room.id) ? getPlatesByRoom(room.id).length : null;

          return (
            <RoomSection key={room.id} room={room}>
              {/* Skeleton marker — removed as each room gets built. */}
              <p className="label mt-12 text-graphite">
                {/* "1 plate" vs "2 plates": pluralise so the skeleton reads right. */}
                Room under construction
                {count !== null ? ` · ${count} plate${count === 1 ? "" : "s"} hung` : ""}
              </p>
            </RoomSection>
          );
        })}
      </main>
    </>
  );
}
