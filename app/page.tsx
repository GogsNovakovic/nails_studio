import type { Metadata } from "next";

import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { MobileActionBar } from "@/components/layout/MobileActionBar";
import { OnView } from "@/components/motion/OnView";
import { Faq } from "@/components/sections/Faq";
import { Gallery } from "@/components/sections/Gallery";
import { Hero } from "@/components/sections/Hero";
import { Offers } from "@/components/sections/Offers";
import { Prices } from "@/components/sections/Prices";
import { Reviews } from "@/components/sections/Reviews";
import { Services } from "@/components/sections/Services";
import { ShadeStudio } from "@/components/sections/ShadeStudio";
import { Studio } from "@/components/sections/Studio";
import { Visit } from "@/components/sections/Visit";
import { nailSalonSchema, toJsonLd } from "@/lib/schema";
import { shareCard } from "@/lib/site";

// The canonical link and the card's address belong to this page alone (N4).
export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: { ...shareCard, url: "/" },
};

// Sections arrive in T2.x, in PRD §6 order, from the Hero (T2.1). The bar
// comes last in the DOM and tab order (D14). <main> has no tabindex: the skip
// link moves the sequential focus start there (D7).
export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: toJsonLd(nailSalonSchema()) }}
      />
      <Header />
      <main id="main">
        <Hero />
        <Services />
        <Prices />
        <Offers />
        <Gallery />
        <ShadeStudio />
        <Studio />
        <Faq />
        <Reviews />
        <Visit />
      </main>
      <Footer />
      <MobileActionBar />
      <OnView />
    </>
  );
}
