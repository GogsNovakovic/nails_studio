import type { Metadata } from "next";

import { Phone } from "@/components/icons/Phone";
import { PolishBottle } from "@/components/icons/PolishBottle";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { MobileActionBar } from "@/components/layout/MobileActionBar";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { ItalicText } from "@/components/ui/ItalicText";
import { copy } from "@/content/copy";
import { telHref } from "@/lib/links";

/**
 * 404 (F9.1; brief §4.14; DS §2 P2; PRD §10, 17 Dec, D5, D19, D22, R7;
 * 24 Dec, J16). `next build` writes it to `out/404.html`.
 *
 * The bottle lies tipped with its drop drawn at rest; it drips once on load
 * (`data-not-found-bottle` in `app/globals.css`).
 *
 * Layout: from 1024 px the bottle (96 px) in columns 1 to 4 and the text in 5
 * to 11; from 768 px in 1 to 2 and 3 to 8, the buttons in a row. Below, the
 * bottle at 64 px, the text and the two buttons, one under the other and each as
 * wide as its label (J18: the magenta budget, DS §2), both 44 px tall, the Call
 * without its icon.
 */

export const metadata: Metadata = { title: copy.meta.title404 };

const BUTTON = "md:min-h-12 md:px-6";

export default function NotFound() {
  const { notFound } = copy;

  return (
    <>
      <Header onHome={false} />
      <main id="main" className="py-section">
        <Container className="md:grid md:grid-cols-8 md:gap-x-gutter lg:grid-cols-12">
          <div data-not-found-bottle="" className="md:col-span-2 lg:col-span-4">
            {/* The drawing starts 5 of 48 units in: pulled to the content edge. */}
            <PolishBottle
              tipped
              className="ml-[calc(var(--icon)*-5px/48)] [--icon:64] md:[--icon:96]"
            />
          </div>

          <div className="wrap-anywhere max-md:mt-6 md:col-span-6 lg:col-span-7">
            <p className="text-meta text-fg-muted uppercase">{notFound.meta}</p>
            <h1 className="mt-4 font-display text-h1 text-balance">
              <ItalicText
                text={notFound.heading.text}
                italic={notFound.heading.italic}
              />
            </h1>
            <p className="mt-6 max-w-[46ch] text-body text-pretty">
              {notFound.body}
            </p>
            <div className="mt-8 flex flex-col items-start gap-4 md:flex-row md:flex-wrap">
              <ButtonLink
                href="/"
                variant="secondary"
                size="compact"
                className={BUTTON}
              >
                {notFound.home}
              </ButtonLink>
              <ButtonLink
                href={telHref()}
                size="compact"
                icon={<Phone className="hidden [--icon:20] md:block" />}
                className={BUTTON}
              >
                {notFound.call}
              </ButtonLink>
            </div>
          </div>
        </Container>
      </main>
      <Footer />
      <MobileActionBar onHome={false} />
    </>
  );
}
