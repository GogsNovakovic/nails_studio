import type { Metadata, Viewport } from "next";
import { Bodoni_Moda, Figtree } from "next/font/google";

import { ButtonLink } from "@/components/ui/Button";
import { copy } from "@/content/copy";
import { isIndexable, shareCard, siteUrl } from "@/lib/site";

import "./globals.css";

// design-system.md §4.1: Bodoni Moda for display (28 px and up), Figtree for body.
const bodoni = Bodoni_Moda({
  variable: "--font-bodoni",
  subsets: ["latin"],
  axes: ["opsz"],
  style: ["normal"],
  display: "swap",
});

// The italic (the one italic word, DS §4.2) has its own call so it is not
// preloaded (PRD §10, 19 Dec, V2: LCP better without it, CLS unchanged). Both
// calls register the family "Bodoni Moda", so <em> picks up this face through
// --font-display; the variable class keeps its font CSS in the page.
const bodoniItalic = Bodoni_Moda({
  variable: "--font-bodoni-italic",
  subsets: ["latin"],
  axes: ["opsz"],
  style: ["italic"],
  display: "swap",
  preload: false,
});

const figtree = Figtree({
  variable: "--font-figtree",
  subsets: ["latin"],
  style: ["normal"],
  display: "swap",
});

// Shared by every page (N4; Tech §3); a page sets its own title. noindex stays
// until Goran says otherwise (AGENTS hard rule 6; PRD §10, 17 Dec, D8).
// Next links app/favicon.ico itself, before the SVG.
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: copy.meta.title,
  description: copy.meta.description,
  robots: isIndexable() ? undefined : { index: false },
  icons: { icon: { url: "/brand/logo-mark.svg", type: "image/svg+xml" } },
  openGraph: shareCard,
  twitter: { card: "summary_large_image" },
};

// The bottom bar pads itself with env(safe-area-inset-bottom) (D16).
export const viewport: Viewport = {
  viewportFit: "cover",
};

// Each page composes Header, <main id="main">, Footer and MobileActionBar (D5).
// The skip link is the first focusable element and targets #main (D7); body
// padding keeps the last footer line above the bottom bar (F1.3, D13).
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${bodoni.variable} ${bodoniItalic.variable} ${figtree.variable}`}
    >
      <body id="top" className="pb-(--bottombar-h)">
        <ButtonLink
          href="#main"
          variant="secondary"
          className="fixed top-2 left-(--outer-left) z-50 bg-page not-focus:sr-only"
        >
          {copy.global.skipLink}
        </ButtonLink>
        {children}
      </body>
    </html>
  );
}
