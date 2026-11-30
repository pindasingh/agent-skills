import { createLDReactProvider, useBoolVariation } from "@launchdarkly/react-sdk";

type Visitor = {
  key: string;
  community: string;
  role: string;
  group: string;
};

export function createStationPortal(clientSideId: string, visitor: Visitor) {
  const FlagProvider = createLDReactProvider(clientSideId, {
    kind: "user",
    ...visitor,
  });

  return function StationPortal({ route }: { route: "workspace" | "export" }) {
    return (
      <FlagProvider>
        {route === "workspace" ? <Workspace /> : <NotesExport />}
      </FlagProvider>
    );
  };
}

function Workspace() {
  const enabled = useBoolVariation("station-workspace", false);
  if (!enabled) return null;

  return (
    <main aria-label="Station workspace">
      <StationNotes />
    </main>
  );
}

function StationNotes() {
  const enabled = useBoolVariation("station-notes", false);
  if (!enabled) return null;

  return (
    <section aria-label="Station notes">
      <NotesExport />
    </section>
  );
}

function NotesExport() {
  const enabled = useBoolVariation("station-notes-export", false);
  return enabled ? <button>Export field notes</button> : null;
}
