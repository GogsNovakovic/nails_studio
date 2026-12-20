import type { ComponentType } from "react";
import { Almond } from "./Almond";
import { Arrow } from "./Arrow";
import { Chevron } from "./Chevron";
import { Clock } from "./Clock";
import { Close } from "./Close";
import { Coffin } from "./Coffin";
import { Foot } from "./Foot";
import { Gift } from "./Gift";
import { Hand } from "./Hand";
import { Heart } from "./Heart";
import type { IconProps } from "./Icon";
import { Lash } from "./Lash";
import { Pause } from "./Pause";
import { Phone } from "./Phone";
import { Pin } from "./Pin";
import { Play } from "./Play";
import { PolishBottle } from "./PolishBottle";
import { Sparkle } from "./Sparkle";
import { Square } from "./Square";
import { Wax } from "./Wax";

/**
 * Every icon with the hooks T4.1 animates. For the `/styleguide` (T5.1), previews and
 * tests only: it imports the whole set, so never import it from a client component.
 * Components import an icon by its own file path (Tech §2, no barrel).
 */
export type IconEntry = {
  /** Component name, as listed in AGENTS "SVG icons". */
  label: string;
  /** The `data-icon` value. */
  name: string;
  Component: ComponentType<IconProps>;
  /** `data-part` groups, in document order. */
  parts: readonly string[];
  /**
   * Number of `<path>`s, one stroke (one subpath) each: the length of the draw-on
   * sequence (80 ms stagger per path). Upper bound for the PolishBottle poses.
   */
  maxPaths: number;
};

export const ICONS: readonly IconEntry[] = [
  {
    label: "Lash",
    name: "lash",
    Component: Lash,
    parts: ["eyelid"],
    maxPaths: 7,
  },
  {
    label: "PolishBottle",
    name: "polish-bottle",
    Component: PolishBottle,
    parts: ["bottle", "drip"],
    maxPaths: 4,
  },
  {
    label: "Hand",
    name: "hand",
    Component: Hand,
    parts: ["fingers"],
    maxPaths: 6,
  },
  {
    label: "Foot",
    name: "foot",
    Component: Foot,
    parts: ["toes"],
    maxPaths: 3,
  },
  { label: "Wax", name: "wax", Component: Wax, parts: ["strip"], maxPaths: 5 },
  {
    label: "Clock",
    name: "clock",
    Component: Clock,
    parts: ["minute"],
    maxPaths: 3,
  },
  {
    label: "Pin",
    name: "pin",
    Component: Pin,
    parts: ["pin", "ground"],
    maxPaths: 3,
  },
  {
    label: "Phone",
    name: "phone",
    Component: Phone,
    parts: ["handset"],
    maxPaths: 1,
  },
  { label: "Gift", name: "gift", Component: Gift, parts: ["lid"], maxPaths: 3 },
  {
    label: "Sparkle",
    name: "sparkle",
    Component: Sparkle,
    parts: ["star"],
    maxPaths: 2,
  },
  {
    label: "Heart",
    name: "heart",
    Component: Heart,
    parts: ["heart"],
    maxPaths: 1,
  },
  { label: "Play", name: "play", Component: Play, parts: [], maxPaths: 1 },
  { label: "Pause", name: "pause", Component: Pause, parts: [], maxPaths: 2 },
  {
    label: "Almond",
    name: "almond",
    Component: Almond,
    parts: [],
    maxPaths: 1,
  },
  {
    label: "Coffin",
    name: "coffin",
    Component: Coffin,
    parts: [],
    maxPaths: 1,
  },
  {
    label: "Square",
    name: "square",
    Component: Square,
    parts: [],
    maxPaths: 1,
  },
  {
    label: "Arrow",
    name: "arrow",
    Component: Arrow,
    parts: ["arrow"],
    maxPaths: 2,
  },
  {
    label: "Close",
    name: "close",
    Component: Close,
    parts: ["cross"],
    maxPaths: 2,
  },
  {
    label: "Chevron",
    name: "chevron",
    Component: Chevron,
    parts: ["chevron"],
    maxPaths: 1,
  },
];
