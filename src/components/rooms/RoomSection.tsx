/**
 * RoomSection.tsx — the shared shell every room sits inside.
 *
 * It owns what is identical across rooms:
 *   - the <section> with an id, so the index nav can link to #table etc.
 *   - the catalogue marker ("I · At the Table") and the serif headline
 *   - aria-labelledby, so screen readers announce the room by name
 *
 * Each room's own layout and animation goes in `children`. Rooms that
 * need a different background (Moving Pictures uses Night) pass `tone`.
 */
import type { ReactNode } from "react";
import type { Room } from "@/content/types";
import { Heading } from "@/components/ui/Heading";

interface RoomSectionProps {
  room: Room;
  tone?: "paper" | "night";
  children?: ReactNode;
}

export function RoomSection({ room, tone = "paper", children }: RoomSectionProps) {
  const headingId = `${room.id}-heading`;
  const isNight = tone === "night";

  return (
    <section
      id={room.id}
      aria-labelledby={headingId}
      data-room={room.id}
      className={`relative px-4 py-24 md:px-20 md:py-40 ${isNight ? "bg-night text-paper" : ""}`}
    >
      {/* Hairline + marker: the "catalogue page" opening of each room. */}
      <div className={`border-t pt-4 ${isNight ? "border-graphite" : "border-ink"}`}>
        <p className={`label ${isNight ? "text-paper-line" : "text-chili"}`}>
          {room.marker} · {room.name}
        </p>
      </div>

      {/* clamp(min, fluid, max): 48px on phones → grows with width → caps at 136px. */}
      <Heading
        id={headingId}
        text={room.heading}
        className="mt-6 max-w-[14ch] text-[clamp(3rem,9vw,8.5rem)]"
      />

      {children}
    </section>
  );
}
