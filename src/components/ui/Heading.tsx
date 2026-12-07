/**
 * Heading.tsx — renders a serif headline where *wrapped* words go italic.
 *
 * "Food is the *thread*"  →  Food is the <em>thread</em>
 *
 * How the parsing works:
 *   "Food is the *thread*".split("*")  →  ["Food is the ", "thread", ""]
 * Splitting on "*" means every ODD index was between two asterisks,
 * so odd = italic, even = plain. No regex, no markdown library needed.
 */
interface HeadingProps {
  text: string;
  /** Which heading level to render. Defaults to h2. */
  level?: "h1" | "h2" | "h3";
  /** Needed when a section points aria-labelledby at this heading. */
  id?: string;
  className?: string;
}

export function Heading({ text, level: Tag = "h2", id, className = "" }: HeadingProps) {
  const parts = text.split("*");

  return (
    <Tag id={id} className={`font-serif font-normal leading-[0.95] tracking-[-0.02em] ${className}`}>
      {parts.map((part, i) =>
        // Odd index = was wrapped in *…* → italic. Even = plain text.
        i % 2 === 1 ? (
          <em key={i} className="italic">
            {part}
          </em>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </Tag>
  );
}
