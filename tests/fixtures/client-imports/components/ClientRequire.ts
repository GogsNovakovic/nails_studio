"use client";

// Fixture: a CommonJS require() of the registry is still a client import.
// No import type here, so require() is the only edge to the registry.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const registry: { ICONS: readonly string[] } = require("./icons/registry");

export const requiredCount = registry.ICONS.length;
