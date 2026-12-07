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
import { getPlatesByRoom } from "@/lib/content";
import type { PhotoRoomId, RoomId } from "@/content/types";
import { RoomSection } from "@/components/rooms/RoomSection";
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
          const count = isPhotoRoom(room.id) ? getPlatesByRoom(room.id).length : null;

          return (
            <RoomSection key={room.id} room={room} tone={room.id === "moving-pictures" ? "night" : "paper"}>
              {/* Skeleton marker — removed as each room gets built. */}
              <p className="label mt-12 text-graphite">
                Room under construction{count !== null ? ` · ${count} plates hung` : ""}
              </p>
            </RoomSection>
          );
        })}
      </main>
    </>
  );
}
