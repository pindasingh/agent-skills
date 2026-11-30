import { render, screen } from "@testing-library/react";
import { mockFlags } from "jest-launchdarkly-mock";
import { TrailLegend } from "./TrailLegend";

it("adds elevation and grade in the terrain variation", () => {
  mockFlags({ "trail-map-detail": "terrain" });
  render(<TrailLegend />);
  expect(screen.getByText("Elevation and grade")).toBeVisible();
});
