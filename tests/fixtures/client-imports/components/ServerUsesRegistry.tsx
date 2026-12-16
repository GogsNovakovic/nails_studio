// Fixture: a Server Component (no directive) may import the registry, as /styleguide will.
import { ICONS } from "./icons/registry";

export function ServerUsesRegistry() {
  return <p>{ICONS.join(", ")}</p>;
}
