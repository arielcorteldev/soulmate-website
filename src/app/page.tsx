/**
 * page.tsx — the single page: walks the floor plan and hangs each room.
 *
 * This is a Server Component (no "use client"): it runs at build time,
 * reads the content through the selectors, and passes plain data down.
 * Only the animated parts of each room will be client components, so
 * the page ships as little JavaScript as possible.
 *
 * Each room id in rooms.ts gets its own branch below, which hands that
 * room its data and lets it render itself.
 */
import { rooms } from "@/content/rooms";
import { overture } from "@/content/overture";
import { elsewhere } from "@/content/elsewhere";
import { letters } from "@/content/letters";
import { message } from "@/content/message";
import { movingPicture } from "@/content/movingPictures";
import { wall } from "@/content/wall";
import { getPlateCount, getPlatesByRoom, getWallPlates } from "@/lib/content";
import { OvertureRoom } from "@/components/rooms/OvertureRoom";
import { TableRoom } from "@/components/rooms/TableRoom";
import { ElsewhereRoom } from "@/components/rooms/ElsewhereRoom";
import { MovingPicturesRoom } from "@/components/rooms/MovingPicturesRoom";
import { OrdinaryDaysRoom } from "@/components/rooms/OrdinaryDaysRoom";
import { LettersRoom } from "@/components/rooms/LettersRoom";
import { MessageRoom } from "@/components/rooms/MessageRoom";
import { WallRoom } from "@/components/rooms/WallRoom";

export default function Home() {
  return (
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
          // The Interlude: one video (Ariel's POV edit), read directly like
          // the Coda's. It's always vertical, so there's nothing to derive.
          return <MovingPicturesRoom key={room.id} room={room} video={movingPicture} />;
        }
        if (room.id === "ordinary-days") {
          // Same selector as Rooms I and II; the room lays out its grid
          // and opens photos in the shared PhotoViewer itself.
          return <OrdinaryDaysRoom key={room.id} room={room} plates={getPlatesByRoom("ordinary-days")} />;
        }
        if (room.id === "letters") {
          // Plain room content, read directly like the Overture: a letter
          // has no derived values (no orientation, no grouping), so there's
          // no selector for it.
          return <LettersRoom key={room.id} room={room} letters={letters} />;
        }
        if (room.id === "message") {
          // The Coda: one video, read directly like letters. It's always
          // vertical, so there's no selector to derive anything.
          return <MessageRoom key={room.id} room={room} video={message} />;
        }
        if (room.id === "wall") {
          // The last room: every photo (through the selector, which merges
          // the plates and the Overture's 12) plus its two lines of text
          // (read directly, like letters).
          return <WallRoom key={room.id} room={room} plates={getWallPlates()} wall={wall} />;
        }
        // Every room in rooms.ts is built, so nothing reaches here. A new
        // id added to rooms.ts renders nothing until it gets its branch.
        return null;
      })}
    </main>
  );
}
