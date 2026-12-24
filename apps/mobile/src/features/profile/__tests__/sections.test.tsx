import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react-native";
import { type common, community, create, identity, spaces } from "@tokuly/api";
import { router } from "expo-router";
import type { ComponentType } from "react";
import communitySections from "#/features/community/profile";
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
  { kind: "school.exam", title: { ja: "テスト期間" }, text: { ja: "あと3日" }, order: 1 },
  { kind: "social.follow" },
];

async function show(sections: ProfileSection[], isFriend = true) {
  const asked: string[] = [];
  const answers: Record<string, unknown> = {
    listFriendsInRooms: create(spaces.ListFriendsInRoomsResponseSchema, {
      friends: [{ user: AOI, hangoutId: "h1", title: "いつメン", emoji: "🍜" }],
    }),
    listUserCommunities: create(community.ListUserCommunitiesResponseSchema, {
      communities: [{ id: "c1", handle: "ramen", name: "ラーメン部" }],
    }),
  };
  const service = new Proxy(
    {},
    {
      get: (_target, name) => async () => {
        asked.push(String(name));
        return answers[String(name)] ?? {};
      },
    },
  );
  jest.mocked(api).mockReturnValue({ service: () => service } as never);
  const profile = create(identity.ProfileSchema, { user: AOI, cards: CARDS });
  const [section] = sections;
  if (section?.slot !== "status" && section?.slot !== "card") throw new Error("no section");
  const Section: ComponentType<ProfileSectionProps> = section.Component;
  await render(
    <QueryClientProvider client={testQueryClient()}>
      <Section
        profile={profile}
        user={AOI as common.UserSummary}
        isSelf={false}
        isFriend={isFriend}
      />
    </QueryClientProvider>,
  );
  return asked;
}

it("leads to the room a friend is in, and asks about nobody else", async () => {
  await show(spacesSections);
  await fireEvent.press(await screen.findByTestId("profile-in-room"));
  expect(router.push).toHaveBeenLastCalledWith("/spaces/hangouts/h1");
  await screen.unmount();
  expect(await show(spacesSections, false)).toEqual([]);
});

it("says what school sent, with a cheer for who studies", async () => {
  await show(schoolSections);
  expect(screen.getByText("数学")).toBeOnTheScreen();
  expect(screen.getByText("テスト期間")).toBeOnTheScreen();
  expect(screen.getByTestId("cheer-aoi")).toBeOnTheScreen();
  // Studying alone: there is no room to come to.
  expect(screen.getByTestId("profile-school.studying")).toBeDisabled();
});

it("leads to the communities they show", async () => {
  await show(communitySections);
  await fireEvent.press(await screen.findByTestId("profile-community-ramen"));
  expect(router.push).toHaveBeenLastCalledWith("/g/ramen");
});
