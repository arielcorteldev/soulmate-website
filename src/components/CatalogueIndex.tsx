/**
 * CatalogueIndex.tsx — the fixed room index (Diane Desclaux's works list,
 * turned into navigation).
 *
 * Desktop: a small fixed list in the top-right corner.
 * Mobile: hidden for now — it becomes a bottom sheet in a later step.
 *
 * Plain anchor links (#table). Lenis is configured with `anchors: true`,
 * so on desktop they glide; on phones the browser scrolls natively.
 */
import type { Room } from "@/content/types";

export function CatalogueIndex({ rooms }: { rooms: Room[] }) {
  return (
    <nav
      aria-label="Rooms"
      // mix-blend-difference keeps the nav readable over paper AND over the
      // dark Moving Pictures room: white text inverts against the backdrop.
      className="fixed top-6 right-6 z-50 hidden text-paper mix-blend-difference md:block"
    >
      <ol className="label flex flex-col items-end gap-1">
        {rooms.map((room) => (
          <li key={room.id}>
            <a
              href={`#${room.id}`}
              className="opacity-60 transition-opacity duration-500 ease-archive hover:opacity-100"
            >
              {room.marker} · {room.name}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
