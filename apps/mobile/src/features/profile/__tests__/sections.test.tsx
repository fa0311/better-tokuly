import { notifyManager, QueryClientProvider, useQueryClient } from "@tanstack/react-query";
import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { ask, type common, community, create, identity, social, spaces } from "@tokuly/api";
import { router } from "expo-router";
import { type ComponentType, useSyncExternalStore } from "react";
import { Text } from "react-native";
import askSections from "#/features/ask/profile";
import communitySections from "#/features/community/profile";
import emojiSections from "#/features/emoji/profile";
import friendsSections from "#/features/friends/profile";
import schoolSections from "#/features/school/profile";
import spacesSections from "#/features/spaces/profile";
import { api } from "#/lib/api";
import type { ProfileSection, ProfileSectionProps } from "#/seams/profile";
import { testQueryClient } from "#/testing/query";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));

const AOI = { id: "aoi", handle: "aoi", displayName: "あおい" };
const CARDS = [
  {
    kind: "school.studying",
    title: { ja: "勉強中", en: "Studying" },
    text: { ja: "数学", en: "Maths" },
    path: "/school/rooms/r1",
  },
  { kind: "school.now", title: { ja: "授業中" }, text: { ja: "2限 数学" }, order: 1 },
  { kind: "social.follow" },
  { kind: "community.memberships", text: { ja: "ラーメン部 ほか1件" } },
  {
    kind: "emoji.author",
    title: { ja: "作った絵文字" },
    text: { ja: "2個" },
    data: { count: "2", newest: ":neko: :inu:" },
  },
];

/** The reads that fail, until the test says the connection is back. */
let refused: string[] = [];
let client = testQueryClient();
beforeEach(() => {
  refused = [];
});
/** Says how the part's read stands. The query tells it together with the part, so both are drawn by then. */
function ReadStands() {
  const cache = useQueryClient().getQueryCache();
  const stands = useSyncExternalStore(
    (told) => cache.subscribe(notifyManager.batchCalls(told)),
    () =>
      cache
        .getAll()
        .map((query) => query.state.status)
        .join(),
  );
  return <Text>{`read: ${stands}`}</Text>;
}
const readFailed = () => screen.findByText("read: error");
const comeBack = async () => {
  refused = [];
  await act(() => client.refetchQueries());
  await screen.findByText("read: success");
};

async function show(sections: ProfileSection[], isFriend = true) {
  const asked: string[] = [];
  const answers: Record<string, unknown> = {
    listTogether: create(spaces.ListTogetherResponseSchema, {
      places: [
        {
          kind: spaces.TogetherKind.HANGOUT,
          id: "h1",
          title: "いつメン",
          emoji: "🍜",
          people: [{ user: AOI, friend: true }],
        },
      ],
    }),
    listUserCommunities: create(community.ListUserCommunitiesResponseSchema, {
      communities: [{ id: "c1", handle: "ramen", name: "ラーメン部" }],
    }),
    getBox: create(ask.GetBoxResponseSchema, { box: { open: true } }),
    getFollowSummary: create(social.GetFollowSummaryResponseSchema, {
      summary: {
        userId: "aoi",
        relation: { followsYou: true },
        knownFollowers: [{ id: "ren", handle: "ren", displayName: "れん" }],
        knownFollowerCount: 1,
      },
    }),
  };
  const service = new Proxy(
    {},
    {
      get: (_target, name) => async () => {
        asked.push(String(name));
        if (refused.includes(String(name))) throw new Error("offline");
        return answers[String(name)] ?? {};
      },
    },
  );
  jest.mocked(api).mockReturnValue({ service: () => service } as never);
  const profile = create(identity.ProfileSchema, { user: AOI, cards: CARDS });
  const [section] = sections;
  if (section?.slot !== "status" && section?.slot !== "card" && section?.slot !== "link")
    throw new Error("no section");
  const Section: ComponentType<ProfileSectionProps> = section.Component;
  client = testQueryClient({ defaultOptions: { queries: { retry: false } } });
  await render(
    <QueryClientProvider client={client}>
      <Section
        profile={profile}
        user={AOI as common.UserSummary}
        isSelf={false}
        isFriend={isFriend}
      />
      <ReadStands />
    </QueryClientProvider>,
  );
  return asked;
}

it("leads to the room a friend is in, and asks about nobody else", async () => {
  await show(spacesSections);
  await fireEvent.press(await screen.findByTestId("profile-in-room"));
  expect(router.push).toHaveBeenLastCalledWith("/chat/h1/info");
  await screen.unmount();
  expect(await show(spacesSections, false)).toEqual([]);
});

it("says what school sent, with a cheer for who studies", async () => {
  await show(schoolSections);
  expect(screen.getByText("数学")).toBeOnTheScreen();
  expect(screen.getByText("授業中")).toBeOnTheScreen();
  expect(screen.getByTestId("cheer-aoi")).toBeOnTheScreen();
  // Studying alone: there is no room to come to.
  expect(screen.getByTestId("profile-school.studying")).toBeDisabled();
});

it("leads to the communities they show", async () => {
  await show(communitySections);
  await fireEvent.press(await screen.findByTestId("profile-community-ramen"));
  expect(router.push).toHaveBeenLastCalledWith("/g/ramen");
  await fireEvent.press(screen.getByTestId("profile-communities-all"));
  expect(router.push).toHaveBeenLastCalledWith("/communities?member=aoi");
});

it("names a few of the communities when the row did not arrive, and still leads to them", async () => {
  refused = ["listUserCommunities"];
  await show(communitySections);
  expect(await screen.findByText("ラーメン部 ほか1件")).toBeOnTheScreen();
  expect(screen.getByTestId("profile-communities-all")).toBeOnTheScreen();
  // The row that comes after all is for the next time: it would push the tabs down.
  await comeBack();
  expect(screen.getByText("ラーメン部 ほか1件")).toBeOnTheScreen();
  expect(screen.queryByTestId("profile-community-ramen")).toBeNull();
});

it("counts the emoji they made and leads to them, asking for nothing", async () => {
  const asked = await show(emojiSections);
  expect(screen.getByText("2個")).toBeOnTheScreen();
  await fireEvent.press(screen.getByTestId("profile-emoji"));
  expect(router.push).toHaveBeenLastCalledWith("/emoji?author=aoi");
  expect(asked).not.toContain("listUserCommunities");
});

it.each([
  ["the room a friend is in", spacesSections, "listTogether", "profile-in-room"],
  ["the question box", askSections, "getBox", "profile-ask"],
  ["who follows them", friendsSections, "getFollowSummary", "profile-known-followers"],
])(
  "leaves %s out once its read failed, also when it is answered after all",
  async (_name, sections, read, testID) => {
    await show(sections);
    expect(await screen.findByTestId(testID)).toBeOnTheScreen();
    await screen.unmount();
    refused = [read];
    await show(sections);
    await readFailed();
    expect(screen.queryByTestId(testID)).toBeNull();
    await comeBack();
    expect(screen.queryByTestId(testID)).toBeNull();
  },
);
