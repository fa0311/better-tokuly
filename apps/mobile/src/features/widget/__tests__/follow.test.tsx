import { timestampFromMs } from "@bufbuild/protobuf/wkt";
import { QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook } from "@testing-library/react-native";
import { create, geo, social } from "@tokuly/api";
import { mapKeys } from "@tokuly/core/map";
import type { ReactNode } from "react";
import { AppState } from "react-native";
import { useLocations } from "#/features/map/locations-store";
import { useSharing } from "#/features/map/sharing";
import { useSessionStore } from "#/features/session/store";
import { files } from "#/testing/files";
import { testQueryClient } from "#/testing/query";
import { useWidgetFollowsMap } from "../follow";
import { notSharing } from "../snapshot";
import { readSnapshot, show, usePlaced } from "../widget";

jest.mock("expo-file-system", () => require("#/testing/files").fileSystem);
jest.mock("#/lib/api", () => ({
  api: () => ({ session: { state: { status: "signedIn" } }, service: () => ({}) }),
}));
let mockPlaced = true;
jest.mock("#/platform/home-widget", () => ({
  homeWidgets: {
    getWidgetInfo: async () => (mockPlaced ? [{ widgetId: 1 }] : []),
    requestWidgetUpdate: async () => {},
  },
}));

const me = (sessionId: string) =>
  useSessionStore.setState({
    state: { status: "signedIn", sessionId, me: { user: { id: "me" } } } as never,
  });
const shares = (choice: "on" | "off") =>
  useSharing.setState({
    userId: "me",
    loaded: true,
    choice,
    leaving: false,
    access: {
      servicesEnabled: true,
      foreground: "granted",
      background: false,
      approximate: false,
    },
  });
const pin = (userId: string, lat = 35.66) =>
  create(geo.FriendLocationSchema, {
    userId,
    position: { lat, lng: 139.7 },
    precision: geo.GhostMode.PRECISE,
    recordedAt: timestampFromMs(Date.now()),
    locality: { ja: `${lat}`, en: `${lat}` },
  });
const heard = (...pins: geo.FriendLocation[]) => {
  const { askSnapshot, setSnapshot } = useLocations.getState();
  const locations = create(geo.ListFriendLocationsResponseSchema, { locations: pins });
  setSnapshot(locations, askSnapshot());
};
const shown = () => readSnapshot()?.friends.map(({ id }) => id);

let leaveScreen: () => void;
async function follow() {
  jest.spyOn(AppState, "addEventListener").mockImplementation((_, listener) => {
    leaveScreen = () => listener("background");
    return { remove: () => {} } as never;
  });
  const client = testQueryClient();
  client.setQueryData(
    mapKeys.friends,
    ["aoi", "ren"].map((id) => create(social.FriendSchema, { user: { id, displayName: id } })),
  );
  client.setQueryData(mapKeys.ghost, create(geo.GetGhostSettingsResponseSchema));
  const hook = await renderHook(() => useWidgetFollowsMap(), {
    wrapper: ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    ),
  });
  await act(async () => {});
  return hook;
}

beforeEach(() => {
  files.clear();
  mockPlaced = true;
  usePlaced.setState({ placed: false });
  useLocations.getState().clear();
  me("s-me");
  shares("on");
});

it("takes a friend who leaves the map off the widget at once", async () => {
  await follow();
  await act(async () => heard(pin("aoi"), pin("ren")));
  expect(shown()?.sort()).toEqual(["aoi", "ren"]);
  await act(async () => useLocations.getState().remove("aoi"));
  expect(shown()).toEqual(["ren"]);
});

it("shows nobody from the moment sharing stops, and everybody again when it is back", async () => {
  await follow();
  await act(async () => heard(pin("aoi")));
  await act(async () => shares("off"));
  expect(readSnapshot()).toEqual(notSharing("s-me"));
  await act(async () => shares("on"));
  expect(shown()).toEqual(["aoi"]);
});

it("draws who moves now and then, and as the app leaves the screen", async () => {
  await follow();
  await act(async () => heard(pin("aoi")));
  const place = () => readSnapshot()?.friends[0]?.place;
  await act(async () => {
    useLocations.getState().upsert(pin("aoi", 35.7));
    await new Promise((resolve) => setTimeout(resolve, 40));
  });
  expect(place()).toEqual({ area: { ja: "35.66", en: "35.66" } });
  await act(async () => leaveScreen());
  expect(place()).toEqual({ area: { ja: "35.7", en: "35.7" } });
});

it("waits for the server's word: the pins of the last run may be older than the widget", async () => {
  await show({ ...notSharing("s-me"), sharing: true });
  await follow();
  await act(async () => useLocations.getState().showKept([pin("aoi")]));
  expect(shown()).toEqual([]);
  await act(async () => heard(pin("aoi")));
  expect(shown()).toEqual(["aoi"]);
});

it("removes what an account that left while the app was stopped had there", async () => {
  await show({ ...notSharing("s-other"), sharing: true });
  await follow();
  expect(readSnapshot()).toBeNull();
});

it("keeps nothing while there is no widget", async () => {
  mockPlaced = false;
  await follow();
  await act(async () => heard(pin("aoi")));
  expect(readSnapshot()).toBeNull();
});
