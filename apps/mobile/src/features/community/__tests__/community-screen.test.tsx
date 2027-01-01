import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react-native";
import { Code, ConnectError, community, create } from "@tokuly/api";
import { draftKey } from "@tokuly/core/drafts";
import { router } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { loadDraft } from "#/features/session/drafts";
import { api } from "#/lib/api";
import { realtime } from "#/lib/realtime";
import { answerNextConfirm } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import { CommunityScreen } from "../community-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
// The one account signed in all along.
jest.mock("#/features/session/account", () => ({
  currentAccount: () => ({ sessionId: "s1", userId: "u1", api: {} }),
  isActive: () => true,
}));
jest.mock("#/lib/realtime", () => ({ realtime: jest.fn() }));
jest.mock("expo-router", () => ({
  useFocusEffect: () => undefined,
  router: { push: jest.fn(), dismissTo: jest.fn() },
  Stack: { Screen: () => null },
}));

const S = community.MembershipStatus;

/** The community domain as the server answers it, with who joined and which topics were followed. */
function server(
  visibility: community.CommunityVisibility,
  joinQuestions: string[] = [],
  role?: community.MemberRole,
) {
  let status = role === undefined ? S.NONE : S.MEMBER;
  const left: string[] = [];
  const joined: string[] = [];
  const topics: string[] = [];
  const asked: { channelId: string; sort: community.ThreadSort; window: community.TopWindow }[] =
    [];
  const codes: string[] = [];
  let level = community.NotificationLevel.ALL;
  let showOnProfile = false;
  const neko = () =>
    create(community.CommunitySchema, {
      id: "c1",
      handle: "neko",
      name: "ねこ部",
      visibility,
      joinQuestions,
      memberCount: 3,
      tags: ["猫"],
      owner: { id: "u9", handle: "boss", displayName: "ぶちょう" },
      viewer: {
        status,
        role,
        notificationLevel: level,
        showOnProfile,
        permissions: status === S.MEMBER ? [community.Permission.POST] : [],
      },
    });
  jest.mocked(realtime).mockReturnValue({
    subscribe: (topic: string) => {
      topics.push(topic);
      return { release: () => {} };
    },
    start: () => {},
  } as never);
  jest.mocked(api).mockReturnValue({
    service: () => ({
      getCommunity: async () => ({ community: neko() }),
      joinCommunity: async ({
        communityId,
        inviteCode = "",
      }: {
        communityId: string;
        inviteCode?: string;
      }) => {
        codes.push(inviteCode);
        if (inviteCode === "WRONG")
          throw new ConnectError("no", Code.NotFound, { "x-tokuly-error": "INVITE_INVALID" });
        joined.push(communityId);
        status =
          inviteCode || visibility === community.CommunityVisibility.PUBLIC
            ? S.MEMBER
            : S.REQUESTED;
        return { status, community: neko() };
      },
      updateMembership: async (change: {
        notificationLevel?: community.NotificationLevel;
        showOnProfile?: boolean;
      }) => {
        level = change.notificationLevel ?? level;
        showOnProfile = change.showOnProfile ?? showOnProfile;
        return { viewer: neko().viewer };
      },
      leaveCommunity: async ({ communityId }: { communityId: string }) => {
        left.push(communityId);
        status = S.NONE;
        return {};
      },
      listMyCommunities: async () => ({ communities: [], requested: [] }),
      listChannels: async () => ({
        channels: [
          create(community.ChannelSchema, {
            id: "ch1",
            name: "雑談",
            canPost: status === S.MEMBER,
          }),
          create(community.ChannelSchema, {
            id: "ch2",
            name: "部長から",
            description: "きまったことを書くところ",
            posting: community.PostingPolicy.MODERATORS,
          }),
        ],
      }),
      listThreads: async (options: (typeof asked)[number]) => {
        asked.push(options);
        return {
          pinned: [
            create(community.ThreadSchema, {
              id: "t0",
              shortId: "pin",
              communityId: "c1",
              channelId: "ch1",
              title: "はじめに読んでね",
              pinned: true,
            }),
          ],
          threads: [
            create(community.ThreadSchema, {
              id: "t1",
              shortId: "abc",
              communityId: "c1",
              channelId: "ch1",
              title: "はじめまして！",
              replyCount: 2,
              likeCount: 3n,
              tags: ["旅行"],
              images: [{ url: "/m/1.jpg" }],
              viewer: { mine: true, unread: true, unreadReplyCount: 1 },
            }),
          ],
        };
      },
      listAnnouncements: async () => ({ threads: [] }),
    }),
  } as never);
  return { joined, left, topics, asked, codes, tie: () => ({ level, showOnProfile }) };
}

async function show(channel?: string, client = testQueryClient()) {
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 320, height: 640 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={client}>
        <CommunityScreen handle="neko" channel={channel} />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
}

describe("CommunityScreen", () => {
  it("offers another try for a board whose channels could not be read", async () => {
    server(community.CommunityVisibility.PUBLIC);
    const read = jest.mocked(api)();
    const listChannels = jest.fn(async () => {
      throw new Error("offline");
    });
    jest.mocked(api).mockReturnValue({
      service: () => ({ ...read.service({} as never), listChannels }),
    } as never);
    await show(undefined, testQueryClient({ defaultOptions: { queries: { retry: false } } }));
    await fireEvent.press(await screen.findByText("もう一度"));
    await waitFor(() => expect(listChannels).toHaveBeenCalledTimes(2));
    expect(screen.queryByText("はじめまして！")).toBeNull();
  });

  it("says who runs a community and who may join it", async () => {
    server(community.CommunityVisibility.PUBLIC);
    await show();
    await fireEvent.press(await screen.findByTestId("community-tab-about"));
    const about = within(screen.getByTestId("community-about"));
    expect(about.getByText("ぶちょう")).toBeOnTheScreen();
    expect(about.getByText("だれでもOK")).toBeOnTheScreen();
  });

  it("goes to the communities after leaving one that only its members see", async () => {
    const { left } = server(community.CommunityVisibility.HIDDEN, [], community.MemberRole.MEMBER);
    await show();
    await fireEvent.press(await screen.findByTestId("community-joined"));
    await fireEvent.press(await screen.findByTestId("sheet-leave"));
    await answerNextConfirm(true);
    await waitFor(() => expect(router.dismissTo).toHaveBeenCalledWith("/communities"));
    expect(left).toEqual(["c1"]);
  });

  it("offers its owner no leaving, which the server refuses", async () => {
    server(community.CommunityVisibility.PUBLIC, [], community.MemberRole.OWNER);
    await show();
    await fireEvent.press(await screen.findByTestId("community-joined"));
    expect(await screen.findByTestId("sheet-read-all")).toBeOnTheScreen();
    expect(screen.queryByTestId("sheet-leave")).toBeNull();
  });

  it("names the channel of each thread where they are mixed, and opens on the one a link names", async () => {
    server(community.CommunityVisibility.PUBLIC);
    await show();
    expect((await screen.findAllByTestId("thread-channel"))[0]).toHaveTextContent("雑談");
    await screen.unmount();
    await show("ch1");
    expect(await screen.findByText("はじめまして！")).toBeOnTheScreen();
    expect(await screen.findByTestId("channel-ch1")).toBeSelected();
    expect(screen.queryByTestId("thread-channel")).toBeNull();
  });

  it("says of a thread what it is about and what is new in it, and not that a named one is the viewer's", async () => {
    server(community.CommunityVisibility.PUBLIC, [], community.MemberRole.OWNER);
    await show();
    const card = within(await screen.findByTestId("thread-abc"));
    expect(card.getByText("返信 2")).toBeOnTheScreen();
    expect(card.getByText("3")).toBeOnTheScreen();
    expect(card.getByText("#旅行")).toBeOnTheScreen();
    expect(card.getByTestId("thread-picture")).toBeOnTheScreen();
    expect(card.getByTestId("thread-unread")).toHaveTextContent("新着 1");
    expect(card.queryByTestId("post-mine")).toBeNull();
    expect(screen.getByText("オーナー")).toBeOnTheScreen();
  });

  it("shows a public community's board, follows its topic, and joins it", async () => {
    const { joined, topics } = server(community.CommunityVisibility.PUBLIC);
    await show();
    expect(await screen.findByText("はじめまして！")).toBeOnTheScreen();
    expect(topics).toEqual(["community:c1"]);
    expect(screen.queryByTestId("action-thread")).not.toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId("community-join"));
    await waitFor(() => expect(joined).toEqual(["c1"]));
    expect(await screen.findByTestId("community-joined")).toBeOnTheScreen();
    // What a member can do here comes with the membership, each with this community filled in.
    await fireEvent.press(await screen.findByTestId("action-thread"));
    expect(router.push).toHaveBeenLastCalledWith(expect.stringMatching(/^\/g\/neko\/new/));
    await fireEvent.press(screen.getByTestId("action-plan"));
    expect(router.push).toHaveBeenLastCalledWith("/plans/new?community=neko");
  });

  it("has its pinned threads in every channel and order, and says what a channel is for", async () => {
    const { asked } = server(community.CommunityVisibility.PUBLIC);
    await show();
    expect(await screen.findByTestId("thread-pin")).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId("channel-ch2"));
    expect(await screen.findByText("きまったことを書くところ")).toBeOnTheScreen();
    expect(screen.getByTestId("channel-read-only")).toBeOnTheScreen();
    expect(await screen.findByTestId("thread-pin")).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId("board-sort-top"));
    await fireEvent.press(await screen.findByTestId("board-window-week"));
    await waitFor(() =>
      expect(asked.at(-1)).toMatchObject({
        channelId: "ch2",
        sort: community.ThreadSort.TOP,
        window: community.TopWindow.WEEK,
      }),
    );
    expect(await screen.findByTestId("thread-pin")).toBeOnTheScreen();
  });

  it("keeps the length it is scrolled to when a chip over the board shows another list", async () => {
    server(community.CommunityVisibility.PUBLIC);
    await show();
    await screen.findByTestId("thread-pin");
    const list = screen.getByTestId("community-list");
    await fireEvent(list, "layout", { nativeEvent: { layout: { width: 320, height: 640 } } });
    await fireEvent.scroll(list, {
      nativeEvent: {
        contentOffset: { x: 0, y: 300 },
        contentSize: { width: 320, height: 2000 },
        layoutMeasurement: { width: 320, height: 640 },
      },
    });
    await fireEvent.press(screen.getByTestId("channel-ch2"));
    expect(screen.getByTestId("community-list")).toHaveProp("contentContainerStyle", {
      minHeight: 940,
    });
  });

  it("has what a member is told about, and whether their profile shows it, on one sheet", async () => {
    const { tie } = server(community.CommunityVisibility.PUBLIC, [], community.MemberRole.MEMBER);
    await show();
    await fireEvent.press(await screen.findByTestId("community-joined"));
    await fireEvent.press(await screen.findByTestId("sheet-notify"));
    await fireEvent.press(
      await screen.findByTestId(`notify-${community.NotificationLevel.MENTIONS}`),
    );
    await waitFor(() => expect(tie().level).toBe(community.NotificationLevel.MENTIONS));
    await fireEvent(screen.getByTestId("notify-show-on-profile"), "valueChange", true);
    await waitFor(() => expect(tie().showOnProfile).toBe(true));
  });

  it("shows the members to members only", async () => {
    server(community.CommunityVisibility.PUBLIC);
    await show();
    expect(await screen.findByTestId("community-plans")).toBeOnTheScreen();
    expect(screen.queryByTestId("community-members")).toBeNull();
    await screen.unmount();
    server(community.CommunityVisibility.PUBLIC, [], community.MemberRole.MEMBER);
    await show();
    expect(await screen.findByTestId("community-members")).toBeOnTheScreen();
  });

  it("lets someone with an invite code in without the answers, and says at the code that it is none", async () => {
    const { joined, codes } = server(community.CommunityVisibility.RESTRICTED, ["すきなねこは？"]);
    await show();
    await fireEvent.press(await screen.findByTestId("community-join"));
    await fireEvent.changeText(await screen.findByTestId("join-code"), "WRONG");
    await fireEvent.press(screen.getByTestId("join-request-send"));
    await waitFor(() => expect(codes).toEqual(["WRONG"]));
    expect(
      await screen.findByText("この招待は使えないみたい。期限切れか、無効になったのかも"),
    ).toBeOnTheScreen();
    expect(joined).toEqual([]);
    await fireEvent.changeText(screen.getByTestId("join-code"), "abc123");
    await fireEvent.press(screen.getByTestId("join-request-send"));
    await waitFor(() => expect(codes).toEqual(["WRONG", "abc123"]));
    expect(await screen.findByTestId("community-joined")).toBeOnTheScreen();
  });

  it("keeps a restricted community behind its front door and asks to join", async () => {
    const { joined, topics } = server(community.CommunityVisibility.RESTRICTED);
    await show();
    expect(await screen.findByTestId("community-front-door")).toBeOnTheScreen();
    expect(screen.queryByText("はじめまして！")).not.toBeOnTheScreen();
    expect(topics).toEqual([]);
    await fireEvent.press(screen.getByTestId("community-join"));
    await fireEvent.press(await screen.findByTestId("join-request-send"));
    await waitFor(() => expect(joined).toEqual(["c1"]));
    expect(await screen.findByTestId("community-cancel-request")).toBeOnTheScreen();
    expect(screen.getByTestId("community-requested")).toBeOnTheScreen();
  });

  it("keeps the answers to a community's questions until they are sent", async () => {
    const { joined } = server(community.CommunityVisibility.RESTRICTED, ["すきなねこは？"]);
    const key = draftKey.joining("c1", "すきなねこは？");
    await show();
    await fireEvent.press(await screen.findByTestId("community-join"));
    await fireEvent.changeText(await screen.findByTestId("join-answer-0"), "みけ");
    expect(loadDraft(key)).toBe("みけ");
    await screen.unmount();

    await show();
    await fireEvent.press(await screen.findByTestId("community-join"));
    expect(await screen.findByTestId("join-answer-0")).toHaveDisplayValue("みけ");
    await fireEvent.press(screen.getByTestId("join-request-send"));
    await waitFor(() => expect(joined).toEqual(["c1"]));
    await waitFor(() => expect(loadDraft(key)).toBe(""));
  });
});
