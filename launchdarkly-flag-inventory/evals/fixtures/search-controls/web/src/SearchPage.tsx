import { createLDReactProvider, useBoolVariation } from "@launchdarkly/react-sdk";
import { useState } from "react";

const DEFAULT_RADIUS = 10;

export function createSearchPage(clientSideId: string, userKey: string) {
  const FlagProvider = createLDReactProvider(clientSideId, { kind: "user", key: userKey });

  return function SearchPage() {
    return (
      <FlagProvider>
        <SearchControls />
      </FlagProvider>
    );
  };
}

function SearchControls() {
  const enabled = useBoolVariation("search-controls", false);
  const [radius, setRadius] = useState(DEFAULT_RADIUS);

  function saveCurrentSearch() {
    window.sessionStorage.setItem("saved-search", JSON.stringify({ radius }));
  }

  if (!enabled) return null;
  return (
    <section aria-label="Search controls">
      <SearchFilterControls radius={radius} onRadiusChange={setRadius} />
      <SearchSaveControls onSave={saveCurrentSearch} />
    </section>
  );
}

type RadiusProps = { radius: number; onRadiusChange: (radius: number) => void };

function SearchFilterControls(props: RadiusProps) {
  const enabled = useBoolVariation("search-filter-controls", false);
  return enabled ? <SearchRadiusPicker {...props} /> : null;
}

function SearchRadiusPicker({ radius, onRadiusChange }: RadiusProps) {
  const enabled = useBoolVariation("search-radius-picker", false);
  return enabled ? (
    <label>
      Radius (km)
      <input
        type="number"
        min={1}
        value={radius}
        onChange={(event) => onRadiusChange(event.currentTarget.valueAsNumber)}
      />
    </label>
  ) : null;
}

function SearchSaveControls({ onSave }: { onSave: () => void }) {
  const enabled = useBoolVariation("search-save-controls", false);
  return enabled ? <SaveSearchButton onSave={onSave} /> : null;
}

function SaveSearchButton({ onSave }: { onSave: () => void }) {
  const enabled = useBoolVariation("save-search-button", false);
  return enabled ? <button type="button" onClick={onSave}>Save search</button> : null;
}
