// Fixture: a server page that renders the client files. Relative imports, because
// tsc resolves "@/" against the real repo root.
import { ClientClean } from "../components/ClientClean";
import { ClientDirectAfterComment } from "../components/ClientDirectAfterComment";
import { ClientIndirect } from "../components/ClientIndirect";
import { ServerUsesRegistry } from "../components/ServerUsesRegistry";

export default function Page() {
  return (
    <main>
      <ClientClean />
      <ClientDirectAfterComment />
      <ClientIndirect />
      <ServerUsesRegistry />
    </main>
  );
}
