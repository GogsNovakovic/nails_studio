/**
 * Registry import guard (Tech §5, PRD §10 16 Dec D8f, tasks T1.4).
 *
 * `components/icons/registry.ts` imports the whole icon set, so no client
 * module may reach it. A client module is a file whose directive prologue holds
 * "use client"; everything it imports, directly or transitively, through
 * relative or "@/" specifiers (static, `export … from`, `import()`,
 * `require()`, `import type`) ends up on the client side. Packages are not
 * followed. The walker reads the file system, never git.
 *
 * Type-only imports are counted too: Tech §5 says the registry "is never
 * imported by a client component", without an exception for types.
 */

import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, extname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

import ts from "typescript";
import { describe, expect, test } from "vitest";

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const FIXTURE = join(REPO, "tests", "fixtures", "client-imports");
const REGISTRY = join("components", "icons", "registry.ts");

const SOURCE_EXTENSIONS = [
  ".ts",
  ".tsx",
  ".mts",
  ".cts",
  ".js",
  ".jsx",
  ".mjs",
  ".cjs",
];
const SKIP_DIRS = new Set([
  "node_modules",
  ".next",
  "out",
  ".claude",
  "assets-src",
  ".git",
]);

/** Every source file under `root`, skipping build output, agent worktrees and `skip` (paths relative to root). */
function listSources(root: string, skip: readonly string[] = []): string[] {
  const files: string[] = [];
  const walk = (dir: string) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = join(dir, entry.name);
      const rel = relative(root, full);
      if (skip.some((s) => rel === s || rel.startsWith(s + sep))) continue;
      if (entry.isDirectory()) {
        if (!SKIP_DIRS.has(entry.name)) walk(full);
      } else if (SOURCE_EXTENSIONS.includes(extname(entry.name))) {
        files.push(full);
      }
    }
  };
  walk(root);
  return files.sort();
}

type Parsed = { isClient: boolean; specifiers: string[] };

function parseSource(file: string): Parsed {
  const text = readFileSync(file, "utf8");
  const ext = extname(file);
  const kind =
    ext === ".tsx"
      ? ts.ScriptKind.TSX
      : ext === ".jsx"
        ? ts.ScriptKind.JSX
        : [".js", ".mjs", ".cjs"].includes(ext)
          ? ts.ScriptKind.JS
          : ts.ScriptKind.TS;
  const sf = ts.createSourceFile(
    file,
    text,
    ts.ScriptTarget.Latest,
    true,
    kind,
  );

  // Directive prologue: leading string-literal expression statements.
  let isClient = false;
  for (const statement of sf.statements) {
    if (
      !ts.isExpressionStatement(statement) ||
      !ts.isStringLiteral(statement.expression)
    ) {
      break;
    }
    if (statement.expression.text === "use client") isClient = true;
  }

  const specifiers: string[] = [];
  const visit = (node: ts.Node) => {
    if (
      (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) &&
      node.moduleSpecifier !== undefined &&
      ts.isStringLiteral(node.moduleSpecifier)
    ) {
      specifiers.push(node.moduleSpecifier.text);
    } else if (
      ts.isImportEqualsDeclaration(node) &&
      ts.isExternalModuleReference(node.moduleReference) &&
      ts.isStringLiteral(node.moduleReference.expression)
    ) {
      specifiers.push(node.moduleReference.expression.text);
    } else if (
      ts.isCallExpression(node) &&
      (node.expression.kind === ts.SyntaxKind.ImportKeyword ||
        (ts.isIdentifier(node.expression) &&
          node.expression.text === "require")) &&
      node.arguments.length > 0 &&
      ts.isStringLiteralLike(node.arguments[0])
    ) {
      specifiers.push(node.arguments[0].text);
    } else if (
      ts.isImportTypeNode(node) &&
      ts.isLiteralTypeNode(node.argument) &&
      ts.isStringLiteral(node.argument.literal)
    ) {
      specifiers.push(node.argument.literal.text);
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);
  return { isClient, specifiers };
}

/** Resolves a relative or "@/" specifier to a file; `null` for packages, `undefined` if not found. */
function resolveSpecifier(
  specifier: string,
  from: string,
  root: string,
): string | null | undefined {
  let base: string;
  if (specifier.startsWith("./") || specifier.startsWith("../")) {
    base = resolve(dirname(from), specifier);
  } else if (specifier.startsWith("@/")) {
    base = join(root, specifier.slice(2));
  } else {
    return null;
  }
  const candidates = [
    base,
    ...SOURCE_EXTENSIONS.map((ext) => base + ext),
    ...SOURCE_EXTENSIONS.map((ext) => join(base, "index" + ext)),
  ];
  return candidates.find((c) => existsSync(c) && statSync(c).isFile());
}

type Scan = {
  clientFiles: string[];
  /** One entry per client file that reaches the registry: the import chain, relative paths. */
  violations: string[][];
  unresolved: string[];
};

function scan(root: string, skip: readonly string[] = []): Scan {
  const target = join(root, REGISTRY);
  const cache = new Map<string, Parsed>();
  const parsed = (file: string) => {
    let p = cache.get(file);
    if (p === undefined) {
      p = parseSource(file);
      cache.set(file, p);
    }
    return p;
  };
  const rel = (file: string) => relative(root, file).split(sep).join("/");
  const unresolved = new Set<string>();

  const sources = listSources(root, skip);
  for (const file of sources) {
    for (const spec of parsed(file).specifiers) {
      if (resolveSpecifier(spec, file, root) === undefined) {
        unresolved.add(`${rel(file)}: ${spec}`);
      }
    }
  }

  const clientFiles = sources.filter((file) => parsed(file).isClient);
  const violations: string[][] = [];
  for (const start of clientFiles) {
    const parent = new Map<string, string | null>([[start, null]]);
    const queue = [start];
    let hit: string | undefined;
    while (queue.length > 0 && hit === undefined) {
      const file = queue.shift()!;
      if (!SOURCE_EXTENSIONS.includes(extname(file))) continue;
      for (const spec of parsed(file).specifiers) {
        const next = resolveSpecifier(spec, file, root);
        if (next == null || parent.has(next)) continue;
        parent.set(next, file);
        if (next === target) {
          hit = next;
          break;
        }
        queue.push(next);
      }
    }
    if (hit !== undefined) {
      const chain: string[] = [];
      for (let f: string | null = hit; f !== null; f = parent.get(f)!) {
        chain.unshift(rel(f));
      }
      violations.push(chain);
    }
  }
  return {
    clientFiles: clientFiles.map(rel),
    violations,
    unresolved: [...unresolved].sort(),
  };
}

describe("no client module imports components/icons/registry.ts (Tech §5, D8f)", () => {
  test("the registry exists where the guard looks for it", () => {
    // A rename would make the guard pass vacuously.
    expect(existsSync(join(REPO, REGISTRY))).toBe(true);
  });

  test("every relative and @/ import in the repo resolves, so no path is skipped", () => {
    expect(scan(REPO, ["tests/fixtures"]).unresolved).toStrictEqual([]);
  });

  test("no 'use client' file reaches the registry, directly or transitively", () => {
    const { violations } = scan(REPO, ["tests/fixtures"]);
    expect(violations.map((chain) => chain.join(" -> "))).toStrictEqual([]);
  });
});

/** Every file `start` reaches through relative and "@/" imports (packages not followed), relative paths. */
function reachable(root: string, start: string): string[] {
  const seen = new Set<string>([join(root, start)]);
  const queue = [join(root, start)];
  while (queue.length > 0) {
    const file = queue.shift()!;
    if (!SOURCE_EXTENSIONS.includes(extname(file))) continue;
    for (const spec of parseSource(file).specifiers) {
      const next = resolveSpecifier(spec, file, root);
      if (next == null || seen.has(next)) continue;
      seen.add(next);
      queue.push(next);
    }
  }
  return [...seen]
    .map((f) => relative(root, f).split(sep).join("/"))
    .filter((f) => f !== start)
    .sort();
}

describe("Tabs is the only Prices client island and reaches no content/ or lib/ module (T2.3; Tech §2)", () => {
  const TABS = "components/ui/Tabs.tsx";
  const { clientFiles } = scan(REPO, ["tests/fixtures"]);

  test("the guard finds components/ui/Tabs.tsx as a client file", () => {
    expect(existsSync(join(REPO, TABS))).toBe(true);
    expect(clientFiles).toContain(TABS);
  });

  test("Prices.tsx and PriceRow.tsx are Server Components", () => {
    expect(clientFiles).not.toContain("components/sections/Prices.tsx");
    expect(clientFiles).not.toContain("components/ui/PriceRow.tsx");
  });

  test("Tabs imports only packages: nothing in content/, lib/ or any other repo file", () => {
    const reached = reachable(REPO, TABS);
    expect(
      reached.filter((f) => f.startsWith("content/") || f.startsWith("lib/")),
    ).toStrictEqual([]);
    expect(reached).toStrictEqual([]);
    // Its only package is React.
    const packages = parseSource(join(REPO, TABS)).specifiers.filter(
      (spec) => resolveSpecifier(spec, join(REPO, TABS), REPO) === null,
    );
    expect([...new Set(packages)]).toStrictEqual(["react"]);
  });

  test("the reachability walk bites: the Prices server tree does reach content/ and lib/", () => {
    const reached = reachable(REPO, "components/sections/Prices.tsx");
    expect(reached).toEqual(
      expect.arrayContaining([
        "components/ui/Tabs.tsx",
        "components/ui/PriceRow.tsx",
        "content/copy.ts",
        "content/prices.ts",
        "lib/price.ts",
      ]),
    );
  });
});

describe("BundleCalculator is the only Offers client island and reaches no repo file (T2.4; Tech §2; PRD §10, 21 Dec, S1)", () => {
  const ISLAND = "components/ui/BundleCalculator.tsx";
  const OFFERS = "components/sections/Offers.tsx";
  const { clientFiles } = scan(REPO, ["tests/fixtures"]);

  test("the guard finds components/ui/BundleCalculator.tsx as a client file", () => {
    expect(existsSync(join(REPO, ISLAND))).toBe(true);
    expect(clientFiles).toContain(ISLAND);
  });

  test("Offers.tsx is a Server Component", () => {
    expect(existsSync(join(REPO, OFFERS))).toBe(true);
    expect(clientFiles).not.toContain(OFFERS);
  });

  test("BundleCalculator imports only the react package: nothing in content/, lib/ or any other repo file", () => {
    const reached = reachable(REPO, ISLAND);
    expect(
      reached.filter((f) => f.startsWith("content/") || f.startsWith("lib/")),
    ).toStrictEqual([]);
    expect(reached).toStrictEqual([]);
    const packages = parseSource(join(REPO, ISLAND)).specifiers.filter(
      (spec) => resolveSpecifier(spec, join(REPO, ISLAND), REPO) === null,
    );
    expect([...new Set(packages)]).toStrictEqual(["react"]);
  });

  test("the reachability walk bites: the Offers server tree does reach the island, lib/bundle, lib/fill and content/offers", () => {
    const reached = reachable(REPO, OFFERS);
    expect(reached).toEqual(
      expect.arrayContaining([
        ISLAND,
        "content/copy.ts",
        "content/offers.ts",
        "lib/bundle.ts",
        "lib/fill.ts",
        "lib/links.ts",
      ]),
    );
  });
});

describe("Lightbox is the only Gallery client island and reaches no repo file (T2.5; Tech §2; PRD §10, 23 Dec, E9)", () => {
  const ISLAND = "components/ui/Lightbox.tsx";
  const GALLERY = "components/sections/Gallery.tsx";
  const { clientFiles } = scan(REPO, ["tests/fixtures"]);

  test("the guard finds components/ui/Lightbox.tsx as a client file", () => {
    expect(existsSync(join(REPO, ISLAND))).toBe(true);
    expect(clientFiles).toContain(ISLAND);
  });

  test("Gallery.tsx and the icons it passes are not client files", () => {
    expect(existsSync(join(REPO, GALLERY))).toBe(true);
    expect(clientFiles).not.toContain(GALLERY);
    expect(clientFiles).not.toContain("components/icons/Close.tsx");
    expect(clientFiles).not.toContain("components/icons/Chevron.tsx");
  });

  test("Lightbox imports only the react package: nothing in content/, lib/ or any other repo file", () => {
    expect(reachable(REPO, ISLAND)).toStrictEqual([]);
    const packages = parseSource(join(REPO, ISLAND)).specifiers.filter(
      (spec) => resolveSpecifier(spec, join(REPO, ISLAND), REPO) === null,
    );
    expect([...new Set(packages)]).toStrictEqual(["react"]);
  });

  test("the reachability walk bites: the Gallery server tree does reach the island, the icons, content and lib/fill", () => {
    expect(reachable(REPO, GALLERY)).toEqual(
      expect.arrayContaining([
        ISLAND,
        "components/icons/Chevron.tsx",
        "components/icons/Close.tsx",
        "content/copy.ts",
        "content/gallery.ts",
        "lib/fill.ts",
      ]),
    );
  });
});

describe("the four Shade studio islands import only React, each other and lib/look-url.ts (T2.6; Tech §2; PRD §10, 24 Dec, J3)", () => {
  const ISLANDS = [
    "components/shade/LookButton.tsx",
    "components/shade/LookSummary.tsx",
    "components/shade/NailHand.tsx",
    "components/shade/ShadeProvider.tsx",
  ];
  const LOOK_URL = "lib/look-url.ts";
  const SECTION = "components/sections/ShadeStudio.tsx";
  const { clientFiles } = scan(REPO, ["tests/fixtures"]);
  /** Specifiers of `file` that are packages. */
  const packagesOf = (file: string) =>
    parseSource(join(REPO, file)).specifiers.filter(
      (spec) => resolveSpecifier(spec, join(REPO, file), REPO) === null,
    );

  test("they are the only client files in components/shade: the hand and the pickers are Server Components", () => {
    expect(
      clientFiles.filter((f) => f.startsWith("components/shade/")),
    ).toStrictEqual(ISLANDS);
    for (const file of [
      SECTION,
      "components/shade/HandArt.tsx",
      "components/shade/TonePicker.tsx",
      "components/shade/ShadePicker.tsx",
      "components/shade/ShapePicker.tsx",
      "components/shade/FinishPicker.tsx",
      "components/ui/Swatch.tsx",
    ]) {
      expect(existsSync(join(REPO, file)), file).toBe(true);
      expect(clientFiles).not.toContain(file);
    }
  });

  test.each(ISLANDS)(
    "%s reaches nothing else: no content/, lib/fill or MetaLine",
    (island) => {
      const allowed = new Set([...ISLANDS, LOOK_URL]);
      expect(
        reachable(REPO, island).filter((f) => !allowed.has(f)),
      ).toStrictEqual([]);
      expect([...new Set(packagesOf(island))]).toStrictEqual(["react"]);
    },
  );

  test("lib/look-url.ts has no import at all", () => {
    expect(parseSource(join(REPO, LOOK_URL)).specifiers).toStrictEqual([]);
  });

  test("the reachability walk bites: the section's server tree does reach the islands, content/shades, lib/fill and lib/look-url", () => {
    expect(reachable(REPO, SECTION)).toEqual(
      expect.arrayContaining([
        ...ISLANDS,
        "content/copy.ts",
        "content/shades.ts",
        "lib/fill.ts",
        LOOK_URL,
      ]),
    );
  });
});

describe("BottleStage keeps three, content/ and the scene out of the first client JS (T4.4; F10.6; Tech §2, §6)", () => {
  const STAGE = "components/three/BottleStage.tsx";
  const SCENE = "components/three/PolishBottleScene.tsx";
  const parse = (file: string) => {
    const path = join(REPO, file);
    return ts.createSourceFile(
      path,
      readFileSync(path, "utf8"),
      ts.ScriptTarget.Latest,
      true,
      ts.ScriptKind.TSX,
    );
  };
  /** Specifiers that end up in the same chunk: no `import type`, no `import()`. */
  const bundled = (file: string) =>
    parse(file).statements.flatMap((node) =>
      (ts.isImportDeclaration(node) &&
        node.importClause?.phaseModifier !== ts.SyntaxKind.TypeKeyword) ||
      (ts.isExportDeclaration(node) && !node.isTypeOnly)
        ? node.moduleSpecifier && ts.isStringLiteral(node.moduleSpecifier)
          ? [node.moduleSpecifier.text]
          : []
        : [],
    );

  test("it is the only client file in components/three: the scene is client code because it loads it", () => {
    const { clientFiles } = scan(REPO, ["tests/fixtures"]);
    expect(
      clientFiles.filter((f) => f.startsWith("components/three/")),
    ).toStrictEqual([STAGE]);
  });

  test("it bundles only React and ShadeProvider; the scene comes through import()", () => {
    expect(bundled(STAGE).sort()).toStrictEqual([
      "@/components/shade/ShadeProvider",
      "react",
    ]);
    expect(readFileSync(join(REPO, STAGE), "utf8")).toContain(
      'import("./PolishBottleScene")',
    );
  });

  test("nothing but BottleStage names the scene, and no other file imports three", () => {
    const importers = listSources(REPO, ["tests", "e2e", "scripts"])
      .map((file) => relative(REPO, file).split(sep).join("/"))
      .filter((file) => !file.startsWith("components/three/"))
      .filter((file) =>
        parseSource(join(REPO, file)).specifiers.some((spec) =>
          /^(three|@react-three\/.*)$|PolishBottle(Scene|Model)|\/three\/bottle-/.test(
            spec,
          ),
        ),
      );
    expect(importers).toStrictEqual([]);
  });

  test("the check bites: the scene does bundle three", () => {
    expect(bundled(SCENE)).toEqual(
      expect.arrayContaining(["three", "@react-three/fiber"]),
    );
  });
});

describe("VisitStatus is the only Visit client island and reaches only lib/open-hours.ts (T2.10; Tech §2)", () => {
  const ISLAND = "components/sections/VisitStatus.tsx";
  const CORE = "lib/open-hours.ts";
  const { clientFiles } = scan(REPO, ["tests/fixtures"]);

  test("it is the only client file in components/sections", () => {
    expect(
      clientFiles.filter((f) => f.startsWith("components/sections/")),
    ).toStrictEqual([ISLAND]);
    for (const name of ["Studio", "Faq", "Reviews", "Visit", "VisitMap"]) {
      expect(existsSync(join(REPO, `components/sections/${name}.tsx`))).toBe(
        true,
      );
    }
  });

  test("it imports react and the data-free hours core: no content/, lib/hours or lib/fill", () => {
    expect(reachable(REPO, ISLAND)).toStrictEqual([CORE]);
    expect(parseSource(join(REPO, CORE)).specifiers).toStrictEqual([]);
    const packages = parseSource(join(REPO, ISLAND)).specifiers.filter(
      (spec) => resolveSpecifier(spec, join(REPO, ISLAND), REPO) === null,
    );
    expect([...new Set(packages)]).toStrictEqual(["react"]);
  });

  test("the reachability walk bites: the Visit server tree does reach the island, content and lib/hours", () => {
    expect(reachable(REPO, "components/sections/Visit.tsx")).toEqual(
      expect.arrayContaining([
        ISLAND,
        CORE,
        "content/copy.ts",
        "content/studio.ts",
        "lib/fill.ts",
        "lib/hours.ts",
      ]),
    );
  });
});

describe("the motion islands import only React (T4.1, T4.2; Tech §2, §5, §7; PRD §10, 28 Dec, J20)", () => {
  const ISLANDS = [
    "components/motion/HeroVideo.tsx",
    "components/motion/OnView.tsx",
  ];
  const HERO = "components/sections/Hero.tsx";
  const { clientFiles } = scan(REPO, ["tests/fixtures"]);

  test("they are the only client files in components/motion; Hero and the page stay Server Components", () => {
    expect(
      clientFiles.filter((f) => f.startsWith("components/motion/")),
    ).toStrictEqual(ISLANDS);
    for (const file of [
      HERO,
      "app/page.tsx",
      "components/icons/Icon.tsx",
      "components/icons/Pause.tsx",
      "components/icons/Play.tsx",
    ]) {
      expect(existsSync(join(REPO, file)), file).toBe(true);
      expect(clientFiles).not.toContain(file);
    }
  });

  test.each(ISLANDS)(
    "%s reaches no repo file: labels, icons and the media query come as props",
    (island) => {
      expect(reachable(REPO, island)).toStrictEqual([]);
      expect([
        ...new Set(parseSource(join(REPO, island)).specifiers),
      ]).toStrictEqual(["react"]);
    },
  );

  test("the reachability walk bites: the server tree does reach both islands, the icons and the copy", () => {
    expect(reachable(REPO, "app/page.tsx")).toEqual(
      expect.arrayContaining([
        ...ISLANDS,
        HERO,
        "components/icons/Pause.tsx",
        "components/icons/Play.tsx",
        "content/copy.ts",
      ]),
    );
  });
});

describe("the walker bites (fixture tests/fixtures/client-imports)", () => {
  const result = scan(FIXTURE);

  test("finds the client files, including one with a comment before the directive", () => {
    expect(result.clientFiles).toStrictEqual([
      "components/ClientClean.tsx",
      "components/ClientDirectAfterComment.tsx",
      "components/ClientDynamic.ts",
      "components/ClientIndirect.tsx",
      "components/ClientRequire.ts",
    ]);
  });

  test("fails on a direct, a transitive (@/ alias), a dynamic and a require() import; passes a server import and a clean client", () => {
    expect(result.violations).toStrictEqual([
      [
        "components/ClientDirectAfterComment.tsx",
        "components/icons/registry.ts",
      ],
      ["components/ClientDynamic.ts", "components/icons/registry.ts"],
      [
        "components/ClientIndirect.tsx",
        "components/helper.ts",
        "components/icons/registry.ts",
      ],
      ["components/ClientRequire.ts", "components/icons/registry.ts"],
    ]);
  });

  test("fixture imports all resolve", () => {
    expect(result.unresolved).toStrictEqual([]);
  });
});
