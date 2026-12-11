/**
 * /unlock — the passcode screen: the one page anyone can see without the
 * passcode. proxy.ts sends every locked visitor here.
 *
 *   ┌────────────────────────────┐
 *   │                            │
 *   │  PRIVATE ARCHIVE           │  mono label, chili
 *   │  Enter the *archive*       │  serif h1
 *   │                            │
 *   │  PASSCODE                  │  mono label
 *   │  ________________________  │  one input, hairline underneath
 *   │  Not quite. Try again.     │  only after a wrong try
 *   │  [         ENTER         ] │  44px button
 *   │                            │
 *   └────────────────────────────┘
 *
 * How it connects to the backend (step 2):
 *
 *   <form method="post" action="/api/unlock">
 *        │  right → cookie set → 303 to "/"  (the Overture plays)
 *        └─ wrong → 303 back to "/unlock?wrong=1" → this page shows the hint
 *
 * It's a plain HTML form, not a JavaScript fetch: the browser submits it
 * by itself, so it works the instant the page appears, before any JS has
 * loaded, and there's no client code to ship for it.
 *
 * Deliberately says nothing personal (no names, no photos): this is the
 * only page a stranger with the link can see. The words are UI copy;
 * change them freely.
 */
import { Suspense } from "react";
import { Heading } from "@/components/ui/Heading";

/**
 * The "wrong passcode" hint. Its own component because it's the only
 * part of the page that depends on the URL (?wrong=1).
 *
 * With Cache Components on, reading searchParams makes whatever reads it
 * render per request. Keeping that read down here, inside a <Suspense>,
 * lets the rest of the page stay a static, prerendered shell that loads
 * instantly; only this one line is filled in per request.
 */
async function WrongHint({ searchParams }: { searchParams: PageProps<"/unlock">["searchParams"] }) {
  const { wrong } = await searchParams;
  if (!wrong) return null;

  return (
    // role="alert": a screen reader announces it as soon as it appears,
    // so a VoiceOver user hears why they're back on this page.
    <p role="alert" className="label mt-3 text-chili">
      Not quite. Try again.
    </p>
  );
}

// Not async: the page never awaits searchParams itself (see WrongHint).
export default function UnlockPage({ searchParams }: PageProps<"/unlock">) {
  return (
    // h-screen-stable (100svh) + centring: the form sits in the middle of
    // one screen on iPhone, and the collapsing toolbar never shifts it.
    <main className="h-screen-stable flex items-center justify-center px-4">
      <form method="post" action="/api/unlock" className="w-full max-w-sm">
        <p className="label text-chili">Private archive</p>
        <Heading level="h1" text="Enter the *archive*" className="mt-6 text-[clamp(3rem,12vw,4.5rem)]" />

        <label htmlFor="passcode" className="label mt-14 block text-graphite">
          Passcode
        </label>
        <input
          id="passcode"
          name="passcode"
          // Dots instead of letters, and iPhone offers to save it in her
          // Keychain ("current-password"), so she may never type it again
          // even if the cookie is ever cleared.
          type="password"
          autoComplete="current-password"
          // The iPhone keyboard would otherwise capitalise the first letter
          // and "correct" the word. (The server ignores case anyway.)
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          // The browser refuses to submit an empty form: no wasted round
          // trip, and no 1-second "wrong" pause for an accidental tap.
          required
          // text-lg = 18px. Anything under 16px makes iOS Safari zoom the
          // whole page in when the field is tapped, and it stays zoomed.
          // A hairline underneath instead of a box: the catalogue look.
          // The focus ring comes from the global :focus-visible style.
          className="mt-2 w-full border-b border-ink bg-transparent py-3 font-sans text-lg text-ink"
        />

        {/* Nothing shows while it streams in, so there's no fallback text. */}
        <Suspense fallback={null}>
          <WrongHint searchParams={searchParams} />
        </Suspense>

        {/* A real <button type="submit">: Return on the iPhone keyboard
            submits too. min-h-11 = 44px, the minimum comfortable tap target. */}
        <button type="submit" className="label mt-10 min-h-11 w-full bg-ink px-4 text-paper">
          Enter
        </button>
      </form>
    </main>
  );
}
