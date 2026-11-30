import { readMapDetail } from "./flags";

// The old proposal mentioned trail-snapshot-export, but this worker doesn't read it.
export async function createTileJob(client, context, account, region, queue) {
  const detail = await readMapDetail(client, context, account);
  const resolution = detail === "terrain" && region.hasTerrainTiles ? "high" : "standard";
  await queue.enqueue({ regionId: region.id, resolution });
}
