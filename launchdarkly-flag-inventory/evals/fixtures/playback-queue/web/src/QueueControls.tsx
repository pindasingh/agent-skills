import { useBoolVariation } from "@launchdarkly/react-sdk";

export function QueueControls() {
  return (
    <section aria-label="Playback queue">
      <AutoplayBadge />
      <AutoplayTip />
      <LoopBadge />
    </section>
  );
}

function AutoplayBadge() {
  const enabled = useBoolVariation("queue-autoplay", false);
  return enabled ? <span>Autoplay ready</span> : null;
}

function AutoplayTip() {
  const enabled = useBoolVariation("queue-autoplay", false);
  return enabled ? <p>Tracks start automatically.</p> : null;
}

function LoopBadge() {
  const enabled = useBoolVariation("queue-loop", false);
  return enabled ? <span>Queue loop</span> : null;
}
