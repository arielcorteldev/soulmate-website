/**
 * LettersRoom.tsx — Room IV, "In Writing": the letter, read at her pace.
 * (The files keep the "Letters" name, matching the room's internal id.)
 *
 * One long letter in large serif, set as a single narrow column, signed in
 * mono underneath:
 *
 *   IV · IN WRITING
 *   For every little thing
 *
 *   [First paragraph of the
 *   letter, in big serif, a
 *   narrow column so each line
 *   reads like handwriting…]
 *
 *   [Next paragraph…]
 *
 *   — A.                         ← mono signature
 *
 * Why it FLOWS instead of pinning (the old plan was "one letter pinned per
 * screen"): the letter is long, 250+ words. A pinned element must fit on
 * one screen, and at a readable serif size on an iPhone this letter can't,
 * so its ending would be cut off. So the page scrolls normally, and the
 * "reading" move (words going unread → ink) is tied to the scroll
 * instead of to a pin. That move lives in LettersInk; this file only
 * renders the text.
 *
 * Division of labour (same split as Room III):
 *   LettersRoom (this file, Server Component): WHAT is shown. Plain HTML
 *     paragraphs, so the letter is fully there with no JavaScript at all.
 *   LettersInk (client): HOW it's read. Splits the words and inks them as
 *     they scroll past a reading line.
 *
 *   LettersInk        ← client wrapper, the scroll trigger
 *   └─ <article>      ← server HTML: paragraphs + signature
 *
 * The letter itself comes from content/letters.ts via page.tsx. Nothing
 * about it needs deriving, so it skips the selectors (like the Overture
 * and Room II's place names).
 */
import type { Letter, Room } from "@/content/types";
import { RoomSection } from "@/components/rooms/RoomSection";
import { LettersInk } from "@/components/rooms/LettersInk";

interface LettersRoomProps {
  room: Room;
  letters: Letter[];
}

export function LettersRoom({ room, letters }: LettersRoomProps) {
  return (
    <RoomSection room={room}>
      {/* No letters yet: heading only, like the photo rooms do. Each letter
          is its own <article>: a self-contained piece of writing, which is
          exactly what the element means to screen readers. In practice
          there's one.

          LettersInk wraps the article and is its scroll trigger, so the
          gap above the letter (mt-*) lives on the wrapper, not the article:
          that way the trigger's top edge is exactly the letter's first
          line. The article inside is still rendered here, on the server. */}
      {letters.map((letter) => (
        <LettersInk key={letter.id} className="mt-16 md:mt-24">
          <article
            /*
              The type and colour live HERE, on the article, so the paragraphs
              and the scroll motion share them:

              - font-serif + clamp(28px, 3.2vw, 40px): Instrument Serif, about
                28px on an iPhone, growing to 40px on wide screens. Big enough
                that the word-by-word inking reads as a move, small enough to
                keep a few words per line on a phone.
              - leading-[1.45] md:leading-[1.35]: room between the lines for
                reading 300 words, not glancing at a heading. (It started at
                the canvas's 1.2, which felt cramped.) Phones get MORE: their
                column is narrow, so lines are short and wrap often, and the
                eye needs a clearer path back to the start of each one.
                Desktop's longer 30ch lines read fine a touch tighter.
              - max-w-[30ch]: a narrow measure (~30 characters a line). Keeps
                the column calm and letter-like on desktop, where a full-width
                line of 40px serif would be very hard to read. On a phone the
                screen is narrower than this anyway, so it has no effect there.
              - text-ink motion-safe:text-unread: the starting colour.
                With motion allowed, the letter starts in the light "unread"
                grey and the client component inks each word as she reaches
                it. With Reduce Motion on, motion-safe: doesn't apply, so the
                letter is simply ink, and nothing will ever animate it. The
                same trick as Room III's closed masks.
                Why unread and not graphite: graphite is so close to ink
                (≈3.3:1 between them) that the inking was hard to see.
                Unread (≈3.05:1 on paper) still passes AA for large text,
                which this 28–40px serif is, so even unread words are
                readable (globals.css).
            */
            className="max-w-[30ch] font-serif text-[clamp(1.75rem,3.2vw,2.5rem)] leading-[1.45] text-ink motion-safe:text-unread md:leading-[1.35]"
          >
            {/* space-y-[1em]: one em of space between paragraphs, so the gap
                scales with the type (28px on a phone, 40px on desktop) and a
                new paragraph reads as a breath, not a section break.
                A plain block parent on purpose (not flex): the "never pin a
                child of a flex container" rule doesn't bite here since
                nothing pins, but block + margins is the house pattern. */}
            <div className="space-y-[1em]">
              {letter.paragraphs.map((paragraph, index) => (
                // Paragraphs have no id of their own, and their order never
                // changes at runtime, so the index is a safe key here.
                <p key={index}>{paragraph}</p>
              ))}
            </div>

            {letter.signature && (
              // The sign-off, in the catalogue's mono voice (.label: 12px,
              // uppercase, tracked). It's inked last, after the final word.
              // motion-safe:text-graphite: it starts in graphite, NOT the
              // letter's lighter unread grey. Unread passes AA only for
              // large text (3:1); at 12px the signature needs 4.5:1, which
              // graphite gives. GSAP's "to ink" tween starts from whatever
              // colour each word has, so it inks from graphite just fine.
              // Reduce Motion: motion-safe: doesn't apply → it inherits ink.
              // mt-12 / md:mt-16 (48px → 64px): a longer pause than between
              // paragraphs, so the signature sits apart from the letter, the
              // way it would on paper. Fixed px, not em: .label sets this
              // <p>'s own font size to 12px, so "2em" here would only be 24px.
              <p className="label mt-12 motion-safe:text-graphite md:mt-16">{letter.signature}</p>
            )}
          </article>
        </LettersInk>
      ))}
    </RoomSection>
  );
}
