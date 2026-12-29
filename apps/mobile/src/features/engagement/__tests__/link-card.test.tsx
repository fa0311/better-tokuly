import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { common, create, engagement, media } from "@tokuly/api";
import { addressPreview } from "@tokuly/core/link-cards";
import { router } from "expo-router";
import type { ReactNode } from "react";
import { StyleSheet, Text } from "react-native";
import { api } from "#/lib/api";
import { LINK_ACTIONS } from "#/seams/link-actions";
import { testQueryClient } from "#/testing/query";
import { LinkCard, TextLinkCard } from "../link-card";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("#/features/session/store", () => ({
  ...jest.requireActual("#/features/session/store"),
  useMe: () => ({ user: { id: "me" } }),
}));
jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));
jest.mock("#/lib/config", () => ({
  ...jest.requireActual("#/lib/config"),
  SERVER_URL: "https://tokuly.test",
}));

const mockFrames = new Set<(frame: { body: object }) => void>();
const mockSubscribe = jest.fn((_topic: string, _callbacks: object) => ({ release: jest.fn() }));
jest.mock("#/lib/realtime", () => ({
  realtime: () => ({
    onFrame: (listener: (frame: { body: object }) => void) => {
      mockFrames.add(listener);
      return () => mockFrames.delete(listener);
    },
    subscribe: mockSubscribe,
    start: jest.fn(),
  }),
}));

const NOTE = "https://tokuly.test/notes/n1";
const PLAN = "https://tokuly.test/plans/0198a1b2-c3d4-7e5f-8a9b-0c1d2e3f4a5b";
const POLL = "https://tokuly.test/plans/polls/abc123DEF45";
const HIDDEN = "https://tokuly.test/places/p1";
const PAGE = "https://tokuly.test/settings";

const TARGETS: Record<string, object> = {
  [NOTE]: {
    url: NOTE,
    subject: {
      subject: { type: common.SubjectType.NOTE, id: "n1" },
      available: true,
      title: "あしたの遠足",
      imageUrl: "",
      path: "/notes/n1",
    },
    owner: { id: "u1", handle: "mio", displayName: "みお" },
    state: engagement.SubjectState.UNSPECIFIED,
  },
  [HIDDEN]: {
    url: HIDDEN,
    subject: {
      subject: { type: common.SubjectType.PLACE, id: "" },
      available: false,
      title: "",
      imageUrl: "",
      path: "",
    },
    state: engagement.SubjectState.UNSPECIFIED,
  },
  [POLL]: {
    url: POLL,
    subject: {
      subject: { type: common.SubjectType.DATE_POLL, id: "p1" },
      available: true,
      title: "打ち上げいつにする？",
      imageUrl: "",
      path: "/plans/polls/abc123DEF45",
    },
    askedDates: {
      dates: ["2030-03-04", "2030-03-09"].map((value) => ({ start: { case: "date", value } })),
      participantCount: 5,
      answeredCount: 2,
    },
    state: engagement.SubjectState.UNSPECIFIED,
  },
  [PAGE]: { url: PAGE, state: engagement.SubjectState.UNSPECIFIED },
};

function server() {
  const asked: string[][] = [];
  jest.mocked(api).mockReturnValue({
    service: () => ({
      resolveLinks: async ({ urls }: { urls: string[] }) => {
        asked.push(urls);
        return { targets: urls.map((url) => TARGETS[url]) };
      },
    }),
  } as never);
  return asked;
}

function wrap(children: ReactNode) {
  return <QueryClientProvider client={testQueryClient()}>{children}</QueryClientProvider>;
}

describe("LinkCard", () => {
  beforeEach(() => jest.clearAllMocks());

  it("says what a date poll asks and how many answered", async () => {
    server();
    await render(wrap(<LinkCard url={POLL} />));
    expect(await screen.findByText("日程調整")).toBeOnTheScreen();
    expect(screen.getByText("打ち上げいつにする？").props.numberOfLines).toBe(1);
    expect(screen.getByText("2030年3月4日(月) · 3月9日(土)")).toBeOnTheScreen();
    expect(screen.getByText("2/5人が回答")).toBeOnTheScreen();
  });

  it("draws the thing a link names, with its byline, and opens it in the app", async () => {
    server();
    await render(wrap(<LinkCard url={NOTE} />));
    const card = await screen.findByTestId("link-card");
    expect(screen.getByText("あしたの遠足")).toBeTruthy();
    expect(screen.getByText("みお")).toBeTruthy();
    fireEvent.press(card);
    expect(jest.mocked(router.push).mock.calls[0]?.[0]).toContain("n1");
  });

  it("follows a stream from on air to its end, in a card of one height", async () => {
    const url = "https://tokuly.test/live/s1";
    const stream = (state: engagement.SubjectState) => ({
      url,
      subject: {
        subject: { type: common.SubjectType.LIVE_STREAM, id: "s1" },
        available: true,
        title: "よるの雑談",
        imageUrl: "",
        path: "/live/s1",
      },
      state,
    });
    const asked = server();
    TARGETS[url] = stream(engagement.SubjectState.ON_AIR);
    await render(wrap(<LinkCard url={url} />));
    expect(await screen.findByText("いま配信中")).toBeTruthy();
    const { height } = StyleSheet.flatten(screen.getByTestId("link-card").props.style);
    await waitFor(() => expect(mockSubscribe.mock.calls[0]?.[0]).toBe("live:s1"));

    TARGETS[url] = stream(engagement.SubjectState.ENDED);
    const updated = (id: string) => ({
      body: { case: "live", value: { event: { case: "streamUpdated", value: { id } } } },
    });
    await act(async () => {
      for (const listener of mockFrames) listener(updated("another"));
    });
    expect(asked).toHaveLength(1);
    await act(async () => {
      for (const listener of mockFrames) listener(updated("s1"));
    });
    expect(await screen.findByText("終了")).toBeTruthy();
    expect(asked).toHaveLength(2);
    expect(StyleSheet.flatten(screen.getByTestId("link-card").props.style).height).toBe(height);
  });

  it("says only that a thing cannot be seen from here", async () => {
    server();
    await render(wrap(<LinkCard url={HIDDEN} />));
    expect(await screen.findByTestId("link-card-unavailable")).toBeTruthy();
    expect(screen.queryByTestId("link-card")).toBeNull();
  });

  it("keeps the room of a plan's actions under its card in a conversation", async () => {
    const row = jest.fn((_props: { id: string }) => <Text testID="row" />);
    const drawn = LINK_ACTIONS.plan;
    LINK_ACTIONS.plan = row;
    server();
    const target = (available: boolean) => ({
      url: PLAN,
      subject: {
        subject: { type: common.SubjectType.PLAN, id: available ? "p1" : "" },
        available,
        title: available ? "カラオケ" : "",
        imageUrl: "",
        path: "",
      },
      state: engagement.SubjectState.UNSPECIFIED,
    });
    TARGETS[PLAN] = target(true);
    const shown = await render(wrap(<LinkCard url={PLAN} actions />));
    expect(await screen.findByTestId("row")).toBeTruthy();
    expect(row.mock.calls[0]?.[0]).toEqual({ id: "p1" });
    await shown.unmount();

    // Elsewhere the card stands alone; one who may not see the plan gets the room and no action.
    const alone = await render(wrap(<LinkCard url={PLAN} />));
    expect(await screen.findByTestId("link-card")).toBeTruthy();
    expect(screen.queryByTestId("link-card-actions")).toBeNull();
    await alone.unmount();
    TARGETS[PLAN] = target(false);
    await render(wrap(<LinkCard url={PLAN} actions />));
    expect(await screen.findByTestId("link-card-unavailable")).toBeTruthy();
    expect(screen.getByTestId("link-card-actions")).toBeTruthy();
    expect(screen.queryByTestId("row")).toBeNull();
    LINK_ACTIONS.plan = drawn;
  });

  it("shows a link that names no thing as a page of the app, in the room it was read in", async () => {
    const asked = server();
    await render(wrap(<LinkCard url={PAGE} />));
    const room = StyleSheet.flatten(screen.getByTestId("link-card-pending").props.style).height;
    const card = await screen.findByTestId("own-page-card");
    expect(asked).toHaveLength(1);
    expect(StyleSheet.flatten(card.props.style).height).toBe(room);
    expect(screen.getByText("/settings")).toBeTruthy();
    expect(screen.queryByTestId("link-card")).toBeNull();
  });
});

describe("TextLinkCard", () => {
  beforeEach(() => jest.clearAllMocks());

  it("gives the first link to this server a card, and asks nothing for other texts", async () => {
    const asked = server();
    await render(
      wrap(
        <>
          <TextLinkCard text={`みて https://example.com/a ${NOTE} ${HIDDEN}`} />
          <TextLinkCard text="https://example.com/only" fallback={<Text>outside</Text>} />
        </>,
      ),
    );
    expect(await screen.findByTestId("link-card")).toBeTruthy();
    expect(screen.getByText("outside")).toBeTruthy();
    expect(asked).toEqual([[NOTE]]);
  });

  it("shows the card of a link elsewhere, and reads the rest of one that came too early", async () => {
    const url = "https://example.com/a";
    const card = { url, title: "見つかった", state: media.LinkPreviewState.CARD };
    const getLinkPreview = jest.fn(async () => ({
      preview: create(media.LinkPreviewSchema, card),
    }));
    jest.mocked(api).mockReturnValue({ service: () => ({ getLinkPreview }) } as never);
    const known = create(media.LinkPreviewSchema, {
      ...card,
      url: "https://b.example/",
      title: "もう読んだ",
    });
    await render(
      wrap(
        <>
          <TextLinkCard text={url} preview={addressPreview(url)} />
          <TextLinkCard text={known.url} preview={known} />
        </>,
      ),
    );
    expect(screen.getAllByTestId("site-card")).toHaveLength(2);
    const before = screen.getAllByTestId("site-card")[0]?.props.style;
    expect(await screen.findByText("見つかった")).toBeTruthy();
    expect(screen.getAllByTestId("site-card")[0]?.props.style).toEqual(before);
    expect(screen.getByText("もう読んだ")).toBeTruthy();
    expect(getLinkPreview.mock.calls).toEqual([[{ url }]]);
  });
});
