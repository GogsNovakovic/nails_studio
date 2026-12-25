import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { MobileActionBar } from "@/components/layout/MobileActionBar";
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

// Sections arrive in T2.x, in PRD §6 order, from the Hero (T2.1). The bar
// comes last in the DOM and tab order (D14). <main> has no tabindex: the skip
// link moves the sequential focus start there (D7).
export default function Home() {
  return (
    <>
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
    </>
  );
}
