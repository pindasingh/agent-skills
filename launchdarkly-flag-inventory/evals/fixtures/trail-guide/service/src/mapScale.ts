import type { LDClient, LDContext } from "@launchdarkly/node-server-sdk";

export async function renderMapScale(client: LDClient, context: LDContext) {
  const showHint = await client.variation("map-scale-hints", context, false);
  return showHint ? "Zoom in for a finer scale" : "";
}
