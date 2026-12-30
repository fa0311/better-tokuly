import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { create, notes } from "@tokuly/api";
import { storyKeys } from "@tokuly/core/stories";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { forgetEmojiUses } from "#/features/emoji/data";
import { useSessionStore } from "#/features/session/store";
import { api } from "#/lib/api";
import { said } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import { StoryReactions } from "../reactions";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));

// A pick is reported as used a moment later: not after the test.
afterEach(forgetEmojiUses);

it("lights an emoji on the map's card at the tap, and puts it out when it is refused", async () => {
  let refuse: (error: Error) => void = () => {};
  const story = create(notes.StorySchema, { id: "s1", owner: { id: "friend" } });
  jest.mocked(api).mockReturnValue({
    service: () => ({
      getStory: async () => ({ story }),
      getDeck: async () => ({ items: [{ emoji: "🍣" }] }),
      listRecentEmoji: async () => ({ items: [] }),
      reactToStory: () =>
        new Promise((_, reject) => {
          refuse = reject;
        }),
    }),
  } as never);
  useSessionStore.setState({
    state: { status: "signedIn", sessionId: "s", me: { user: { id: "me" } } as never },
  });
  const queryClient = testQueryClient();
  queryClient.setQueryData(storyKeys.story("s1"), story);
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 320, height: 640 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={queryClient}>
        <StoryReactions storyId="s1" />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
  const sushi = await screen.findByTestId("react-🍣");
  expect(sushi).not.toBeSelected();
  await act(() => fireEvent.press(sushi));
  await waitFor(() => expect(screen.getByTestId("react-🍣")).toBeSelected());
  expect(said).not.toHaveBeenCalled();
  await act(async () => refuse(new Error("no")));
  await waitFor(() => expect(screen.getByTestId("react-🍣")).not.toBeSelected());
  expect(said).toHaveBeenCalledTimes(1);
});
