import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { MobileActionBar } from "@/components/layout/MobileActionBar";
import { Gallery } from "@/components/sections/Gallery";
import { Hero } from "@/components/sections/Hero";
import { Offers } from "@/components/sections/Offers";
import { Prices } from "@/components/sections/Prices";
import { Services } from "@/components/sections/Services";
import { ShadeStudio } from "@/components/sections/ShadeStudio";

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
      </main>
      <Footer />
      <MobileActionBar />
    </>
  );
}
