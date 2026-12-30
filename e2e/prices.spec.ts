import { expect, test, type Page } from "@playwright/test";

import { priceCategories, priceItems } from "@/content/prices";
import { formatPrice } from "@/lib/price";

import {
  CLS_WINDOW_MS,
  LEADER,
  MOBILE,
  NOJS_HEADING_GAP_PX,
  NOJS_PANEL_GAP_PX,
  ROW_COUNT,
  SPACING_TOLERANCE_PX,
  TAB_IDS,
  VIEWPORTS,
  fontsReady,
  gotoHydrated,
  landed,
  nextFrames,
  pricesState,
  toTop,
} from "./helpers";

/**
 * Prices in the browser (T2.3b, ported from T2.3's scratch checks): F3.1 to
 * F3.4; PRD §10, 20 Dec, G1, G2; 21 Dec, K1 to K3, K8, K10, L2, M1. The
 * static markup (ids, roles, 38 rows in the HTML, classes) is covered by
 * `tests/built-html.test.ts`; this file checks what only a running page
 * shows: which panel is rendered, focus, keys, clicks, scroll, geometry.
 */

/** A focus ring reaches this far past the element: 3 px offset + 2 px width (DS §7.12). */
async function ringReach(page: Page): Promise<number> {
  return page.evaluate(() => {
    const cs = getComputedStyle(document.activeElement!);
    return cs.outlineStyle === "none"
      ? 0
      : parseFloat(cs.outlineOffset) + parseFloat(cs.outlineWidth);
  });
}

/** The given tab, ring included, sits inside its scroller; the page is not scrolled sideways. */
async function tabInRow(page: Page, selector: string, reach: number) {
  return page.evaluate(
    ([sel, ring]) => {
      const tab = document.querySelector(sel)!;
      const scroller = tab.closest('[role="tablist"]')!.parentElement!;
      const t = tab.getBoundingClientRect();
      const s = scroller.getBoundingClientRect();
      return {
        inside:
          t.left - ring >= s.left - 0.5 && t.right + ring <= s.right + 0.5,
        scrollX: window.scrollX,
        overflow:
          document.documentElement.scrollWidth >
          document.documentElement.clientWidth,
      };
    },
    [selector, reach] as const,
  );
}

for (const viewport of VIEWPORTS) {
  test.describe(`at ${viewport.width} × ${viewport.height}`, () => {
    test.use({ viewport });

    test("F3.1: four tabs in content order; each shows only its own rows, all on screen", async ({
      page,
    }) => {
      await gotoHydrated(page);
      await expect(page.locator('#prices [role="tab"]')).toHaveText(
        priceCategories.map((category) => category.label),
      );

      let total = 0;
      for (const category of priceCategories) {
        await page.locator(`#prices-tab-${category.id}`).click();
        await expect(
          page.locator(`#prices-tab-${category.id}`),
        ).toHaveAttribute("aria-selected", "true");
        const state = await pricesState(page);
        expect(state.selected).toEqual([category.id]);
        expect(state.visible).toEqual([category.id]);

        const rows = page.locator(`#prices-panel-${category.id} li`);
        await expect(rows).toHaveCount(category.items.length);
        const shown = await rows.evaluateAll((items) =>
          items.map((li) => {
            const [name, time, price] = [...li.children];
            return {
              name: name.textContent!.trim(),
              time: time.textContent!.trim(),
              price: price.textContent!.replace(/\s+/g, " ").trim(),
              onScreen: [name, time, price].every((cell) => {
                const r = cell.getBoundingClientRect();
                return (
                  r.width > 0 &&
                  r.height > 0 &&
                  r.left >= -0.5 &&
                  r.right <= document.documentElement.clientWidth + 0.5
                );
              }),
            };
          }),
        );
        expect(shown).toEqual(
          category.items.map((item) => ({
            name: item.name,
            time: item.time,
            price: formatPrice(item.price),
            onScreen: true,
          })),
        );
        total += shown.length;
      }
      expect(total).toBe(ROW_COUNT);
    });

    test('F3.4: Nail Art reads "€1–5 per finger", amount and unit on one line', async ({
      page,
    }) => {
      await gotoHydrated(page);
      const nailArt = priceItems.get("nails.nail-art");
      expect(nailArt, "content has nails.nail-art").toBeDefined();
      // The AC's literal text, and the formatter agrees with it.
      expect(formatPrice(nailArt!.price)).toBe("€1–5 per finger");

      const row = page
        // Item ids are `{categoryId}.{slug}`, so this is the Nails panel.
        .locator(`#prices-panel-${nailArt!.id.split(".")[0]} li`)
        .filter({ hasText: nailArt!.name });
      await expect(row).toHaveCount(1);
      const price = await row.evaluate((li) => {
        const cell = li.lastElementChild as HTMLElement;
        const [amount, unit] = [...cell.children].map((child) =>
          child.getBoundingClientRect(),
        );
        return {
          text: cell.innerText.replace(/\s+/g, " ").trim(),
          oneLine: Math.abs(amount.bottom - unit.bottom) < amount.height / 2,
        };
      });
      expect(price).toEqual({ text: "€1–5 per finger", oneLine: true });
    });

    test("F3.2: Tab reaches the selected tab; arrows wrap, Home and End jump, roving tabindex", async ({
      page,
    }) => {
      await gotoHydrated(page);
      // Keyboard only from the top of the page until a tab has focus.
      let steps = 0;
      while (steps < 80) {
        await page.keyboard.press("Tab");
        steps += 1;
        const role = await page.evaluate(() =>
          document.activeElement?.getAttribute("role"),
        );
        if (role === "tab") break;
      }
      let state = await pricesState(page);
      expect(state.focus, `reached a tab within ${steps} Tabs`).toBe(
        `prices-tab-${TAB_IDS[0]}`,
      );

      const [first, , , last] = TAB_IDS;
      const sequence: [string, string][] = [
        ["ArrowRight", TAB_IDS[1]],
        ["ArrowRight", TAB_IDS[2]],
        ["ArrowRight", last],
        ["ArrowRight", first], // wraps forward
        ["ArrowLeft", last], // wraps back
        ["ArrowLeft", TAB_IDS[2]],
        ["Home", first],
        ["End", last],
        ["ArrowLeft", TAB_IDS[2]],
        ["ArrowUp", TAB_IDS[2]], // vertical keys do nothing in a horizontal tablist
        ["ArrowDown", TAB_IDS[2]],
      ];
      for (const [key, want] of sequence) {
        await page.keyboard.press(key);
        state = await pricesState(page);
        expect(state, `${key} selects and focuses ${want}`).toMatchObject({
          focus: `prices-tab-${want}`,
          selected: [want],
          visible: [want],
          tabbable: [want],
        });
      }
      expect(await ringReach(page), "focused tab shows a ring").toBeGreaterThan(
        0,
      );

      // Tab moves into the selected panel, then out of Prices: the other
      // tabs and panels are skipped.
      await page.keyboard.press("Tab");
      expect((await pricesState(page)).focus).toBe(
        `prices-panel-${TAB_IDS[2]}`,
      );
      expect(
        await ringReach(page),
        "focused panel shows a ring",
      ).toBeGreaterThan(0);
      await page.keyboard.press("Tab");
      expect(
        await page.evaluate(() => !!document.activeElement?.closest("#prices")),
      ).toBe(false);
      await page.keyboard.press("Shift+Tab");
      await page.keyboard.press("Shift+Tab");
      expect((await pricesState(page)).focus).toBe(`prices-tab-${TAB_IDS[2]}`);

      // Enter and Space on a selected tab keep it; a click selects too.
      await page.keyboard.press("Enter");
      await page.keyboard.press("Space");
      expect((await pricesState(page)).selected).toEqual([TAB_IDS[2]]);
      await page.locator(`#prices-tab-${TAB_IDS[1]}`).click();
      expect(await pricesState(page)).toMatchObject({
        selected: [TAB_IDS[1]],
        visible: [TAB_IDS[1]],
        tabbable: [TAB_IDS[1]],
      });
    });

    test("F3.3 (G2, K8): a Services row selects its tab and lands Prices at header + 16 px", async ({
      page,
    }) => {
      await gotoHydrated(page);
      // Waxing first, then Lashes while the hash is already #prices, then Feet.
      for (const id of [TAB_IDS[3], TAB_IDS[2], TAB_IDS[1]]) {
        await toTop(page);
        await page.locator(`a[data-prices-tab="${id}"]`).click();
        await expect
          .poll(
            async () => {
              const state = await pricesState(page);
              return state.hash === "#prices" && landed(state);
            },
            { message: `row ${id} lands at header + 16 px` },
          )
          .toBe(true);
        expect(await pricesState(page)).toMatchObject({
          selected: [id],
          visible: [id],
          tabbable: [id],
        });
      }

      // The listener never cancels the navigation.
      const prevented = await page.evaluate(
        () =>
          new Promise<boolean>((resolve) => {
            document.addEventListener(
              "click",
              (event) => setTimeout(() => resolve(event.defaultPrevented), 0),
              { once: true },
            );
            document
              .querySelector<HTMLAnchorElement>('a[data-prices-tab="lashes"]')!
              .click();
          }),
      );
      expect(prevented, "row click is not preventDefault-ed").toBe(false);
      await page.locator(`#prices-tab-${TAB_IDS[1]}`).click();

      // An unknown id is a silent no-op, and is not prevented either.
      const unknown = await page.evaluate(() => {
        let prevented: boolean | null = null;
        document.addEventListener(
          "click",
          (event) => {
            prevented = event.defaultPrevented;
          },
          { once: true },
        );
        const link = document.createElement("a");
        link.href = "#prices";
        link.setAttribute("data-prices-tab", "not-a-category");
        link.textContent = "probe";
        document.body.append(link);
        link.click();
        link.remove();
        return prevented;
      });
      expect(unknown).toBe(false);
      expect((await pricesState(page)).selected).toEqual([TAB_IDS[1]]);
    });

    test("K8: modified and middle clicks on a Services row leave the tab alone", async ({
      page,
      context,
    }) => {
      await gotoHydrated(page);
      await page.locator(`#prices-tab-${TAB_IDS[1]}`).click();
      // A modified click may open a tab or window: close it.
      context.on("page", (popup) => void popup.close());
      // Record what reaches the document, so the test proves the listener
      // really saw each modified click (and did not just miss it).
      await page.evaluate(() => {
        const w = window as unknown as { __clicks: string[] };
        w.__clicks = [];
        for (const type of ["click", "auxclick", "contextmenu"]) {
          document.addEventListener(
            type,
            (event) => {
              const e = event as MouseEvent;
              const mods = ["shiftKey", "altKey", "metaKey", "ctrlKey"]
                .filter((key) => e[key as keyof MouseEvent])
                .join("+");
              w.__clicks.push(`${e.type}:${e.button}:${mods}`);
            },
            true,
          );
        }
      });
      const events = () =>
        page.evaluate(() => {
          const w = window as unknown as { __clicks: string[] };
          return w.__clicks.splice(0);
        });

      const row = page.locator(`a[data-prices-tab="${TAB_IDS[3]}"]`);
      const clicks: [string, Parameters<typeof row.click>[0], string][] = [
        ["Shift", { modifiers: ["Shift"] }, "click:0:shiftKey"],
        ["Alt", { modifiers: ["Alt"] }, "click:0:altKey"],
        ["Meta", { modifiers: ["Meta"] }, "click:0:metaKey"],
        // macOS turns Ctrl+click into a context menu (no click event);
        // Linux and Windows fire a click with ctrlKey.
        [
          "Control",
          { modifiers: ["Control"] },
          process.platform === "darwin"
            ? "contextmenu:0:ctrlKey"
            : "click:0:ctrlKey",
        ],
        // Chromium fires auxclick, not click, for the middle button.
        ["middle", { button: "middle" }, "auxclick:1:"],
      ];
      for (const [name, options, seen] of clicks) {
        await toTop(page);
        await events();
        await row.click(options);
        await nextFrames(page, 4);
        expect(await events(), `${name}-click reached the document`).toContain(
          seen,
        );
        expect(
          (await pricesState(page)).selected,
          `${name}-click is ignored`,
        ).toEqual([TAB_IDS[1]]);
      }
    });

    test("G1: header, bottom-bar and hero Prices links scroll but never change the tab", async ({
      page,
    }) => {
      await gotoHydrated(page);
      await page.locator(`#prices-tab-${TAB_IDS[1]}`).click();
      const links = page.locator('a[href="#prices"]:not([data-prices-tab])');
      const count = await links.count();
      let clicked = 0;
      for (let i = 0; i < count; i += 1) {
        await toTop(page);
        const link = links.nth(i);
        if (!(await link.isVisible())) continue;
        await link.click();
        clicked += 1;
        await expect
          .poll(async () => landed(await pricesState(page)))
          .toBe(true);
        expect((await pricesState(page)).selected).toEqual([TAB_IDS[1]]);
      }
      // 1440: header Prices and hero See prices; 375: bar Prices and hero.
      expect(clicked, "visible plain Prices links").toBeGreaterThanOrEqual(2);
    });

    test("keyboard: Enter on a Services row selects its tab, and the next Tab lands on it", async ({
      page,
    }) => {
      await gotoHydrated(page);
      const id = TAB_IDS[2];
      let found = false;
      for (let i = 0; i < 40 && !found; i += 1) {
        await page.keyboard.press("Tab");
        found = await page.evaluate(
          (want) =>
            document.activeElement?.getAttribute("data-prices-tab") === want,
          id,
        );
      }
      expect(found, "reached the row by Tab").toBe(true);
      await page.keyboard.press("Enter");
      await expect.poll(async () => landed(await pricesState(page))).toBe(true);
      expect((await pricesState(page)).selected).toEqual([id]);
      await page.keyboard.press("Tab");
      expect((await pricesState(page)).focus).toBe(`prices-tab-${id}`);
    });

    test("CLS: a cold load of /#prices does not shift, and lands at header + 16 px with Nails", async ({
      page,
    }) => {
      await page.addInitScript(() => {
        const w = window as unknown as {
          __shifts: { value: number; inPrices: boolean }[];
        };
        w.__shifts = [];
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries() as (PerformanceEntry & {
            value: number;
            sources?: { node?: Node | null }[];
          })[]) {
            w.__shifts.push({
              value: entry.value,
              inPrices: (entry.sources ?? []).some(
                (source) =>
                  source.node instanceof Element &&
                  !!source.node.closest("#prices"),
              ),
            });
          }
        }).observe({ type: "layout-shift", buffered: true });
      });
      await gotoHydrated(page, "/#prices");
      // Observation window for late shifts, not a readiness wait.
      await page.waitForTimeout(CLS_WINDOW_MS);
      await nextFrames(page);
      const shifts = await page.evaluate(
        () =>
          (
            window as unknown as {
              __shifts: { value: number; inPrices: boolean }[];
            }
          ).__shifts,
      );
      const cls = shifts.reduce((sum, shift) => sum + shift.value, 0);
      // K1: hydration renders the same markup, so nothing in Prices moves.
      expect(shifts.filter((shift) => shift.inPrices)).toEqual([]);
      // N2: CLS < 0.05 for the page; T2.3 measured 0.
      expect(cls).toBeLessThan(0.05);
      const state = await pricesState(page);
      expect(landed(state), JSON.stringify(state)).toBe(true);
      expect(state.selected).toEqual([TAB_IDS[0]]);
    });
  });
}

test.describe(`at ${MOBILE.width}: the selected tab is revealed inside its row`, () => {
  test.use({ viewport: MOBILE });

  test("F3.2: keys keep the focused tab and its ring inside the row; the page never scrolls sideways", async ({
    page,
  }) => {
    await gotoHydrated(page);
    await page.locator(`#prices-tab-${TAB_IDS[0]}`).focus();
    for (const key of ["End", "Home", "ArrowLeft", "ArrowRight"]) {
      await page.keyboard.press(key);
      const reach = await ringReach(page);
      const id = await page.evaluate(() => document.activeElement!.id);
      expect(await tabInRow(page, `#${id}`, reach), `${key} → ${id}`).toEqual({
        inside: true,
        scrollX: 0,
        overflow: false,
      });
    }
  });

  test("K3: a Services row click reveals the selected tab in its row", async ({
    page,
  }) => {
    await gotoHydrated(page);
    // The ring is not drawn after a mouse click; keep room for it anyway.
    const reach = 5;
    for (const id of [TAB_IDS[3], TAB_IDS[0], TAB_IDS[2]]) {
      await toTop(page);
      await page.locator(`a[data-prices-tab="${id}"]`).click();
      await nextFrames(page);
      expect((await pricesState(page)).selected).toEqual([id]);
      expect(
        await tabInRow(page, `#prices-tab-${id}`, reach),
        `row ${id}`,
      ).toEqual({ inside: true, scrollX: 0, overflow: false });
    }
  });
});

/** Phone widths, the narrowest the site supports first, up to the last one below 768. */
const TAB_ROW_WIDTHS = [320, 360, 375, 390, 430, 767] as const;

for (const width of TAB_ROW_WIDTHS) {
  test(`J22, DS §7.6 at ${width}: all four tabs are fully visible, 44 px tall, and the row does not scroll`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 800 });
    await gotoHydrated(page);
    const { scroller, tabs } = await page.evaluate(() => {
      const list = document.querySelector('#prices [role="tablist"]')!;
      const row = list.parentElement!;
      const box = row.getBoundingClientRect();
      return {
        scroller: {
          left: box.left,
          right: box.right,
          scrollWidth: row.scrollWidth,
          clientWidth: row.clientWidth,
        },
        tabs: [...list.querySelectorAll('[role="tab"]')].map((tab) => {
          const { left, right, height } = tab.getBoundingClientRect();
          return { left, right, height };
        }),
      };
    });
    expect(scroller.scrollWidth).toBeLessThanOrEqual(scroller.clientWidth);
    expect(tabs).toHaveLength(TAB_IDS.length);
    for (const tab of tabs) {
      expect(tab.left).toBeGreaterThanOrEqual(scroller.left);
      expect(tab.right).toBeLessThanOrEqual(scroller.right);
      expect(tab.height).toBeGreaterThanOrEqual(44);
    }
  });
}

for (const viewport of VIEWPORTS) {
  test.describe(`without JavaScript at ${viewport.width} (K1, L2)`, () => {
    test.use({ viewport, javaScriptEnabled: false });

    test("the tab row is hidden; every panel shows under its h3, 24 px to content, 48 px apart", async ({
      page,
    }) => {
      await page.goto("/");
      await fontsReady(page);
      const layout = await page.evaluate(() => {
        const shown = (el: Element) => getComputedStyle(el).display !== "none";
        const panels = [
          ...document.querySelectorAll('#prices [role="tabpanel"]'),
        ];
        const gap = (a: Element, b: Element) =>
          b.getBoundingClientRect().top - a.getBoundingClientRect().bottom;
        return {
          tabRowShown: shown(
            document.querySelector('#prices [role="tablist"]')!.parentElement!,
          ),
          panelsShown: panels.map(shown),
          headings: panels.map((panel) => {
            const h3 = panel.querySelector(":scope > h3");
            return h3 && shown(h3) ? h3.textContent : null;
          }),
          headingToContent: panels.map((panel) => {
            const h3 = panel.querySelector(":scope > h3")!;
            return gap(h3, h3.nextElementSibling!);
          }),
          betweenPanels: panels
            .slice(1)
            .map((panel, i) => gap(panels[i], panel)),
          rowsOnScreen: [...document.querySelectorAll("#prices li")].filter(
            (li) => li.getBoundingClientRect().height > 0,
          ).length,
        };
      });
      expect(layout.tabRowShown).toBe(false);
      expect(layout.panelsShown).toEqual(TAB_IDS.map(() => true));
      expect(layout.headings).toEqual(
        priceCategories.map((category) => category.label),
      );
      expect(layout.rowsOnScreen).toBe(ROW_COUNT);
      for (const value of layout.headingToContent) {
        expect(Math.abs(value - NOJS_HEADING_GAP_PX)).toBeLessThanOrEqual(
          SPACING_TOLERANCE_PX,
        );
      }
      for (const value of layout.betweenPanels) {
        expect(Math.abs(value - NOJS_PANEL_GAP_PX)).toBeLessThanOrEqual(
          SPACING_TOLERANCE_PX,
        );
      }
    });

    test("F3.3: a Services row still lands Prices at header + 16 px", async ({
      page,
    }) => {
      await page.goto("/");
      await fontsReady(page);
      await page.locator(`a[data-prices-tab="${TAB_IDS[3]}"]`).click();
      await expect
        .poll(async () => {
          const state = await pricesState(page);
          return state.hash === "#prices" && landed(state);
        })
        .toBe(true);
      expect((await pricesState(page)).visible).toEqual([...TAB_IDS]);
    });
  });
}

/**
 * M1 and K10 (DS §7.7): the dot leader starts right after the name's last
 * word, also on wrapped names; leader and price sit on the name's last line,
 * on one baseline. Measured on every row at five widths, with and without
 * JavaScript. Tolerances: the first dot within 0 to 8 px of the last word
 * (4 px margin + 1 px tile inset by design); a visible leader of at least
 * 16 px (DS minimum) less 0.5 px; at least 8 px (the grid gap) less 0.5 px
 * from the last dot to the next cell; baselines within 1.5 px; dots within
 * 1 px of the baseline.
 */
const M1_WIDTHS = [320, 375, 768, 1024, 1440] as const;

function measureRows(leaderGeometry: typeof LEADER) {
  const ascent = (el: Element) => {
    const cs = getComputedStyle(el);
    const ctx = document.createElement("canvas").getContext("2d")!;
    ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    return ctx.measureText("Hg").fontBoundingBoxAscent;
  };
  const textRects = (el: Element) => {
    const range = document.createRange();
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const rects: DOMRect[] = [];
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      if (!n.textContent!.trim()) continue;
      range.selectNodeContents(n);
      rects.push(...[...range.getClientRects()].filter((r) => r.width > 0));
    }
    return rects;
  };
  const rows = [];
  for (const panel of document.querySelectorAll('#prices [role="tabpanel"]')) {
    if (getComputedStyle(panel).display === "none") continue;
    for (const li of panel.querySelectorAll("li")) {
      const [name, time, price] = [...li.children];
      const leader = name.querySelector<HTMLElement>(".leader")!;
      const nameRects = textRects(name);
      const last = nameRects[nameRects.length - 1];
      const nameBaseline = last.top + ascent(name);
      const lr = leader.getBoundingClientRect();
      const contentLeft =
        lr.left + parseFloat(getComputedStyle(leader).paddingLeft);
      // Tiles with a dot centred in each (LEADER, DS §7.7).
      const { tile, dot, inset, firstDotEnd } = leaderGeometry;
      const firstDot = contentLeft + inset;
      const clipEnd = Math.min(lr.right, name.getBoundingClientRect().right);
      const lastDotRight =
        contentLeft +
        Math.floor((clipEnd - contentLeft - inset - dot) / tile) * tile +
        firstDotEnd;
      const amount = price.firstElementChild!;
      const amountRect = textRects(amount)[0];
      const priceBaseline = amountRect.top + ascent(amount);
      const timeRect = textRects(time)[0];
      const timeBaseline = timeRect.top + ascent(time);
      const timeOnLine = Math.abs(timeBaseline - nameBaseline) < 3;
      rows.push({
        name: name.textContent!,
        lines: new Set(nameRects.map((r) => Math.round(r.top))).size,
        wordToDot: firstDot - last.right,
        leaderLength: clipEnd - contentLeft,
        leaderToNext:
          (timeOnLine ? timeRect.left : amountRect.left) - lastDotRight,
        dotsToBaseline: lr.bottom - nameBaseline,
        onLastLine: lr.bottom > last.top && lr.bottom <= last.bottom + 0.5,
        priceToBaseline: priceBaseline - nameBaseline,
        timeToBaseline: timeOnLine ? timeBaseline - nameBaseline : 0,
        leaderShape:
          name.lastChild === leader &&
          leader.childNodes.length === 0 &&
          leader.getAttribute("aria-hidden") === "true",
      });
    }
  }
  return rows;
}

for (const js of [true, false]) {
  test.describe(`M1 leader, ${js ? "with" : "without"} JavaScript`, () => {
    test.use({ javaScriptEnabled: js });

    for (const width of M1_WIDTHS) {
      test(`every row at ${width} px: leader after the last word, price on its baseline`, async ({
        page,
      }) => {
        await page.setViewportSize({ width, height: 900 });
        if (js) await gotoHydrated(page);
        else {
          await page.goto("/");
          await fontsReady(page);
        }
        const rows: ReturnType<typeof measureRows> = [];
        if (js) {
          for (const id of TAB_IDS) {
            await page.locator(`#prices-tab-${id}`).click();
            await expect(page.locator(`#prices-tab-${id}`)).toHaveAttribute(
              "aria-selected",
              "true",
            );
            rows.push(...(await page.evaluate(measureRows, LEADER)));
          }
        } else {
          rows.push(...(await page.evaluate(measureRows, LEADER)));
        }
        expect(rows).toHaveLength(ROW_COUNT);

        const bad = rows.filter(
          (row) =>
            !(row.wordToDot >= 0 && row.wordToDot <= 8) ||
            !(row.leaderLength >= LEADER.minLength - 0.5) ||
            !(row.leaderToNext >= 7.5) ||
            !(Math.abs(row.dotsToBaseline) <= 1) ||
            !row.onLastLine ||
            !(Math.abs(row.priceToBaseline) <= 1.5) ||
            !(Math.abs(row.timeToBaseline) <= 1.5) ||
            !row.leaderShape,
        );
        expect(bad).toEqual([]);

        const wrapped = rows.filter((row) => row.lines > 1).length;
        test.info().annotations.push({
          type: "wrapped names",
          description: String(wrapped),
        });
        if (width === 320) {
          // Otherwise M1's wrapped case is not exercised (T2.3: 7 at 320).
          expect(wrapped, "some names wrap at 320 px").toBeGreaterThan(0);
        }
      });
    }
  });
}

/**
 * These two tests exist only to produce review evidence (QA definition of
 * done: screenshots at 375 and 1440). They assert nothing about the layout;
 * the files land in test-results/ and are attached to the report.
 */
test.describe("evidence screenshots", () => {
  for (const viewport of VIEWPORTS) {
    test(`Prices at ${viewport.width}, Nails and Feet`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await gotoHydrated(page);
      const section = page.locator("#prices");
      for (const id of [TAB_IDS[0], TAB_IDS[1]]) {
        await page.locator(`#prices-tab-${id}`).click();
        await expect(page.locator(`#prices-tab-${id}`)).toHaveAttribute(
          "aria-selected",
          "true",
        );
        await page.mouse.move(0, 0);
        await page.evaluate(() =>
          (document.activeElement as HTMLElement).blur(),
        );
        const path = test
          .info()
          .outputPath(`prices-${viewport.width}-${id}.png`);
        // A tall element is captured in slices while scrolling, so the
        // sticky header and the fixed bar would be painted over it.
        await section.screenshot({
          path,
          style: "header, [data-bottombar] { visibility: hidden !important; }",
        });
        await test.info().attach(`prices-${viewport.width}-${id}`, {
          path,
          contentType: "image/png",
        });
      }
    });
  }
});
