"use client";

// Fixture: reaches the registry transitively (ClientIndirect -> helper -> registry).
import { iconCount } from "./helper";

export function ClientIndirect() {
  return <p>{iconCount}</p>;
}
