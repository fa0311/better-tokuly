import { timestampFromMs } from "@bufbuild/protobuf/wkt";
import { act, renderHook } from "@testing-library/react-native";
import { create, type geo, identity } from "@tokuly/api";
import type { OwnPosition } from "@tokuly/core/map";
import { AppState } from "react-native";
import { useSessionStore } from "#/features/session/store";
import { api, resetApi } from "#/lib/api";
import { writeSecure } from "#/platform/secure-storage";
import { choiceKey, useOwnLocationSharing, useSharing } from "../sharing";

// The device, at the edge: it hands its fixes to the watcher.
let deliver: (position: OwnPosition) => void = () => undefined;
jest.mock("#/platform/location", () => ({
  readLocationAccess: async () => ({
    servicesEnabled: true,
    foreground: "granted",
    background: false,
    approximate: false,
  }),
  startBackgroundUpdates: async () => undefined,
  stopBackgroundUpdates: async () => undefined,
  watchForeground: async (_precise: boolean, onFix: typeof deliver) => {
    deliver = onFix;
    return () => undefined;
  },
  currentPosition: async () => null,
  readBattery: async () => ({}),
}));

/** The realtime connection: what it was given, and the answer to the last of it. */
const sent: number[] = [];
let answer: (outcome: string) => void = () => undefined;
jest.mock("#/lib/realtime", () => ({
  realtime: () => ({
    // Every fix is due at once: only the unanswered one holds the next back.
    cadence: { movingSeconds: 0, stationarySeconds: 0 },
    onStatus: () => () => {},
    sendLocation: (sample: geo.LocationSample) => {
      sent.push(sample.position?.lat ?? 0);
      return new Promise((resolve) => {
        answer = resolve;
      });
    },
  }),
}));

const settle = () => act(() => new Promise<void>((resolve) => setTimeout(resolve, 20)));
// A second apart: the server takes no two of one second.
const startedAt = Date.now();
let taken = 0;
const fixAt = (lat: number): OwnPosition => ({
  lat,
  lng: 139.7,
  accuracyMeters: 8,
  speedMps: 2,
  headingDegrees: null,
  recordedAt: startedAt + 1000 * taken++,
});

it("has one fix on its way and sends the newest after it, never those between", async () => {
  AppState.currentState = "active";
  resetApi();
  await api().session.adopt(
    create(identity.AuthResponseSchema, {
      accessToken: "access-alice",
      refreshToken: "rt-alice",
      accessTokenExpiresAt: timestampFromMs(Date.now() + 15 * 60_000),
      sessionId: "s-alice",
      me: { user: { id: "alice", handle: "alice" } },
    }),
  );
  await writeSecure(choiceKey("alice"), "on");
  useSessionStore.setState({ state: api().session.state });
  const { unmount } = await renderHook(() => useOwnLocationSharing());
  await settle();

  deliver(fixAt(35.1));
  await settle();
  deliver(fixAt(35.2));
  deliver(fixAt(35.3));
  await settle();
  expect(sent).toEqual([35.1]);

  answer("accepted");
  await settle();
  deliver(fixAt(35.4));
  await settle();
  expect(sent).toEqual([35.1, 35.4]);

  // Stopped with a newer fix kept: it goes nowhere.
  deliver(fixAt(35.5));
  await act(async () => useSharing.setState({ choice: "off" }));
  answer("failed");
  await settle();
  expect(sent).toEqual([35.1, 35.4]);
  await unmount();
});
