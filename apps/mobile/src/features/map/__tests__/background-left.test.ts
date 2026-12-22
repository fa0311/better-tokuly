import { timestampFromMs } from "@bufbuild/protobuf/wkt";
import { create, identity } from "@tokuly/api";
import type { OwnPosition } from "@tokuly/core/map";
import { AppState } from "react-native";
import { api, resetApi } from "#/lib/api";
import { writeSecure } from "#/platform/secure-storage";
import { BACKGROUND_OWNER_KEY, choiceKey } from "../sharing";

// The device, at the edge: the OS hands its fixes to the task the app defined.
let deliver: (positions: OwnPosition[]) => Promise<void> = async () => undefined;
const mockBattery = jest.fn(async () => ({}));
jest.mock("#/platform/location", () => ({
  defineBackgroundLocationTask: jest.fn((onFixes: typeof deliver) => {
    deliver = onFixes;
  }),
  stopBackgroundUpdates: jest.fn(async () => undefined),
  readBattery: () => mockBattery(),
}));

const calls: string[] = [];
jest.mock("expo/fetch", () => ({
  fetch: async (input: string) => {
    calls.push(new URL(input).pathname.split("/").pop() ?? "");
    return new Response(new Uint8Array(), { headers: { "content-type": "application/proto" } });
  },
}));

const fix = (recordedAt: number): OwnPosition => ({
  lat: 35.68,
  lng: 139.76,
  accuracyMeters: 10,
  speedMps: 0,
  headingDegrees: 0,
  recordedAt,
});

it("is not sent once its account left while the battery was read", async () => {
  await api().session.adopt(
    create(identity.AuthResponseSchema, {
      accessToken: "access-alice",
      refreshToken: "rt-alice",
      accessTokenExpiresAt: timestampFromMs(Date.now() + 15 * 60_000),
      sessionId: "s-alice",
      me: { user: { id: "alice", handle: "alice" } },
    }),
  );
  await writeSecure(BACKGROUND_OWNER_KEY, "alice");
  await writeSecure(choiceKey("alice"), "on");
  AppState.currentState = "background";
  require("../background-report");

  await deliver([fix(Date.now())]);
  expect(calls).toEqual(["ReportLocations"]);

  mockBattery.mockImplementationOnce(async () => {
    resetApi();
    return {};
  });
  await deliver([fix(Date.now() + 1000)]);
  expect(calls).toEqual(["ReportLocations"]);
});
