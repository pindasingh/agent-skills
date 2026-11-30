import { useBoolVariation } from "@launchdarkly/react-sdk";

export function StationStatusCard() {
  const enabled = useBoolVariation("station-status-card", false);
  if (!enabled) return null;

  return (
    <section aria-label="Station status">
      <StationStatusCaption />
      <StationStatusHistory />
    </section>
  );
}

function StationStatusCaption() {
  const enabled = useBoolVariation("station-status-caption", false);
  return enabled ? <p>Current station conditions</p> : null;
}

function StationStatusHistory() {
  const enabled = useBoolVariation("station-status-history", false);
  return enabled ? <a href="/status/history">Status history</a> : null;
}
