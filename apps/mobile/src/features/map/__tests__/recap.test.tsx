import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { common, create, feed } from "@tokuly/api";
import { applyFeedEvent, listedHappenings } from "@tokuly/core/happenings";
import type { ReactNode } from "react";
import { Text } from "react-native";
import { useSessionStore } from "#/features/session/store";
import { testQueryClient } from "#/testing/query";
import { RecapFigures, RecapLayer, RecapPanel } from "../happenings";

jest.mock("@maplibre/maplibre-react-native", () => {
  const { View } = require("react-native");
  const Stub = ({ id, children }: { id?: string; children?: ReactNode }) =>
    require("react").createElement(View, { testID: id }, children);
  return { GeoJSONSource: Stub, Layer: Stub, Marker: Stub };
});
jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));
const mockList = jest.fn();
jest.mock("#/lib/api", () => ({
  api: () => ({
    service: () =>
      new Proxy(
        {},
        { get: (_, name) => (name === "listHappenings" ? mockList : async () => ({})) },
      ),
  }),
}));

const now = Math.floor(Date.now() / 1000);
const at = (seconds: number) => ({ seconds: BigInt(seconds), nanos: 0 });
const actor = { id: "aoi", displayName: "あおい", handle: "aoi" };
const points = [
  { lat: 35.66, lng: 139.7 },
  { lat: 35.69, lng: 139.7 },
];
const recap = create(feed.HappeningSchema, {
  activity: {
    id: "trip",
    kind: "geo.trip",
    actor,
    occurredAt: at(now - 600),
    where: {
      id: "way",
      point: points[0],
      route: { points, startedAt: at(now - 3_300), endedAt: at(now - 600) },
    },
  },
  along: [
    {
      id: "n",
      kind: "note.posted",
      actor,
      summary: "橋をわたった",
      subject: { type: common.SubjectType.NOTE, id: "n" },
      occurredAt: at(now - 1_200),
      where: { id: "w1", point: points[1] },
    },
  ],
} as object);

test("a trip's recap says how far it was, lists what was posted, and goes when it is taken back", async () => {
  mockList.mockResolvedValue({ happenings: [recap] });
  useSessionStore.setState({
    state: {
      status: "signedIn",
      me: { user: { id: "me", handle: "me", displayName: "Me" } } as never,
      sessionId: "s",
    },
  });
  const [thing] = listedHappenings([recap], { viewerId: "me", streams: [], reels: [] });
  if (!thing) throw new Error("no recap");
  const queryClient = testQueryClient();
  const onGone = jest.fn();
  const none = jest.fn();
  const onPost = jest.fn();
  await render(
    <QueryClientProvider client={queryClient}>
      <RecapLayer thing={thing} />
      <Text>
        <RecapFigures thing={thing} />
      </Text>
      <RecapPanel
        thing={thing}
        onGone={onGone}
        onPost={onPost}
        onFlag={none}
        onDrop={none}
        onRecap={none}
        onReel={none}
      />
    </QueryClientProvider>,
  );
  expect(await screen.findByText(/3\.3\s?km · 45分 · 10分前/)).toBeTruthy();
  expect(screen.getByText("橋をわたった")).toBeTruthy();
  // Its way, both ends, and where the note was posted.
  expect(screen.getByTestId("recap")).toBeTruthy();
  expect(screen.getAllByTestId("recap-stop")).toHaveLength(3);
  await fireEvent.press(screen.getByTestId("happening-post"));
  expect(onPost).toHaveBeenCalled();

  await act(async () =>
    applyFeedEvent(queryClient, "ja", {
      event: { case: "goneWhereId", value: "w1" },
      goneReadNumber: 0n,
    }),
  );
  await waitFor(() => expect(screen.queryByText("橋をわたった")).toBeNull());
  expect(onGone).not.toHaveBeenCalled();
  await act(async () =>
    applyFeedEvent(queryClient, "ja", {
      event: { case: "goneWhereId", value: "way" },
      goneReadNumber: 0n,
    }),
  );
  await waitFor(() => expect(onGone).toHaveBeenCalled());
});
