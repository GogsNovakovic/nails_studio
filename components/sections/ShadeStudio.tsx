import type { CSSProperties } from "react";

import { Phone } from "@/components/icons/Phone";
import { Sparkle } from "@/components/icons/Sparkle";
import { BottleStage } from "@/components/three/BottleStage";
import { FinishPicker } from "@/components/shade/FinishPicker";
import { HandArt } from "@/components/shade/HandArt";
import { LookSummary } from "@/components/shade/LookSummary";
import { NailHand } from "@/components/shade/NailHand";
import {
  ShadeProvider,
  type LookLabelOptions,
} from "@/components/shade/ShadeProvider";
import { ShadePicker } from "@/components/shade/ShadePicker";
import { ShapePicker } from "@/components/shade/ShapePicker";
import { TonePicker } from "@/components/shade/TonePicker";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { copy, sections } from "@/content/copy";
import {
  defaultLook,
  defaultTone,
  finishes,
  shades,
  shapes,
  tones,
  type Shade,
} from "@/content/shades";
import { splitMeta } from "@/lib/fill";
import { telHref } from "@/lib/links";
import { LOOK_KEYS, type LookKey } from "@/lib/look-url";

/**
 * Shade studio, 05 (PRD §6 item 7; F10.1 to F10.4, F10.7 to F10.9, F10.11;
 * brief §4.7, §5.4, §5.8; DS §3, §7.8 to §7.10a; Tech §6; PRD §10, 24 Dec, J3
 * to J14; 28 Dec, J19; 30 Dec, J24).
 *
 * A Server Component around five small islands: `ShadeProvider` holds the
 * look, `LookButton`, `NailHand`, `LookSummary` and `BottleStage` read it. All
 * markup is rendered here, and every id, label and shade value goes down as a
 * prop, so no `content/` module enters the page's first client JS (J3).
 *
 * A light `bg-band` section: only the bottle's niche and ledge are plum (J12).
 *
 * Layout:
 * - Heading row as in the Gallery: from 1024 px the intro sits in columns 7 to
 *   11 on the H2's last baseline.
 * - Stage: the hand and the bottle's niche (4:5, the ledge its bottom 18%).
 *   The niche is plain CSS here; `BottleStage` puts the 3D bottle or its image
 *   over it (T4.4, J6). 220 px tall below 768 px, 320 px below 1024 px, then
 *   as tall as the niche in columns 9 to 12. The drag hint shows only with a
 *   live canvas and moves nothing: from 768 px its line is reserved under the
 *   niche, below that it stands in the free 50 px above it (J19).
 * - The skin tone row under the stage, then the console: shade card, Shape and
 *   Finish. Without JS both are hidden and take no space (J9); the default
 *   hand, the summary, the Call and the note stay.
 * - The Call spans the width below 768 px and is the secondary button there,
 *   the primary from 768 px (J14); below 768 px its label may wrap and the
 *   button grows with it when the text is enlarged (48 px tall otherwise).
 * - Summary: only its rule keeps to columns 1 to 7, because at 1024 px the
 *   widest look is a hair wider than they are.
 *
 * Hooks: `data-bottle-niche`, `data-drag-hint`, `data-look-call` and those
 * listed in the shade components.
 */

const SECTION = sections.find((section) => section.id === "shade-studio")!;

const options: LookLabelOptions = {
  shade: shades.map(({ id, name }) => ({ id, label: name })),
  shape: shapes,
  finish: finishes,
  tone: tones.map(({ id, name }) => ({ id, label: name })),
};

/** The CSS variables `HandArt` and the shape preview read, per shade. */
const colours: Record<string, CSSProperties> = Object.fromEntries(
  shades.map((shade: Shade) => [
    shade.id,
    {
      "--nail-color": shade.hex,
      "--nail-from": shade.gradientFrom,
      "--nail-band": shade.catEyeBand,
      "--nail-highlight": shade.chrome.highlight,
      "--nail-shadow": shade.chrome.shadow,
    } as CSSProperties,
  ]),
);

/** The summary template's tokens, in its order: `{shade} · {shape} · {finish}`. */
const summaryOrder: readonly LookKey[] = splitMeta(
  copy.shadeStudio.summary,
).map((token) => {
  const key = LOOK_KEYS.find((name) => token === `{${name}}`);
  if (key === undefined) throw new Error(`Unknown summary token "${token}"`);
  return key;
});

export function ShadeStudio() {
  const { shadeStudio } = copy;

  return (
    <section
      id={SECTION.id}
      aria-labelledby="shade-studio-title"
      className="scroll-mt-2 bg-band py-section"
    >
      <Container>
        <div className="lg:grid lg:grid-cols-12 lg:items-baseline-last lg:gap-x-gutter">
          <SectionHeading
            titleId="shade-studio-title"
            number={SECTION.number}
            eyebrow={shadeStudio.eyebrow}
            heading={shadeStudio.heading}
            className="lg:col-span-5"
          />
          <div className="mt-6 max-md:pl-(--hang) lg:col-span-5 lg:col-start-7 lg:mt-0">
            <p className="max-w-[46ch] text-lead text-pretty">
              {shadeStudio.intro}
            </p>
          </div>
        </div>

        <ShadeProvider
          options={options}
          defaultLook={defaultLook}
          defaultTone={defaultTone}
          sectionId={SECTION.id}
        >
          <NailHand colours={colours} className="mt-12 lg:mt-16">
            <div
              className={[
                "grid grid-cols-[minmax(0,1fr)_136px] grid-rows-[220px] gap-x-4",
                "md:grid-cols-[minmax(0,1fr)_256px] md:grid-rows-[320px_auto] md:gap-x-gutter",
                "lg:grid-cols-12 lg:grid-rows-[auto_auto]",
              ].join(" ")}
            >
              <HandArt idPrefix={SECTION.id} className="lg:col-span-7" />
              <BottleStage
                alt={shadeStudio.bottleAlt}
                hint={shadeStudio.dragHint}
                className={[
                  "relative col-start-2 row-start-1 aspect-4/5 w-full self-end overflow-hidden rounded-xs bg-niche",
                  "lg:col-span-4 lg:col-start-9 lg:max-w-[320px] lg:justify-self-end",
                ].join(" ")}
                hintClassName={[
                  "col-start-2 w-full text-caption text-fg-muted",
                  "max-md:row-start-1 max-md:mb-[178px] max-md:max-w-28 max-md:self-end max-md:text-balance",
                  "md:mt-2 md:h-[1lh]",
                  "lg:col-span-4 lg:col-start-9 lg:max-w-[320px] lg:justify-self-end",
                ].join(" ")}
              >
                <div className="absolute inset-x-0 bottom-0 h-[18%] bg-ledge" />
              </BottleStage>
            </div>

            <TonePicker label={shadeStudio.groupTone} idPrefix={SECTION.id} />

            <div
              className={[
                "mt-4 grid gap-y-8 md:mt-8 noscript:hidden",
                "lg:grid-cols-12 lg:items-start lg:gap-x-gutter",
              ].join(" ")}
            >
              <ShadePicker
                label={shadeStudio.groupShade}
                className="lg:col-span-7"
              />
              <div
                className={[
                  "grid gap-y-8 md:grid-cols-2 md:gap-x-gutter",
                  "lg:col-span-5 lg:grid-cols-1 lg:gap-y-12",
                ].join(" ")}
              >
                <ShapePicker
                  label={shadeStudio.groupShape}
                  idPrefix={SECTION.id}
                />
                <FinishPicker
                  label={shadeStudio.groupFinish}
                  idPrefix={SECTION.id}
                />
              </div>
            </div>
          </NailHand>

          <div className="mt-10 lg:grid lg:grid-cols-12 lg:gap-x-gutter">
            <div
              aria-hidden="true"
              className="h-px bg-rule-strong lg:col-span-7"
            />
            <div className="pt-6 lg:col-span-full">
              <p className="flex items-center gap-2 text-meta text-fg-muted uppercase">
                <Sparkle className="shrink-0" />
                {shadeStudio.summaryLabel}
              </p>
              <LookSummary order={summaryOrder} />
              <ButtonLink
                href={telHref()}
                variant="responsive"
                icon={<Phone className="[--icon:20]" />}
                className="mt-6 max-md:w-full"
                data-look-call=""
              >
                {shadeStudio.call}
              </ButtonLink>
              <p className="mt-3 text-small text-fg-muted">
                {shadeStudio.note}
              </p>
            </div>
          </div>
        </ShadeProvider>
      </Container>
    </section>
  );
}
