import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, test } from "vitest";

/**
 * The hero video files (T4.2; Tech §7; PRD §8 N2; PRD §10, J21): Goran's own
 * videos, whole. Reads the containers by hand, so it needs no decoder.
 */

/** Both originals: 145 frames at 24 per second, the last one 6 s in. */
const ORIGINAL_SECONDS = 145 / 24;
const TOLERANCE_SECONDS = 0.1;
/** N2. */
const MAX_BYTES = 2.5 * 1024 * 1024;

/** The body of the first `path[0]` box, then of the next one inside it. */
function box(data: Buffer, [name, ...rest]: readonly string[]): Buffer {
  for (let at = 0; at < data.length; at += data.readUInt32BE(at)) {
    if (data.toString("latin1", at + 4, at + 8) === name) {
      const body = data.subarray(at + 8, at + data.readUInt32BE(at));
      return rest.length ? box(body, rest) : body;
    }
  }
  throw new Error(`no ${name} box`);
}

function mp4Seconds(data: Buffer): number {
  const header = box(data, ["moov", "mvhd"]);
  expect(header[0], "mvhd version").toBe(0);
  return header.readUInt32BE(16) / header.readUInt32BE(12);
}

/** Segment Info: TimestampScale (2AD7B1) in ns, Duration (4489) in its units. */
function webmSeconds(data: Buffer): number {
  const scaleAt = data.indexOf(Buffer.from([0x2a, 0xd7, 0xb1, 0x83]));
  const durationAt = data.indexOf(Buffer.from([0x44, 0x89, 0x88]));
  expect(Math.min(scaleAt, durationAt)).toBeGreaterThan(0);
  const scale = data.readUIntBE(scaleAt + 4, 3);
  return (data.readDoubleBE(durationAt + 3) * scale) / 1e9;
}

describe.each(["hero-desktop", "hero-mobile"])("%s", (name) => {
  const mp4 = readFileSync(join("public", "video", `${name}.mp4`));
  const webm = readFileSync(join("public", "video", `${name}.webm`));

  test("J21: both files last as long as the original, so nothing is cut", () => {
    for (const seconds of [mp4Seconds(mp4), webmSeconds(webm)]) {
      expect(Math.abs(seconds - ORIGINAL_SECONDS)).toBeLessThan(
        TOLERANCE_SECONDS,
      );
    }
  });

  test("N2: each file is under the limit", () => {
    expect(mp4.length).toBeLessThanOrEqual(MAX_BYTES);
    expect(webm.length).toBeLessThanOrEqual(MAX_BYTES);
  });

  test("Tech §7: no sound, and the MP4 can start before it has all arrived", () => {
    expect(box(mp4, ["moov"]).includes("soun")).toBe(false);
    expect(webm.includes("A_OPUS") || webm.includes("A_VORBIS")).toBe(false);
    expect(mp4.indexOf("moov")).toBeLessThan(mp4.indexOf("mdat"));
  });
});
