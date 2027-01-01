import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react-native";
import { create, notes } from "@tokuly/api";
import { storyKeys } from "@tokuly/core/stories";
import { router } from "expo-router";
import { Text } from "react-native";
import { testQueryClient } from "#/testing/query";
import { StoryRing } from "../tray";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("expo-router", () => ({ router: { push: jest.fn() }, useIsFocused: () => true }));

const show = (viewed: boolean[]) => {
  const queryClient = testQueryClient();
  queryClient.setQueryData(
    storyKeys.user("aoi"),
    viewed.map((viewed, at) => create(notes.StorySchema, { id: `${at}`, viewed })),
  );
  return render(
    <QueryClientProvider client={queryClient}>
      <StoryRing user={{ id: "aoi", displayName: "あおい" } as never}>
        <Text>face</Text>
      </StoryRing>
    </QueryClientProvider>,
  );
};

beforeEach(() => jest.clearAllMocks());

test("a face with stories plays them, and only that person's", async () => {
  await show([true, false]);
  expect(screen.getByTestId("story-ring-unseen")).toBeTruthy();
  await fireEvent.press(screen.getByRole("button", { name: /あおい/ }));
  expect(router.push).toHaveBeenCalledWith({
    pathname: "/stories/of/[userId]",
    params: { userId: "aoi", alone: "1" },
  });
});

test("a face without stories is only a face", async () => {
  await show([]);
  expect(screen.getByText("face")).toBeOnTheScreen();
  expect(screen.queryByRole("button")).toBeNull();
  expect(screen.queryByTestId("story-ring-seen")).toBeNull();
});
