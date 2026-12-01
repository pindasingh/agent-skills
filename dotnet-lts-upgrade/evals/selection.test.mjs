import assert from "node:assert/strict";
import { test } from "node:test";
import { selectLatestLts } from "../scripts/select-lts.mjs";

function entry(major, type, phase, release, sdk, released, eol) {
  return {
    "channel-version": `${major}.0`,
    "release-type": type,
    "support-phase": phase,
    "latest-release": release,
    "latest-sdk": sdk,
    "latest-release-date": released,
    "eol-date": eol,
  };
}

const channels = [
  entry(8, "lts", "eol", "8.0.34", "8.0.428", "2026-11-10", "2026-11-10"),
  entry(11, "sts", "active", "11.0.0", "11.0.100", "2026-11-10", "2028-11-14"),
  entry(10, "lts", "active", "10.0.15", "10.0.404", "2026-11-10", "2028-11-14"),
];
const nextLts = entry(12, "lts", "active", "12.0.0", "12.0.100", "2027-11-09", "2030-11-12");

test("selects .NET 10 instead of STS .NET 11 or a future release", () => {
  const selection = selectLatestLts({ "releases-index": [nextLts, ...channels] }, "2026-11-30");
  assert.equal(selection.framework, "net10.0");
  assert.equal(selection.sdk, "10.0.404");
});

test("selects .NET 12 after stable release without special-casing .NET 10", () => {
  const preview = entry(14, "lts", "active", "14.0.0-preview.1", "14.0.100-preview.1",
    "2028-01-01", "2032-11-12");
  const selection = selectLatestLts({ "releases-index": [...channels, preview, nextLts] }, "2028-01-10");
  assert.equal(selection.framework, "net12.0");
});

test("rejects EOL-only results and accepts a supported maintenance LTS", () => {
  const maintenance = { ...channels[2], "support-phase": "maintenance" };
  assert.equal(selectLatestLts({ "releases-index": [maintenance] }, "2027-11-30").framework, "net10.0");
  assert.throws(() => selectLatestLts({ "releases-index": [maintenance] }, "2028-11-14"), /no supported/);
});
