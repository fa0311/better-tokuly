import { timestampFromMs } from "@bufbuild/protobuf/wkt";
import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, within } from "@testing-library/react-native";
import { common, create, feed, identity, notes, shorts } from "@tokuly/api";
import { router } from "expo-router";
import { Text } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { ProfileLayout } from "#/components/profile";
import { api } from "#/lib/api";
import type { ProfileSection } from "#/seams/profile";
import { testQueryClient } from "#/testing/query";
import shortsSections from "../../shorts/profile";
import notesSections from "../profile";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));
jest.mock("#/lib/realtime", () => ({
  realtime: () => ({ subscribe: () => ({ release: () => {} }), start: () => {} }),
}));

const user = create(common.UserSummarySchema, { id: "u2", handle: "hana", displayName: "はな" });

const entry = (id: string) =>
  create(notes.TimelineEntrySchema, {
    note: create(notes.NoteSchema, {
      id,
      text: `ノート${id}`,
      author: { id: "u2", handle: "hana", displayName: "はな" },
    }),
  });

function tab(sections: ProfileSection[], id: string) {
  const section = sections.find((one) => one.id === id);
  if (section?.slot !== "tab") throw new Error(id);
  return section.Component;
}

async function show(sections: ProfileSection[], id: string, isSelf = false) {
  const Tab = tab(sections, id);
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 390, height: 844 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={testQueryClient()}>
        <ProfileLayout
          testID="profile-page"
          banner={{}}
          face={null}
          name={<Text>はな</Text>}
          handle={<Text>@hana</Text>}
        >
          <Tab
            user={user}
            profile={create(identity.ProfileSchema, { user })}
            isSelf={isSelf}
            isFriend={false}
          />
        </ProfileLayout>
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
}

/** The page scrolled to its end. */
const scrollToEnd = () =>
  fireEvent.scroll(screen.getByTestId("profile-page"), {
    nativeEvent: {
      contentOffset: { x: 0, y: 2000 },
      contentSize: { width: 390, height: 2400 },
      layoutMeasurement: { width: 390, height: 844 },
    },
  });

describe("a profile's tabs", () => {
  afterEach(() => jest.clearAllMocks());

  it("shows the whole notes tab, the pinned note first, and reads on at the page's end", async () => {
    const getUserTimeline = jest
      .fn()
      .mockResolvedValueOnce({
        pinnedNotes: [create(notes.NoteSchema, { id: "p", text: "ピン留め", author: user })],
        entries: ["1", "2", "3", "4", "5"].map(entry),
        page: { nextCursor: "next", hasMore: true },
      })
      .mockResolvedValueOnce({ entries: [entry("6")], page: { nextCursor: "" } });
    jest.mocked(api).mockReturnValue({
      service: () => ({ getUserTimeline, recordNoteViews: async () => ({}) }),
    } as never);
    await show(notesSections, "notes");
    const list = await screen.findByTestId("profile-notes-notes");
    for (const text of ["ピン留め", "ノート1", "ノート5"])
      expect(screen.getByText(text)).toBeOnTheScreen();
    expect(list).toBeOnTheScreen();
    // The notes are rows of the page's own list (virtualised), not children of the tab.
    expect(within(list).queryByText("ノート1")).toBeNull();
    expect(within(screen.getByTestId("profile-page")).getByText("ノート1")).toBeOnTheScreen();
    expect(getUserTimeline.mock.calls[0]?.[0]).toMatchObject({
      userId: "u2",
      filter: notes.UserTimelineFilter.NOTES,
    });

    await scrollToEnd();
    expect(await screen.findByText("ノート6")).toBeOnTheScreen();
    expect(getUserTimeline).toHaveBeenCalledTimes(2);
  });

  it("speaks to the owner of an empty tab", async () => {
    jest.mocked(api).mockReturnValue({
      service: () => ({ getUserTimeline: async () => ({ entries: [], page: {} }) }),
    } as never);
    await show(notesSections, "notes-replies", true);
    expect(await screen.findByText("まだ返信してないよ")).toBeOnTheScreen();
  });

  it("shows what the person has been doing, by day (ログ)", async () => {
    const listUserActivity = jest.fn().mockResolvedValue({
      activities: [
        create(feed.ActivitySchema, {
          id: "a1",
          summary: "ノートを投稿しました",
          kindLabel: "ノート",
          kind: "note.posted",
          occurredAt: timestampFromMs(Date.now()),
        }),
      ],
      page: { nextCursor: "" },
    });
    jest.mocked(api).mockReturnValue({ service: () => ({ listUserActivity }) } as never);
    await show(notesSections, "notes-activity");
    expect(await screen.findByTestId("activity-a1")).toHaveTextContent(/ノートを投稿しました/);
    expect(screen.getByText("今日")).toBeOnTheScreen();
    expect(listUserActivity.mock.calls[0]?.[0]).toMatchObject({ userId: "u2" });
  });

  it("shows the person's shorts as tiles, with ぜんぶ見る to their one channel", async () => {
    const listUserShorts = jest.fn().mockResolvedValue({
      shorts: ["a", "b"].map((id) =>
        create(shorts.ShortSchema, {
          id,
          shortId: id,
          caption: `ショート${id}`,
          channel: { handle: "hana-ch", name: "はなチャンネル" },
        }),
      ),
      page: { nextCursor: "" },
    });
    jest.mocked(api).mockReturnValue({ service: () => ({ listUserShorts }) } as never);
    await show(shortsSections, "shorts");
    expect(await screen.findByTestId("short-tile-a")).toBeOnTheScreen();
    expect(screen.getByTestId("short-tile-b")).toBeOnTheScreen();
    expect(listUserShorts.mock.calls[0]?.[0]).toMatchObject({ userId: "u2" });
    await fireEvent.press(screen.getByTestId("profile-shorts-all"));
    expect(router.push).toHaveBeenCalledWith({
      pathname: "/c/[handle]",
      params: { handle: "hana-ch", tab: "shorts" },
    });
  });

  it("says so when the person has no shorts", async () => {
    jest.mocked(api).mockReturnValue({
      service: () => ({ listUserShorts: async () => ({ shorts: [], page: {} }) }),
    } as never);
    await show(shortsSections, "shorts");
    expect(await screen.findByText("まだショートはないよ")).toBeOnTheScreen();
  });
});
