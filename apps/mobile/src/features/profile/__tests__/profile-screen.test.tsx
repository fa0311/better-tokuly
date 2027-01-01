import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react-native";
import { Code, ConnectError, common, create, identity, notes, social } from "@tokuly/api";
import * as dev from "@tokuly/api/gen/tokuly/dev/v1/dev_pb.js";
import { router } from "expo-router";
import type { ReactNode } from "react";
import { Text } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { relationLabel } from "#/components/relation-button";
import { currentAccount, isActive } from "#/features/session/account";
import { api } from "#/lib/api";
import { WEB_URL } from "#/lib/config";
import i18n from "#/lib/i18n";
import type { ProfileSectionProps } from "#/seams/profile";
import { answerNextConfirm, said } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import { ProfileBook } from "../profile-book";
import { ProfileScreen } from "../profile-screen";

jest.mock("#/lib/api", () => {
  const api = jest.fn();
  return { api, profileClient: () => api().service(), authClient: jest.fn(), apiWith: jest.fn() };
});
jest.mock("#/features/session/account", () => ({ currentAccount: jest.fn(), isActive: jest.fn() }));
jest.mock("expo-router", () => ({
  useFocusEffect: () => undefined,
  router: { push: jest.fn(), back: jest.fn(), replace: jest.fn() },
  Stack: { Screen: () => null },
}));
// The profile's own parts, with one feature of each kind the seam takes.
jest.mock("#/generated/seams/profile", () => {
  const { View: Box } = jest.requireActual("react-native");
  return {
    __esModule: true,
    default: [
      jest.requireActual("#/features/friends/profile").default,
      [
        {
          id: "test-link",
          slot: "link",
          order: 10,
          Component: () => <Box testID="feature-link" />,
        },
        {
          id: "test-tab",
          slot: "tab",
          order: 10,
          label: "notes:profile.tabs.notes",
          Component: () => <Box testID="feature-tab" />,
        },
        {
          id: "test-tab-2",
          slot: "tab",
          order: 20,
          label: "notes:profile.tabs.likes",
          Component: () => <Box testID="feature-tab-2" />,
        },
        {
          id: "test-menu",
          slot: "menu",
          order: 10,
          label: "notelists:profile.addToList",
          Icon: () => <Box testID="feature-icon" />,
          shown: ({ isSelf }: { isSelf: boolean }) => !isSelf,
          onSelect: jest.fn(),
        },
      ],
    ],
  };
});

const FOLLOW_CARD = {
  kind: "social.follow",
  data: {
    follower_count: "3",
    following_count: "4",
    following: "NONE",
    follows_you: "false",
  },
};

/** The visits the server was told of. */
let visits: unknown[] = [];
/** What the person has to show today. */
let stories: notes.Story[] = [];

function profileOf(
  relationship: identity.Relationship,
  reach: { messages: boolean; calls: boolean } | undefined = undefined,
) {
  return create(identity.ProfileSchema, {
    user: { id: "u2", handle: "hana", displayName: "はな" },
    relationship,
    reach,
    bio: "ねこがすき",
    stats: { friendCount: 7, introCount: 2, profileViewCount: 12n, bumpCount: 5 },
    cards: [FOLLOW_CARD],
  });
}

/**
 * The profile service answering with `profile`, and the social services:
 * what they were sent; `switchFirst` answers each write only after the person
 * switched to another account.
 */
function serve(
  profile: identity.Profile,
  { switchFirst = false, summary }: { switchFirst?: boolean; summary?: social.FollowSummary } = {},
) {
  let switched = false;
  const sent: { name: string; request: unknown }[] = [];
  const write =
    <T,>(name: string, answer: T) =>
    (request: unknown) => {
      sent.push({ name, request });
      if (switchFirst) switched = true;
      return Promise.resolve(answer);
    };
  visits = [];
  const client = {
    service: () => ({
      getProfile: async () => ({ profile }),
      recordProfileView: async (request: unknown) => void visits.push(request),
      getFollowSummary: async () => ({
        summary:
          summary ??
          create(social.FollowSummarySchema, { userId: "u2", followerCount: 3, followingCount: 4 }),
      }),
      sendFriendRequest: write("sendFriendRequest", {
        relationship: identity.Relationship.REQUEST_SENT,
      }),
      removeFriend: write("removeFriend", {}),
      blockUser: write("blockUser", {}),
      follow: write("follow", { state: social.FollowState.FOLLOWING }),
      unfollow: write("unfollow", {}),
      listOutgoingRequests: async () => ({ requests: [] }),
      listFriends: async () => ({ friends: [] }),
      listUserStories: async () => ({ stories }),
    }),
  };
  jest.mocked(api).mockReturnValue(client as never);
  jest
    .mocked(currentAccount)
    .mockReturnValue({ sessionId: "s1", userId: "u1", api: client as never });
  jest.mocked(isActive).mockImplementation(() => !switched);
  return sent;
}

async function show(children: ReactNode, client = testQueryClient()) {
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 390, height: 844 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    </SafeAreaProvider>,
  );
}

const sheetLabels = () =>
  within(screen.getByTestId("action-sheet"))
    .getAllByRole("button")
    .map((button) => within(button).queryByText(/./)?.props.children);

it("counts a visit to somebody, and none to oneself", async () => {
  serve(profileOf(identity.Relationship.NONE));
  await show(<ProfileScreen handle="hana" />);
  await waitFor(() => expect(visits).toEqual([{ userId: "u2" }]));
  await screen.unmount();
  serve(profileOf(identity.Relationship.SELF));
  await show(<ProfileScreen handle="hana" />);
  await screen.findByTestId("profile-friends");
  expect(visits).toEqual([]);
});

describe("a link to a mini app on a profile", () => {
  afterEach(() => jest.clearAllMocks());
  const APP_ID = "0193b7a2-1c2d-7e3f-8a9b-0c1d2e3f4a5b";
  const LINK = `${WEB_URL}/miniapps/${APP_ID}`;

  /** The mini app opens, or does not. */
  function linking(openable: boolean) {
    const profile = profileOf(identity.Relationship.NONE);
    profile.bio = `予定はここで ${LINK}?p=%2Fbio`;
    profile.extras = create(identity.ProfileExtrasSchema, {
      longBio: `くわしくは ${LINK}?p=%2Flong`,
      links: [
        { id: "l1", title: "ブログ", url: "https://example.com/" },
        { id: "l2", title: "日程", url: `${LINK}?p=%2Flist` },
        { id: "l3", title: "もうひとつ", url: `${LINK}?p=%2Fsecond` },
      ],
    });
    serve(profile);
    const { service } = api() as unknown as { service(): Record<string, unknown> };
    const getMiniApp = async () => {
      if (!openable) throw new ConnectError("gone", Code.NotFound);
      const miniApp = { appId: APP_ID, name: "日程調整", origin: "https://apps.example" };
      return { miniApp: create(dev.MiniAppSchema, miniApp), grantedScopes: [] };
    };
    jest.mocked(api).mockReturnValue({ service: () => ({ ...service(), getMiniApp }) } as never);
    return profile;
  }

  it("is the mini app's own card under the bio, the long one and the links, and opens it", async () => {
    const profile = linking(true);
    await show(
      <>
        <ProfileScreen handle="hana" />
        <ProfileBook {...({ profile } as ProfileSectionProps)} />
      </>,
    );
    await waitFor(() => expect(screen.getAllByTestId("mini-app-card")).toHaveLength(3));
    for (const card of screen.getAllByTestId("mini-app-card")) await fireEvent.press(card);
    const opened = jest.mocked(router.push).mock.calls.map(([to]) => to);
    // It knows no conversation; of a list, the first is the one.
    expect(opened).toHaveLength(3);
    for (const p of ["/bio", "/long", "/list"])
      expect(opened).toContainEqual({ pathname: "/miniapps/[id]", params: { id: APP_ID, p } });
  });

  it("is an address like any other when it cannot be opened", async () => {
    linking(false);
    await show(<ProfileScreen handle="hana" />);
    expect(await screen.findByTestId("own-page-card")).toBeOnTheScreen();
    expect(screen.queryByTestId("mini-app-card")).toBeNull();
  });
});

describe("the profile's follows", () => {
  afterEach(() => jest.clearAllMocks());

  it("opens the lists from the counts, and the own friends from theirs", async () => {
    serve(profileOf(identity.Relationship.SELF));
    await show(<ProfileScreen handle="hana" />);
    await fireEvent.press(await screen.findByTestId("profile-followers"));
    expect(router.push).toHaveBeenLastCalledWith({
      pathname: "/u/[handle]/follows",
      params: { handle: "hana", tab: "followers" },
    });
    await fireEvent.press(screen.getByTestId("profile-following"));
    expect(router.push).toHaveBeenLastCalledWith({
      pathname: "/u/[handle]/follows",
      params: { handle: "hana", tab: "following" },
    });
    await fireEvent.press(screen.getByTestId("profile-friends"));
    expect(router.push).toHaveBeenLastCalledWith("/friends");
  });

  it("says who follows the viewer, and which of the viewer's follows follow them", async () => {
    serve(profileOf(identity.Relationship.NONE), {
      summary: create(social.FollowSummarySchema, {
        userId: "u2",
        followerCount: 3,
        knownFollowerCount: 3,
        knownFollowers: [{ id: "u3", handle: "aoi", displayName: "あおい" }],
        relation: { followsYou: true },
      }),
    });
    await show(<ProfileScreen handle="hana" />);
    expect(await screen.findByTestId("profile-follows-you")).toHaveTextContent(
      "フォローされているよ",
    );
    const known = screen.getByTestId("profile-known-followers");
    expect(known).toHaveTextContent(/あおいさんほか2人がフォロー中$/);
    await fireEvent.press(known);
    expect(router.push).toHaveBeenLastCalledWith({
      pathname: "/u/[handle]/follows",
      params: { handle: "hana", tab: "known-followers" },
    });
  });
});

describe("the one profile layout", () => {
  afterEach(() => jest.clearAllMocks());

  it("shows the owner プロフィールを編集, their own numbers, and only sharing in the more sheet", async () => {
    serve(profileOf(identity.Relationship.SELF));
    await show(<ProfileScreen handle="hana" />);
    expect(await screen.findByTestId("profile-edit")).toHaveTextContent("プロフィールを編集");
    expect(screen.queryByTestId("friend-button")).toBeNull();
    expect(screen.queryByTestId("follow-button")).toBeNull();
    const own = screen.getByTestId("profile-owner-only");
    expect(own).toHaveTextContent(/あなただけに見えているよ/);
    expect(own).toHaveTextContent(/12\s*閲覧/);
    expect(screen.getByTestId("profile-counts")).toHaveTextContent(/7\s*ともだち/);
    expect(screen.getByTestId("profile-followers")).toHaveTextContent(/3/);
    expect(screen.getByTestId("feature-link")).toBeOnTheScreen();
    expect(screen.getByTestId("feature-tab")).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId("profile-more"));
    expect(sheetLabels()).toEqual(["シェアする"]);
  });

  it("offers a stranger ともだちになる with a quiet フォロー, and keeps the rest in the more sheet", async () => {
    const sent = serve(profileOf(identity.Relationship.NONE));
    await show(<ProfileScreen handle="hana" />);
    const friend = await screen.findByTestId("friend-button");
    expect(friend).toHaveAccessibleName("ともだちになる");
    expect(screen.getByTestId("follow-button")).toHaveAccessibleName("フォロー");
    expect(screen.queryByTestId("profile-owner-only")).toBeNull();
    expect(screen.queryByText(/閲覧/)).toBeNull();

    await fireEvent.press(screen.getByTestId("profile-more"));
    expect(screen.getByTestId("feature-icon", { includeHiddenElements: true })).toBeTruthy();
    expect(sheetLabels()).toEqual(["シェアする", "リストに追加", "ブロック", "通報する"]);

    await fireEvent.press(friend);
    await waitFor(() => expect(sent.map((each) => each.name)).toEqual(["sendFriendRequest"]));
    expect(await screen.findByText("申請中")).toBeOnTheScreen();
    expect(said).toHaveBeenCalled();
  });

  it("makes メッセージ a friend's main action, and asks before removing them", async () => {
    const sent = serve(profileOf(identity.Relationship.FRIENDS, { messages: true, calls: true }));
    await show(<ProfileScreen handle="hana" />);
    expect(await screen.findByTestId("main-message")).toHaveTextContent("メッセージ");
    expect(screen.queryByTestId("friend-button")).toBeNull();
    await fireEvent.press(screen.getByTestId("profile-more"));
    expect(sheetLabels()).toEqual([
      "リアクションする",
      "バンプ",
      "ブザー",
      "ノック",
      "予定をつくる",
      "まんなかで集まる",
      "たまり場をつくる",
      "ストーリー",
      "マップで見る",
      "着いたら通知",
      "★をつける",
      "シェアする",
      "ゴーストモード",
      "リストに追加",
      "ともだちから削除",
      "ブロック",
      "通報する",
    ]);
    await fireEvent.press(screen.getByTestId("sheet-remove"));
    await answerNextConfirm(true);
    await waitFor(() => expect(sent.map((each) => each.name)).toEqual(["removeFriend"]));
  });

  it("offers a stranger's messages beside ともだちになる where they take them", async () => {
    serve(profileOf(identity.Relationship.NONE, { messages: true, calls: false }));
    await show(<ProfileScreen handle="hana" />);
    expect(await screen.findByTestId("friend-button")).toBeOnTheScreen();
    expect(screen.getByLabelText("メッセージ")).toBeOnTheScreen();
    expect(screen.queryByLabelText("音声通話")).toBeNull();
  });

  it("does not tell the next account about a request answered after a switch", async () => {
    const sent = serve(profileOf(identity.Relationship.NONE), { switchFirst: true });
    await show(<ProfileScreen handle="hana" />);
    await fireEvent.press(await screen.findByTestId("friend-button"));
    await waitFor(() => expect(sent).toHaveLength(1));
    expect(said).not.toHaveBeenCalled();
    expect(screen.getByTestId("friend-button")).toHaveAccessibleName("ともだちになる");
  });

  it("rings the face of somebody with stories, and plays only theirs", async () => {
    stories = [create(notes.StorySchema, { id: "s1", items: [{}] })];
    serve(profileOf(identity.Relationship.FRIENDS));
    await show(<ProfileScreen handle="hana" />);
    // The face is there before the stories are, and takes a press once it has them.
    await fireEvent.press(await screen.findByRole("button", { name: "はなさんの記憶を見る" }));
    expect(router.push).toHaveBeenLastCalledWith({
      pathname: "/stories/of/[userId]",
      params: { userId: "u2", alone: "1" },
    });
    stories = [];
  });

  it("opens on the tab its address names, and on the first when there is no such one", async () => {
    serve(profileOf(identity.Relationship.NONE));
    await show(<ProfileScreen handle="hana" tab="test-tab-2" />);
    expect(await screen.findByTestId("feature-tab-2")).toBeOnTheScreen();
    expect(screen.queryByTestId("feature-tab")).toBeNull();
    await screen.unmount();
    await show(<ProfileScreen handle="hana" tab="gone" />);
    expect(await screen.findByTestId("feature-tab")).toBeOnTheScreen();
  });

  it("says whose bot it is, and who the friends are that both have", async () => {
    const profile = profileOf(identity.Relationship.NONE);
    profile.bot = true;
    profile.botOwner = create(common.UserSummarySchema, { id: "u5", handle: "ren" });
    profile.mutualFriendCount = 2;
    profile.mutualFriends = ["u6", "u7"].map((id) =>
      create(common.UserSummarySchema, { id, handle: id, displayName: id }),
    );
    serve(profile);
    await show(<ProfileScreen handle="hana" />);
    await fireEvent.press(await screen.findByText("@ren さんのBot"));
    expect(router.push).toHaveBeenLastCalledWith({
      pathname: "/u/[handle]",
      params: { handle: "ren" },
    });
    // What is under the header is shown once all of it is read.
    const mutual = await screen.findByTestId("profile-mutual");
    expect(within(mutual).getAllByText("U")).toHaveLength(2);
  });

  it("puts the hub of じぶん where the links and the tabs would be", async () => {
    serve(profileOf(identity.Relationship.SELF));
    await show(<ProfileScreen handle="hana" hub={<Text testID="hub">{"hub"}</Text>} />);
    expect(await screen.findByTestId("hub")).toBeOnTheScreen();
    expect(screen.queryByTestId("feature-link")).toBeNull();
    expect(screen.queryByTestId("feature-tab")).toBeNull();
    expect(screen.getByTestId("profile-edit")).toBeOnTheScreen();
  });
});

describe("a profile that did not arrive", () => {
  const failing = (error: unknown) => {
    const answers: (() => Promise<unknown>)[] = [() => Promise.reject(error)];
    const client = {
      service: () => ({
        getProfile: () => (answers.shift() ?? (async () => ({ profile: profileOf(SELF) })))(),
        getFollowSummary: async () => ({}),
      }),
    };
    jest.mocked(api).mockReturnValue(client as never);
  };
  const SELF = identity.Relationship.SELF;
  // As the app's client for an answer that will not change: asked once.
  const once = () => testQueryClient({ defaultOptions: { queries: { retry: false } } });

  it("says the read failed and reads again, instead of saying nobody is there", async () => {
    failing(new ConnectError("the server is away", Code.Unavailable));
    await show(<ProfileScreen handle="hana" />, once());
    expect(await screen.findByTestId("profile-failed")).toBeOnTheScreen();
    expect(screen.queryByText(i18n.t("common:state.gone"))).toBeNull();
    fireEvent.press(screen.getByTestId("profile-failed-retry"));
    expect(await screen.findByTestId("profile-edit")).toBeOnTheScreen();
  });

  it("says so when nobody has that handle", async () => {
    failing(new ConnectError("no such user", Code.NotFound));
    await show(<ProfileScreen handle="nobody" />, once());
    expect(await screen.findByText(i18n.t("common:state.gone"))).toBeOnTheScreen();
    expect(screen.queryByTestId("profile-failed")).toBeNull();
  });
});

describe("the one button for every tie", () => {
  const t = (key: string) => i18n.t(key, { ns: "common" });
  it("has the web's words in every state", () => {
    expect([
      relationLabel(t, "friend", "none"),
      relationLabel(t, "friend", "none", true),
      relationLabel(t, "friend", "requested"),
      relationLabel(t, "friend", "active"),
      relationLabel(t, "follow", "none", true),
      relationLabel(t, "follow", "mutual"),
      relationLabel(t, "subscribe", "none"),
      relationLabel(t, "subscribe", "active"),
      relationLabel(t, "join", "none"),
      relationLabel(t, "join", "none", true),
      relationLabel(t, "join", "active"),
    ]).toEqual([
      "ともだちになる",
      "承認する",
      "申請中",
      "ともだち",
      "フォローバック",
      "相互フォロー",
      "登録",
      "登録済み",
      "参加",
      "参加を申請",
      "参加中",
    ]);
  });
});
