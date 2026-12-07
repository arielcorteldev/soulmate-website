/**
 * layout.tsx — the root layout wraps every page.
 *
 * Responsibilities:
 *   1. Attach the three font CSS variables to <html> so Tailwind's
 *      font-serif / font-sans / font-mono utilities resolve.
 *   2. Set metadata and the mobile viewport (theme colour = paper, so
 *      Safari's toolbar blends into the page instead of being white).
 *   3. Wrap everything in <SmoothScroll> (Lenis + ScrollTrigger sync).
 */
import type { Metadata, Viewport } from "next";
import { instrumentSerif, interTight, jetbrainsMono } from "./fonts";
import { SmoothScroll } from "@/components/providers/SmoothScroll";
import "./globals.css";

export const metadata: Metadata = {
  title: "The Archive",
  description: "A private exhibition of two lives.",
  // Private site: ask search engines not to index it.
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#f2f1ed",
  // Lets content extend under the iPhone notch/home bar; we handle the
  // safe areas with env(safe-area-inset-*) where needed.
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${instrumentSerif.variable} ${interTight.variable} ${jetbrainsMono.variable} antialiased`}
    >
      <body className="bg-paper text-ink">
        <SmoothScroll>{children}</SmoothScroll>
      </body>
    </html>
  );
}
