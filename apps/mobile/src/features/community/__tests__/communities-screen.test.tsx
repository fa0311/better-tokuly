import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, within } from "@testing-library/react-native";
import { community, create } from "@tokuly/api";
import { router, useLocalSearchParams } from "expo-router";
import { api } from "#/lib/api";
import { screenFor } from "#/seams/links";
import { testQueryClient } from "#/testing/query";
import { CommunitiesScreen } from "../communities-screen";

jest.mock("#/lib/api", () => ({
  api: jest.fn(),
  apiWith: jest.fn(),
  authClient: jest.fn(),
  profileClient: () => ({
    getProfile: async () => ({
      profile: { user: { id: "u2", handle: "aoi", displayName: "あおい" } },
    }),
  }),
}));
jest.mock("expo-router", () => ({
  router: { push: jest.fn(), setParams: jest.fn() },
  Stack: { Screen: () => null },
  useLocalSearchParams: jest.fn(() => ({ member: "u2" })),
}));

it("shows the communities of the person its address names, and leads back to one's own", async () => {
  const asked: string[] = [];
  jest.mocked(api).mockReturnValue({
    service: () => ({
      listUserCommunities: async ({ userId }: { userId: string }) => {
        asked.push(userId);
        return {
          communities: [
            create(community.CommunitySchema, { id: "c1", handle: "neko", name: "ねこ部" }),
          ],
        };
      },
    }),
  } as never);
  // Where the card of a profile leads, as the app opens it.
  expect(screenFor("/communities?member=u2")).toBe("/communities?member=u2");
  await render(
    <QueryClientProvider client={testQueryClient()}>
      <CommunitiesScreen />
    </QueryClientProvider>,
  );
  expect(await screen.findByText("あおい さんが参加中のコミュニティ")).toBeOnTheScreen();
  await fireEvent.press(await screen.findByTestId("community-neko"));
  expect(router.push).toHaveBeenCalledWith("/g/neko");
  expect(asked).toEqual(["u2"]);
  await fireEvent.press(screen.getByTestId("person-filter-clear"));
  expect(router.setParams).toHaveBeenCalledWith({ member: undefined });
});

it("reads the directory in the order and with the tag chosen", async () => {
  jest.mocked(useLocalSearchParams).mockReturnValue({ tab: "discover" });
  const asked: { sort: community.DirectorySort; tag: string }[] = [];
  const none = async () => ({ communities: [], items: [] });
  jest.mocked(api).mockReturnValue({
    service: () => ({
      listDirectory: async ({ sort, tag }: (typeof asked)[number]) => {
        asked.push({ sort, tag });
        return { communities: [] };
      },
      listPopularTags: async () => ({ tags: [{ tag: "ゲーム" }] }),
      listTrending: none,
      listFriendsCommunities: none,
      listSchoolCommunities: none,
      listMyCommunities: none,
      listMyEvents: async () => ({ events: [] }),
      listFollowedThreads: async () => ({ threads: [] }),
    }),
  } as never);
  await render(
    <QueryClientProvider client={testQueryClient()}>
      <CommunitiesScreen />
    </QueryClientProvider>,
  );
  await fireEvent.press(await screen.findByTestId("communities-sort-new"));
  await fireEvent.press(await screen.findByTestId("tag-ゲーム"));
  await screen.findByText("見つかったコミュニティ");
  expect(asked).toContainEqual({ sort: community.DirectorySort.NEW, tag: "" });
  expect(asked.at(-1)).toEqual({ sort: community.DirectorySort.NEW, tag: "ゲーム" });
});

it("says of what it finds what it is about and who is in, and reads it all again when pulled", async () => {
  jest.mocked(useLocalSearchParams).mockReturnValue({ tab: "discover" });
  const photo = create(community.CommunitySchema, {
    id: "c2",
    handle: "photo",
    name: "写真部",
    description: "撮った写真を見せあう場所",
    visibility: community.CommunityVisibility.RESTRICTED,
    viewer: { status: community.MembershipStatus.MEMBER },
  });
  const listTrending = jest.fn(async () => ({ communities: [] }));
  const listDirectory = jest.fn(async () => ({ communities: [photo] }));
  jest.mocked(api).mockReturnValue({
    service: () => ({
      listDirectory,
      listPopularTags: async () => ({ tags: [] }),
      listTrending,
      listFriendsCommunities: async () => ({
        communities: [{ community: photo, friends: [{ id: "u3", handle: "mio" }], friendCount: 3 }],
      }),
      listSchoolCommunities: async () => ({ communities: [] }),
      listMyCommunities: async () => ({ communities: [], requested: [] }),
      listFollowedThreads: async () => ({ threads: [] }),
    }),
  } as never);
  await render(
    <QueryClientProvider client={testQueryClient()}>
      <CommunitiesScreen />
    </QueryClientProvider>,
  );
  const row = within(await screen.findByTestId("community-photo"));
  expect(row.getByText("撮った写真を見せあう場所")).toBeOnTheScreen();
  expect(row.getByText("参加中")).toBeOnTheScreen();
  expect(row.getByText("承認制")).toBeOnTheScreen();

  await act(() => screen.getByTestId("community-directory").props.refreshControl.props.refresh());
  expect(listDirectory).toHaveBeenCalledTimes(2);
  expect(listTrending).toHaveBeenCalledTimes(2);
});
