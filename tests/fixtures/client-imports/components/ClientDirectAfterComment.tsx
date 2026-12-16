// Fixture: a comment may come before the directive; this is still a client file.
"use client";

import { ICONS } from "./icons/registry";

export function ClientDirectAfterComment() {
  return <p>{ICONS.length}</p>;
}
