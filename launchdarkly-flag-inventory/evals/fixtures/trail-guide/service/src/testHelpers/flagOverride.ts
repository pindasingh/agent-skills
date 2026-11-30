import { TestData } from "@launchdarkly/node-server-sdk/integrations";

export function terrainForFixture() {
  const data = new TestData();
  return data.update(data.flag("trail-map-detail").valueForAll("terrain"));
}
