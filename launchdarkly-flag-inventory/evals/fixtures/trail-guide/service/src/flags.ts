import type { LDClient, LDContext } from "@launchdarkly/node-server-sdk";

const MAP_DETAIL_KEY = "trail-map-detail";

export function readMapDetail(client: LDClient, context: LDContext, account: { paid: boolean }) {
  return client.variation(MAP_DETAIL_KEY, context, "basic");
}
