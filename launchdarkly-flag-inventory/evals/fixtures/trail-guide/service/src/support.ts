import { TestData } from "@launchdarkly/node-server-sdk/integrations";

export namespace TrailTestSupport {
  export function basicForFixture() {
    const data = new TestData();
    return data.update(data.flag("trail-map-detail").valueForAll("basic"));
  }
}
