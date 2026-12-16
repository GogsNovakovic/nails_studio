"use client";

// Fixture: a dynamic import of the registry still puts it in a client chunk.
export async function countIcons(): Promise<number> {
  const registry = await import("../components/icons/registry");
  return registry.ICONS.length;
}
