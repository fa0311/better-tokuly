import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react-native";
import { community, create } from "@tokuly/api";
import { router } from "expo-router";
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
  useLocalSearchParams: () => ({ member: "u2" }),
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
