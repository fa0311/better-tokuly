import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { common, create, engagement, feed } from "@tokuly/api";
import { mapSubject } from "@tokuly/core/map";
import { router, useLocalSearchParams } from "expo-router";
import type { ReactNode } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useSessionStore } from "#/features/session/store";
import { said } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import { MapScreen } from "../map-screen";

const mockMove = jest.fn();
jest.mock("@maplibre/maplibre-react-native", () => {
  const { forwardRef, useImperativeHandle } = require("react");
  const { View } = require("react-native");
  const Stub = ({ children }: { children?: ReactNode }) =>
    require("react").createElement(View, null, children);
  return {
    Map: Stub,
    Camera: forwardRef((_props: unknown, ref: unknown) => {
      useImperativeHandle(ref, () => ({ fitBounds: jest.fn(), easeTo: mockMove, flyTo: mockMove }));
      return null;
    }),
    GeoJSONSource: () => null,
    Images: () => null,
    Layer: () => null,
    Marker: Stub,
  };
});
jest.mock("expo-router", () => ({
  router: { push: jest.fn() },
  useFocusEffect: () => undefined,
  useIsFocused: () => true,
  useLocalSearchParams: jest.fn(() => ({})),
  useNavigation: () => ({ setParams: jest.fn() }),
}));
// Nobody posted today: the stub below answers `{}` for every list.
jest.mock("#/features/stories/day", () => ({
  useDayRow: () => ({ reels: [], isPending: false, unread: [] }),
}));
jest.mock("../marks", () => ({ useFriendMarks: () => ({}) }));
jest.mock("#/lib/map-style", () => ({ useMapStyle: () => ({}) }));
jest.mock("../happenings/sources", () => ({
  useHappeningSources: () => ({ happenings: [], withdrawn: new Set(), rooms: new Set() }),
}));
jest.mock("#/features/session/as-account", () => ({
  asAccount: (run: (account: unknown) => unknown) =>
    run({ api: jest.requireMock<typeof import("#/lib/api")>("#/lib/api").api() }),
}));

const mockAnswers: Record<string, jest.Mock> = {
  getGhostSettings: jest.fn(async () => ({ overrides: {} })),
};
jest.mock("#/lib/api", () => ({
  api: () => ({
    service: () =>
      new Proxy({}, { get: (_, name: string) => mockAnswers[name] ?? (async () => ({})) }),
  }),
}));

const HERE = { lat: 35.1, lng: 139.2 };
const NOTE = { type: common.SubjectType.NOTE, id: "n1" };
const occurredAt = { seconds: BigInt(Math.floor(Date.now() / 1000) - 600), nanos: 0 };
const where = { id: "w1", point: HERE, at: occurredAt };

/** The server's answers about a note of `author`; without `onMap` the viewer's map does not have it. */
function noteOf(author: string, onMap = true) {
  mockAnswers.batchGetEngagement = jest.fn(async () => ({
    engagements: [
      create(engagement.SubjectEngagementSchema, {
        subject: NOTE,
        interactionsEnabled: true,
        whereId: onMap ? where.id : "",
      }),
    ],
  }));
  mockAnswers.listHappenings = jest.fn(async () => ({
    happenings: [
      create(feed.HappeningSchema, {
        activity: {
          id: "a1",
          kind: "note.posted",
          actor: { id: author, handle: author, displayName: author },
          subject: NOTE,
          summary: "ラーメン",
          path: "/notes/n1",
          occurredAt,
          where,
        },
      }),
    ],
  }));
  mockAnswers.removeWhere = jest.fn(async () => ({}));
}

beforeEach(() => {
  jest.clearAllMocks();
  jest.mocked(useLocalSearchParams).mockReturnValue({ post: "note:n1" });
  useSessionStore.setState({
    state: { status: "signedIn", sessionId: "s", me: { user: { id: "me" } } } as never,
  });
});

const show = () =>
  render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 390, height: 844 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={testQueryClient()}>
        <MapScreen />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
const actions = () =>
  screen.getAllByTestId(/^(action|sheet)-(?!tiles|sheet)/).map((one) => one.props.testID);

describe("a post on the map", () => {
  it("opens from a link where it happened, with what can be done with it", async () => {
    expect(mapSubject({ post: "note:n1" })).not.toBeNull();
    noteOf("aoi");
    await show();
    expect(await screen.findByTestId("post-card")).toHaveTextContent(/ラーメン.*aoi/);
    expect(mockMove).toHaveBeenCalledWith(
      expect.objectContaining({ center: [HERE.lng, HERE.lat] }),
    );
    expect(screen.getByTestId("post-reactions")).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId("action-answer"));
    expect(router.push).toHaveBeenLastCalledWith("/notes/compose?replyTo=n1");
    expect(actions()).toContain("action-open");
    // Of somebody else, and on the map already.
    for (const id of ["takeOff", "delete", "showOnMap"])
      expect(actions().filter((one) => one.endsWith(`-${id}`))).toEqual([]);
  });

  it("is taken off by its author, and its card goes with it", async () => {
    noteOf("me");
    await show();
    await screen.findByTestId("post-card");
    expect(actions()).toContain("action-delete");
    await fireEvent.press(screen.getByTestId("action-takeOff"));
    await waitFor(() => expect(mockAnswers.removeWhere).toHaveBeenCalled());
    await waitFor(() => expect(screen.queryByTestId("post-card")).toBeNull());
  });

  it("that this map does not have is one line", async () => {
    noteOf("aoi", false);
    await show();
    await waitFor(() => expect(said).toHaveBeenCalled());
    expect(screen.queryByTestId("post-card")).toBeNull();
  });
});
