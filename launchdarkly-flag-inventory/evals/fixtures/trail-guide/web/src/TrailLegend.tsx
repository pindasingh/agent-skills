import { useFlags } from "launchdarkly-react-client-sdk";

function useTrailMapDetail() {
  const { trailMapDetail } = useFlags();
  return trailMapDetail;
}

export function TrailLegend() {
  const detail = useTrailMapDetail();
  return detail === "terrain" ? "Elevation and grade" : "Trail distance";
}
