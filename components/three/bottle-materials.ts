import {
  AdditiveBlending,
  BackSide,
  Color,
  CustomBlending,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MultiplyBlending,
  OneFactor,
  Vector2,
  Vector4,
  type IUniform,
  type Material,
} from "three";

import {
  defaultLook,
  finishMaterials,
  handFinishes,
  shades,
  type FinishMaterial,
  type Shade,
} from "@/content/shades";
import type { LookIds } from "@/lib/look-url";

import { DISTANCE, HEIGHT, LIFT, outline } from "./bottle-geometry";

/**
 * The bottle's materials (DS §3.3, §3.4; Tech §6). Physical glass, polish and
 * cap from three, each with a small addition to its shader where the stock
 * material has no answer:
 * - glass: the cream rim light DS §3.4 asks for. A lamp behind the bottle only
 *   lights an edge at some angles, so the light sits on the four vertical
 *   edges, the shoulder and the foot, wherever they turn away from the eye.
 *   The glass also carries the cat-eye band (see `glassMaterial`);
 * - polish: the ombre and the chrome gradient. These and the band come from the
 *   same recipes as the nails (`handFinishes`), so the hand and the bottle match;
 * - both: no lamp may fill a whole flat side (see `FLAT`).
 */

/** Colours read from the CSS tokens by the scene. */
export type Tokens = Readonly<
  Record<"niche" | "ledge" | "rim" | "fill" | "cap" | "shadow", string>
>;

/** A number as GLSL. */
const float = (value: number) => value.toFixed(4);

/** Adds GLSL and uniforms to a stock material; `vLocal` is the model position. */
function extendShader(
  material: Material,
  uniforms: Record<string, IUniform>,
  declarations: string,
  chunks: Record<string, string>,
) {
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        "#include <common>\nvarying vec3 vLocal;\nvarying float vAcross;",
      )
      .replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
        vLocal = position;
        vAcross = (modelMatrix * vec4(position, 1.0)).x;`,
      );
    let fragment = shader.fragmentShader.replace(
      "#include <common>",
      `#include <common>
      varying vec3 vLocal;
      varying float vAcross;
      ${declarations}`,
    );
    for (const [chunk, code] of Object.entries(chunks)) {
      const include = `#include <${chunk}>`;
      fragment = fragment.replace(include, `${include}\n${code}`);
    }
    shader.fragmentShader = fragment;
  };
}

/**
 * A flat side mirrors one spot of the studio, so at some angles a whole side
 * would turn the colour of a lamp and hide the polish. Flat parts therefore
 * mirror nothing brighter than the dark room (`dim`). The rounded edges squeeze
 * every lamp into a thin line and keep it: the highlights stay crisp and slide
 * along the edges while the bottle turns.
 */
const FLAT = {
  /** Slope against the middle of the side: flat up to the first, curved from the second. */
  slope: [0.05, 0.16],
  /** The brightest reflection on a flat part, in times the niche colour. */
  dim: 2,
} as const;

const dimUniform = ({ niche }: Tokens) => ({
  dim: { value: new Color(niche).multiplyScalar(FLAT.dim) },
});

/**
 * GLSL for a part whose outline has this exponent (see `Ring`) and whose sides
 * are straight from `bottom` to `top`.
 */
const calmFlats = (
  exponent: number,
  bottom: number,
  top: number,
  limit = "dim",
) => /* glsl */ `
  vec2 plan = abs(vLocal.xz);
  float slope = pow(min(plan.x, plan.y) / max(max(plan.x, plan.y), 0.001), ${float(exponent - 1)});
  float calm = (1.0 - smoothstep(${FLAT.slope.map(float).join(", ")}, slope))
    * smoothstep(${float(bottom - 0.02)}, ${float(bottom + 0.02)}, vLocal.y)
    * (1.0 - smoothstep(${float(top - 0.02)}, ${float(top + 0.02)}, vLocal.y));
  radiance = mix(radiance, min(radiance, ${limit}), calm);
  #ifdef USE_CLEARCOAT
    clearcoatRadiance = mix(clearcoatRadiance, min(clearcoatRadiance, ${limit}), calm);
  #endif`;
const calmGlass = calmFlats(8, 0.08, 1);

/** Polish body, from its bottom to its shoulder. */
const [BOTTOM, TOP] = [0.18, 1.05];

const band = handFinishes["cat-eye"];
const [, sweepHex, sweepShadow] = handFinishes.chrome.stops;

/** The band's middle, up from the bottle's middle, and half its thickness. */
const BAND = {
  y: BOTTOM + (TOP - BOTTOM) * (1 - band.restFromTip) - HEIGHT / 2,
  half: ((TOP - BOTTOM) * band.bandLength) / 2,
  slope: Math.tan((band.bandAngleDeg * Math.PI) / 180),
  /** Half the width of the polish at the band. */
  body: 0.37,
};

/**
 * Where the band is on screen when the bottle is turned by `yaw`: its middle,
 * which glides with the side that faces the eye and is back on the axis when
 * a corner does, and how far it reaches from there. The polish is a square
 * with round corners, so both repeat with every quarter turn.
 */
function bandAt(yaw: number): [middle: number, reach: number] {
  const middle = 0.1 * Math.sin(4 * yaw);
  const [cos, sin] = [Math.abs(Math.cos(yaw)), Math.abs(Math.sin(yaw))];
  const outline = BAND.body * (cos ** 1.25 + sin ** 1.25) ** 0.8;
  return [middle, outline - 0.5 * Math.abs(middle)];
}

/** Width of the rim light in body widths, and at least this many pixels. */
const RIM = { width: 0.021, pixels: 3.6 };

/**
 * DS §3.4: transmission 1, roughness 0.05, ior 1.5, thickness 0.6.
 * `follow` keeps the rim light on the outline: call it on every frame.
 *
 * The cat-eye band is drawn here, over the polish and under the reflections.
 * On the polish itself the glass would bend it at every corner and show parts
 * of it twice. In a real magnetic polish the band belongs to the light, not to
 * the bottle, so it stays where it is while the bottle turns.
 */
export function glassMaterial(
  tokens: Tokens,
  catEye: Record<"band" | "catEye", IUniform>,
) {
  const { rim } = tokens;
  const material = new MeshPhysicalMaterial({
    transmission: 1,
    roughness: 0.05,
    ior: 1.5,
    thickness: 0.6,
    attenuationColor: rim,
    attenuationDistance: 6,
  });
  const uniforms = {
    rim: { value: new Color(rim) },
    rimWidth: { value: 0 },
    wall: { value: new Vector4() },
    lean: { value: new Vector2() },
    sweep: { value: new Vector2() },
    ...dimUniform(tokens),
    ...catEye,
  };
  extendShader(
    material,
    uniforms,
    `uniform vec3 dim;
    uniform vec3 rim;
    uniform float rimWidth;
    uniform vec4 wall;
    uniform vec2 lean;
    uniform vec2 sweep;
    uniform vec3 band;
    uniform float catEye;`,
    {
      // The corners magnify what is behind them; a softer lookup hides the
      // pixels of that picture.
      roughnessmap_fragment: /* glsl */ `
        vec2 side = abs(vLocal.xz);
        float corner = smoothstep(0.7, 0.92, min(side.x, side.y) / max(max(side.x, side.y), 0.001))
          * step(vLocal.y, 1.13);
        roughnessFactor += 0.08 * corner;`,
      emissivemap_fragment: /* glsl */ `
        // How far this point is from the two vertical edges on screen.
        float middle = vLocal.y - ${float(HEIGHT / 2)};
        vec2 scale = ${float(DISTANCE)} / (${float(DISTANCE)} - middle * lean.x - wall.yw * lean.y);
        vec2 onScreen = -vViewPosition.xy / vViewPosition.z * ${float(DISTANCE)};
        float inside = min(onScreen.x - wall.x * scale.x, wall.z * scale.y - onScreen.x);
        float edge = (1.0 - smoothstep(rimWidth, rimWidth * 1.9, inside))
          * (1.0 - smoothstep(1.06, 1.12, vLocal.y));

        // The rounded corners, the shoulder and the foot catch some of it too.
        float shoulder = smoothstep(1.02, 1.1, vLocal.y) * (1.0 - smoothstep(1.125, 1.14, vLocal.y));
        float foot = 1.0 - smoothstep(0.0, 0.07, vLocal.y);
        float away = 1.0 - smoothstep(0.12, 0.72, abs(dot(normal, normalize(vViewPosition))));
        totalEmissiveRadiance += rim * max(edge * 0.66,
          away * max(corner * 0.7, max(shoulder * 0.45, foot * 0.5)));`,
      lights_fragment_maps: calmGlass,
      transmission_fragment: /* glsl */ `
        // One straight sweep, ${band.bandAngleDeg}° off level and lower on the left: a soft
        // core in a wide faint halo, gone before the outline of the polish.
        float level = onScreen.y - ${float(LIFT)} - ${float(BAND.y)} * lean.y + ${float(BAND.body)} * lean.x;
        float along = onScreen.x - sweep.x;
        float across = (level - along * ${float(BAND.slope)}) / ${float(BAND.half)};
        float glint = 0.55 * exp(-1.2 * across * across) + 0.3 * exp(-0.2 * across * across);
        glint *= 1.0 - smoothstep(0.45, 1.05, abs(along) / sweep.y);
        totalDiffuse = mix(totalDiffuse, band, catEye * glint);`,
    },
  );

  function follow(yaw: number, tilt: number, unitsPerPixel: number) {
    uniforms.wall.value.fromArray(outline(yaw));
    uniforms.sweep.value.fromArray(bandAt(yaw));
    uniforms.lean.value.set(Math.sin(tilt), Math.cos(tilt));
    uniforms.rimWidth.value = Math.max(RIM.width, RIM.pixels * unitsPerPixel);
  }
  return { material, follow };
}

/**
 * What the far walls of the glass reflect, added on top of what is behind.
 * The thick base also picks up a little of the polish above it; `polish` is
 * the live colour of the polish.
 */
export function innerGlassMaterial(tokens: Tokens, polish: Color) {
  const material = new MeshPhysicalMaterial({
    color: 0,
    roughness: 0.05,
    specularIntensity: 0.32,
    side: BackSide,
    blending: AdditiveBlending,
    depthWrite: false,
  });
  extendShader(
    material,
    { ...dimUniform(tokens), polish: { value: polish } },
    "uniform vec3 dim; uniform vec3 polish;",
    {
      lights_fragment_maps: calmGlass,
      emissivemap_fragment:
        "totalEmissiveRadiance += polish * 0.14 * (1.0 - smoothstep(0.03, 0.1, vLocal.y));",
    },
  );
  return material;
}

/** DS §3.4: cap-400, roughness 0.35, clearcoat 0.6. */
export function capMaterial({ cap }: Tokens) {
  return new MeshPhysicalMaterial({
    color: cap,
    roughness: 0.35,
    clearcoat: 0.6,
  });
}

/** Multiplies the ledge down to the shadow token where the bottle stands. */
export function shadowMaterial({ ledge, shadow }: Tokens) {
  const [on, under] = [new Color(ledge), new Color(shadow)];
  const material = new MeshBasicMaterial({
    vertexColors: true,
    blending: MultiplyBlending,
    premultipliedAlpha: true,
    depthWrite: false,
    toneMapped: false,
  });
  const dark = new Color(under.r / on.r, under.g / on.g, under.b / on.b);
  extendShader(
    material,
    { dark: { value: dark } },
    "uniform vec3 dark;",
    // `vColor` is the depth of the shadow, from `shadowDisc`.
    { color_fragment: "diffuseColor.rgb = mix(vec3(1.0), dark, vColor.r);" },
  );
  return material;
}

/** Colours of the polish as shader uniforms; `color` is the material's own. */
const COLOURS = ["color", "head", "band", "highlight", "shadow"] as const;
const NUMBERS = [
  "metalness",
  "roughness",
  "clearcoat",
  "clearcoatRoughness",
  "sheen",
] as const;

/** Uniforms of ours, 0 to 1: a shade that is a metal itself, and how even it looks. */
const EXTRAS = ["silver", "even"] as const;

/** A look as plain numbers, so any two looks can be blended (F10.1). */
export type Paint = readonly number[];

/**
 * The polish of a look (F10.3; DS §3.3): the shade's own metalness and
 * roughness unless the finish sets them. French has gloss values. The ombre
 * keeps its two colours under gloss and cat-eye only: `gradientFrom` on top
 * and `hex` at the bottom, as on its swatch.
 */
export function paintOf(look: Pick<LookIds, "shade" | "finish">): Paint {
  const shade: Shade =
    shades.find(({ id }) => id === look.shade) ??
    shades.find(({ id }) => id === defaultLook.shade)!;
  const finish: FinishMaterial =
    finishMaterials[look.finish as keyof typeof finishMaterials];
  // The shade itself is a metal, whatever the finish.
  const silver = Number(shade.metalness === 1);
  const ombre = look.finish === "gloss" || look.finish === "cat-eye";
  const colours = [
    shade.hex,
    (ombre && shade.gradientFrom) || shade.hex,
    shade.catEyeBand,
    shade.chrome.highlight,
    shade.chrome.shadow,
  ];
  return [
    ...colours.flatMap((hex) => new Color(hex).toArray()),
    finish.metalness ?? shade.metalness,
    finish.roughness ?? shade.roughness,
    finish.clearcoat,
    finish.clearcoatRoughness ?? 0,
    // Never 0: three would compile a second shader on the first cat-eye pick.
    Math.max(finish.sheen ?? 0, 0.001),
    silver,
    // In chrome the silver shows the whole sweep, like its nails; in the other
    // finishes those are one colour, so the sweep is softer.
    look.finish === "chrome" ? 0 : silver * 0.45,
  ];
}

/** The polish fades out over this many pixels at its outline. */
const SOFT_EDGE_PX = 4;

/** The polish material and a function that paints a look on it. */
export function polishMaterial(tokens: Tokens) {
  const material = new MeshPhysicalMaterial({
    // A soft sheen would lighten the whole face; this one stays at the edges.
    sheenRoughness: 0.4,
    // The glass corners stretch the outline of the polish many times over, and
    // the few steps of ordinary antialiasing with it. So the outline is
    // blended in the shader instead (see `opaque_fragment`).
    blending: CustomBlending,
    blendSrcAlpha: OneFactor,
  });
  const uniforms = {
    head: { value: new Color() },
    band: { value: new Color() },
    highlight: { value: new Color() },
    shadow: { value: new Color() },
    catEye: { value: 0 },
    silver: { value: 0 },
    even: { value: 0 },
    light: { value: new Color(tokens.rim) },
    ...dimUniform(tokens),
  };
  extendShader(
    material,
    uniforms,
    `uniform vec3 dim;
    uniform vec3 head;
    uniform vec3 highlight;
    uniform vec3 shadow;
    uniform vec3 light;
    uniform float silver;
    uniform float even;`,
    {
      color_fragment: /* glsl */ `
        float rise = (vLocal.y - ${float(BOTTOM)}) / ${float(TOP - BOTTOM)};
        diffuseColor.rgb = mix(diffuseColor.rgb, head, smoothstep(0.05, 0.95, rise));
        vec3 colour = diffuseColor.rgb;
        // The key light is cream. Balanced against it, the polish shows its hex.
        diffuseColor.rgb /= light;`,
      emissivemap_fragment: /* glsl */ `
        // A metal shows only what it mirrors, and the niche is dark: it gets
        // the nails' chrome sweep as its surroundings.
        float x = clamp(vAcross / 0.9 + 0.5, 0.0, 1.0);
        vec3 sweep = x < ${float(sweepHex.offset)}
          ? mix(highlight, colour, x / ${float(sweepHex.offset)})
          : x < ${float(sweepShadow.offset)}
            ? mix(colour, shadow, (x - ${float(sweepHex.offset)}) / ${float(sweepShadow.offset - sweepHex.offset)})
            : mix(shadow, highlight, (x - ${float(sweepShadow.offset)}) / ${float(1 - sweepShadow.offset)});
        // Silver is a colour of its own, so its surroundings are bright enough to
        // show its hex, less the cream of the light and the glass.
        totalEmissiveRadiance += metalness
          * mix(sweep * 0.62, mix(sweep, colour, even) * 1.12 / sqrt(light), silver);`,
      // The plum of the room would tint the silver.
      lights_fragment_maps: calmFlats(5, 0.3, 0.965, "dim * (1.0 - silver)"),
      opaque_fragment: /* glsl */ `
        // Near the outline, facing² grows evenly with the distance from it.
        float facing = dot(normalize(vNormal), normalize(vViewPosition));
        float inward = facing * facing;
        gl_FragColor.a = smoothstep(0.0, ${float(SOFT_EDGE_PX)}, inward / max(fwidth(inward), 0.00001));`,
    },
  );

  function paint(values: Paint) {
    COLOURS.forEach((name, i) => {
      const target = name === "color" ? material.color : uniforms[name].value;
      target.fromArray(values as number[], i * 3);
    });
    NUMBERS.forEach((name, i) => {
      material[name] = values[COLOURS.length * 3 + i];
    });
    EXTRAS.forEach((name, i) => {
      uniforms[name].value = values[COLOURS.length * 3 + NUMBERS.length + i];
    });
    material.sheenColor.copy(uniforms.band.value);
    uniforms.catEye.value = material.sheen;
  }
  return {
    material,
    paint,
    /** For the glass, which draws the cat-eye band. */
    catEye: { band: uniforms.band, catEye: uniforms.catEye },
  };
}
