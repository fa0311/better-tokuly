import { Code, ConnectError } from "@connectrpc/connect";
import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { create, identity, social } from "@tokuly/api";
import type { FollowListTab } from "@tokuly/core/friends/follow-lists";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { currentAccount, isActive } from "#/features/session/account";
import { api } from "#/lib/api";
import { answerNextConfirm, said } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import { FollowListsScreen } from "../follows-screen";

jest.mock("#/lib/api", () => {
  const api = jest.fn();
  return { api, profileClient: () => api().service(), authClient: jest.fn(), apiWith: jest.fn() };
});
jest.mock("#/features/session/account", () => ({ currentAccount: jest.fn(), isActive: jest.fn() }));
jest.mock("expo-router", () => ({
  router: { push: jest.fn() },
  useNavigation: () => ({ setOptions: jest.fn() }),
}));

const aoi = { id: "aoi", handle: "aoi", displayName: "あおい" };

/** A refusal of the server with its reason, as the API sends it. */
const refusal = (reason: string) =>
  new ConnectError("", Code.PermissionDenied, { "x-tokuly-error": reason });

/**
 * The profile of `hana` (the viewer's own with `self`) and her lists; what
 * the follow service was sent. `switchFirst` answers each write only after
 * the person switched to another account.
 */
function serve(
  options: {
    self?: boolean;
    entries?: social.FollowEntry[];
    list?: Error;
    /** The first page says there is more, and every read after it fails this way. */
    more?: Error;
    switchFirst?: boolean;
  } = {},
) {
  let switched = false;
  const sent: string[] = [];
  let entries = options.entries ?? [];
  const client = {
    service: () => ({
      getProfile: async () => ({
        profile: create(identity.ProfileSchema, {
          user: { id: "u2", handle: "hana", displayName: "はな" },
          relationship: options.self ? identity.Relationship.SELF : identity.Relationship.NONE,
        }),
      }),
      listFollows: async (request: {
        list: social.FollowList;
        query: string;
        page?: { cursor: string };
      }) => {
        sent.push(`list ${request.list} ${request.query}`);
        if (options.list) throw options.list;
        if (options.more && request.page?.cursor) throw options.more;
        return {
          entries,
          total: entries.length,
          page: { nextCursor: options.more ? "next" : "" },
        };
      },
      removeFollower: async (request: { userId: string }) => {
        sent.push(`remove ${request.userId}`);
        entries = entries.filter((entry) => entry.user?.id !== request.userId);
        if (options.switchFirst) switched = true;
        return {};
      },
    }),
  };
  jest.mocked(api).mockReturnValue(client as never);
  jest
    .mocked(currentAccount)
    .mockReturnValue({ sessionId: "s1", userId: "u1", api: client } as never);
  jest.mocked(isActive).mockImplementation(() => !switched);
  return sent;
}

async function show(tab: FollowListTab = "followers") {
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 390, height: 844 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider
        client={testQueryClient({ defaultOptions: { queries: { retry: false } } })}
      >
        <FollowListsScreen handle="hana" tab={tab} />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
}

const follower = create(social.FollowEntrySchema, {
  user: aoi,
  relation: { followsYou: true, friends: true },
});

afterEach(() => jest.clearAllMocks());

describe("someone's follow lists", () => {
  it("lists the followers with how they relate to the viewer, and a follow button each", async () => {
    serve({ entries: [follower] });
    await show();
    expect(await screen.findByTestId("follow-row-aoi")).toHaveTextContent(/フォローされているよ/);
    expect(screen.getByTestId("follow-row-aoi")).toHaveTextContent(/ともだち/);
    expect(screen.getByTestId("follow-aoi")).toHaveTextContent(/フォローバック/);
    expect(screen.getByText("1人")).toBeTruthy();
    // Someone else's followers are not the viewer's to remove.
    expect(screen.queryByTestId("remove-follower-aoi")).toBeNull();
    expect(screen.getByText("知り合い")).toBeTruthy();
  });

  it("looks in the list from one field, which is there while the answer comes", async () => {
    const sent = serve({ entries: [follower] });
    await show();
    const field = await screen.findByTestId("follow-filter-followers");
    await fireEvent.changeText(field, "あお");
    await waitFor(() => expect(sent).toContain(`list ${social.FollowList.FOLLOWERS} あお`));
    expect(await screen.findByTestId("follow-row-aoi")).toBeOnTheScreen();
    expect(screen.getByTestId("follow-filter-followers")).toBe(field);
    expect(field.props.value).toBe("あお");
  });

  it("says when a list is empty", async () => {
    serve({ entries: [] });
    await show("following");
    expect(await screen.findByText("まだ誰もフォローしていないよ")).toBeTruthy();
  });

  it("says a locked account's lists are private", async () => {
    serve({ list: refusal("FOLLOW_LIST_PRIVATE") });
    await show();
    expect(await screen.findByText("鍵アカウントだよ🔒")).toBeTruthy();
  });

  it("says why a list could not be read", async () => {
    serve({ list: new Error("offline") });
    await show();
    // Read three times, as any list that failed, before it says so.
    expect(
      await screen.findByText("うまくいかなかったよ…もう一度ためしてね", {}, { timeout: 6000 }),
    ).toBeTruthy();
  });

  it("keeps the rows when the next page fails, and offers it again under them", async () => {
    const sent = serve({ entries: [follower], more: new Error("offline") });
    await show();
    await screen.findByTestId("follow-row-aoi");
    fireEvent(screen.getByTestId("follow-list-followers"), "onEndReached");
    // Tried three times, as any read, before it says so.
    expect(
      await screen.findByText("つづきを読み込めなかった…", {}, { timeout: 8000 }),
    ).toBeTruthy();
    expect(screen.getByTestId("follow-row-aoi")).toBeTruthy();
    const reads = sent.length;
    fireEvent.press(screen.getByTestId("load-more-retry"));
    await waitFor(() => expect(sent.length).toBe(reads + 1));
    expect(screen.getByTestId("follow-row-aoi")).toBeTruthy();
  }, 15000);

  it("lets the owner remove a follower once asked, and leaves out 知り合い", async () => {
    const sent = serve({ self: true, entries: [follower] });
    await show();
    await fireEvent.press(await screen.findByTestId("remove-follower-aoi"));
    await answerNextConfirm(true);
    await waitFor(() => expect(sent).toContain("remove aoi"));
    await waitFor(() => expect(said).toHaveBeenCalledWith("フォロワーから削除したよ"));
    await waitFor(() => expect(screen.queryByTestId("follow-row-aoi")).toBeNull());
    expect(screen.queryByText("知り合い")).toBeNull();
  });

  it("says nothing to the next account when the removal is answered after a switch", async () => {
    const sent = serve({ self: true, entries: [follower], switchFirst: true });
    await show();
    await fireEvent.press(await screen.findByTestId("remove-follower-aoi"));
    await answerNextConfirm(true);
    await waitFor(() => expect(sent).toContain("remove aoi"));
    expect(said).not.toHaveBeenCalled();
    expect(screen.getByTestId("follow-row-aoi")).toBeTruthy();
  });
});
