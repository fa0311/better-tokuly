import { Code, ConnectError } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import type { OwnPosition } from "../map";
import { nearbySpot, searchNearby } from "./nearby";

const HERE: OwnPosition = {
  lat: 35.66,
  lng: 139.7,
  accuracyMeters: 10,
  speedMps: null,
  headingDegrees: null,
  recordedAt: 0,
};
const refusing = (reason: string) => ({
  // biome-ignore lint/correctness/useYield: it refuses before the first answer
  async *discoverNearby() {
    throw new ConnectError("no", Code.PermissionDenied, { "x-tokuly-error": reason });
  },
});
const search = (client: Parameters<typeof searchNearby>[0]) =>
  searchNearby(client, HERE, new AbortController().signal, () => {});

describe("people nearby", () => {
  it("says why a search ended", async () => {
    expect(await search(refusing("NEARBY_DISCOVERY_DISABLED"))).toEqual({ kind: "turnedOff" });
    expect(await search(refusing("LOCATION_MOCKED"))).toEqual({
      kind: "unverified",
      problem: "LOCATION_MOCKED",
    });
    expect((await search(refusing("RATE_LIMITED")))?.kind).toBe("failed");
    expect(await search({ async *discoverNearby() {} })).toEqual({ kind: "over" });
  });

  it("does not start again for the jitter of a phone lying still", () => {
    const spot = nearbySpot(HERE);
    expect(nearbySpot({ ...HERE, lat: 35.66005, accuracyMeters: 12 })).toBe(spot);
    expect(nearbySpot({ ...HERE, lat: 35.661 })).not.toBe(spot);
    expect(nearbySpot(null)).toBeNull();
  });
});
