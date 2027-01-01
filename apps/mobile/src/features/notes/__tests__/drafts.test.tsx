import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { create, fromDate, notes } from "@tokuly/api";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useSessionStore } from "#/features/session/store";
import { api } from "#/lib/api";
import { testQueryClient } from "#/testing/query";
import { DraftsScreen } from "../drafts-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));

it("shows the drafts or only the scheduled ones, and posts or deletes one from its row", async () => {
  const drafts = [
    create(notes.DraftSchema, { id: "d1", content: { text: "あとで書く" } }),
    create(notes.DraftSchema, {
      id: "d2",
      content: { text: "あしたの朝" },
      scheduledAt: fromDate(new Date("2030-01-02T03:04:05Z")),
    }),
  ];
  const publishDraft = jest.fn(async () => ({ note: { id: "n1" } }));
  const deleteDraft = jest.fn(async () => ({}));
  const listDrafts = jest.fn(async ({ scheduledOnly }: { scheduledOnly: boolean }) => ({
    drafts: drafts.filter((draft) => !scheduledOnly || draft.scheduledAt),
  }));
  jest.mocked(api).mockReturnValue({
    service: () => ({ listDrafts, publishDraft, deleteDraft }),
  } as never);
  useSessionStore.setState({
    state: { status: "signedIn", sessionId: "s1", me: { user: { id: "u1" } } },
  } as never);
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 360, height: 800 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={testQueryClient()}>
        <DraftsScreen />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
  await fireEvent.press(await screen.findByTestId("draft-publish-d1"));
  await waitFor(() =>
    expect(publishDraft).toHaveBeenCalledWith(expect.objectContaining({ draftId: "d1" })),
  );
  await fireEvent.press(screen.getByTestId("drafts-show-scheduled"));
  await waitFor(() => expect(screen.queryByText("あとで書く")).toBeNull());
  expect(await screen.findByText("あしたの朝")).toBeOnTheScreen();
  await fireEvent.press(screen.getByTestId("draft-delete-d2"));
  await waitFor(() =>
    expect(deleteDraft).toHaveBeenCalledWith(expect.objectContaining({ draftId: "d2" })),
  );
});
