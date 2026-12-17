import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { MobileActionBar } from "@/components/layout/MobileActionBar";

// Sections arrive in T2.x, in PRD §6 order. The bar comes last in the DOM and
// tab order (D14). <main> has no tabindex: the skip link moves the sequential
// focus start there (D7).
export default function Home() {
  return (
    <>
      <Header />
      <main id="main" />
      <Footer />
      <MobileActionBar />
    </>
  );
}
