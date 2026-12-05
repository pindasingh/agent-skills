import { readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";

const releaseIndexUrl = "https://builds.dotnet.microsoft.com/dotnet/release-metadata/releases-index.json";
const datePattern = /^\d{4}-\d{2}-\d{2}$/;
const channelPattern = /^\d+\.\d+$/;
const versionPattern = /^\d+\.\d+\.\d+$/;

export function selectLatestLts(index, asOf = new Date().toISOString().slice(0, 10)) {
  if (!datePattern.test(asOf) || !Array.isArray(index?.["releases-index"])) {
    throw new Error("Expected a Microsoft release index and an ISO date (YYYY-MM-DD).");
  }

  const supported = index["releases-index"].filter((entry) => {
    const channel = entry?.["channel-version"];
    const release = entry?.["latest-release"];
    const sdk = entry?.["latest-sdk"];
    const released = entry?.["latest-release-date"];
    const eol = entry?.["eol-date"];
    return entry?.["release-type"] === "lts"
      && ["active", "maintenance"].includes(entry["support-phase"])
      && channelPattern.test(channel)
      && versionPattern.test(release) && release.startsWith(`${channel}.`)
      && versionPattern.test(sdk) && sdk.startsWith(`${channel}.`)
      && datePattern.test(released) && released <= asOf
      && datePattern.test(eol) && asOf < eol;
  });

  supported.sort((left, right) => {
    const [leftMajor, leftMinor] = left["channel-version"].split(".").map(Number);
    const [rightMajor, rightMinor] = right["channel-version"].split(".").map(Number);
    return rightMajor - leftMajor || rightMinor - leftMinor;
  });
  const latest = supported[0];
  if (!latest) {
    throw new Error("The release index contains no supported stable LTS.");
  }
  return {
    channel: latest["channel-version"],
    framework: `net${latest["channel-version"]}`,
    sdk: latest["latest-sdk"],
    runtime: latest["latest-release"],
    endOfSupport: latest["eol-date"],
  };
}

async function main([file, date]) {
  if (file) {
    return selectLatestLts(JSON.parse(await readFile(file, "utf8")), date);
  }
  const response = await fetch(releaseIndexUrl, { signal: AbortSignal.timeout(15000) });
  if (!response.ok) {
    throw new Error(`Microsoft release index returned HTTP ${response.status}.`);
  }
  return selectLatestLts(await response.json());
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    console.log(JSON.stringify(await main(process.argv.slice(2)), null, 2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
