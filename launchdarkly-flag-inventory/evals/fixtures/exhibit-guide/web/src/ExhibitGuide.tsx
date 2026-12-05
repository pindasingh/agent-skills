import { createLDReactProvider, useBoolVariation } from "@launchdarkly/react-sdk";

export function createExhibitGuide(
  clientSideId: string,
  visitor: { key: string; country: string; role?: string; group?: string },
) {
  const FlagProvider = createLDReactProvider(clientSideId, {
    kind: "user",
    key: visitor.key,
    country: visitor.country,
    role: visitor.role,
    group: visitor.group,
  });

  return function ExhibitGuide() {
    return (
      <FlagProvider>
        <GuidePanel />
      </FlagProvider>
    );
  };
}

function GuidePanel() {
  const enabled = useBoolVariation("exhibit-guide-panel", false);
  if (!enabled) return null;

  return (
    <section aria-label="Exhibit guide">
      <GuideCaptions />
    </section>
  );
}

function GuideCaptions() {
  const enabled = useBoolVariation("exhibit-guide-captions", false);
  return enabled ? <p>Read captions for this exhibit.</p> : null;
}
