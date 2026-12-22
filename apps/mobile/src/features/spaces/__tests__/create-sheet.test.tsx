import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { create, spaces, toMillis } from "@tokuly/api";
import { router } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useSessionStore } from "#/features/session/store";
import { api } from "#/lib/api";
import { testQueryClient } from "#/testing/query";
import { CreateSheet } from "../create-sheet";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("expo-router", () => ({ router: { push: jest.fn(), back: jest.fn() } }));
jest.mock("expo-crypto", () => ({ randomUUID: () => "nonce-1" }));
jest.mock("#/lib/realtime", () => ({
  realtime: () => ({
    onFrame: () => () => {},
    subscribe: () => ({ release: () => {} }),
    start: () => {},
  }),
}));
jest.mock("livekit-client", () => ({
  RoomEvent: new Proxy({}, { get: (_target, name) => String(name) }),
  DisconnectReason: {},
}));
jest.mock("#/lib/livekit", () => ({ openRoom: jest.fn(), closeRoom: jest.fn() }));
jest.mock("#/components/picker-sheet", () => ({ PickerSheet: () => null }));

it("plans a room for later with its tags and opens it", async () => {
  const sent: { title: string; tags: string[]; audience: number; scheduledAt?: object }[] = [];
  const service = {
    getSpacesConfig: async () => ({ config: { audioEnabled: true, maxScheduleDays: 7 } }),
    createSpace: async (request: (typeof sent)[number]) => {
      sent.push(request);
      return {
        space: create(spaces.SpaceSchema, { id: "s9", state: spaces.SpaceState.SCHEDULED }),
      };
    },
  };
  jest.mocked(api).mockReturnValue({ service: () => service } as never);
  useSessionStore.setState({
    state: { status: "signedIn", sessionId: "s1", me: {} } as never,
  });
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 390, height: 844 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={testQueryClient()}>
        <CreateSheet visible initialMode="later" onClose={() => {}} />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );

  expect(screen.getByTestId("spaces-create-day")).toBeTruthy();
  await fireEvent.changeText(screen.getByTestId("spaces-create-title"), "文化祭の作戦会議");
  await fireEvent.changeText(screen.getByTestId("spaces-create-tags"), "#文化祭 雑談");
  await fireEvent.press(screen.getByTestId("spaces-audience-public"));
  await fireEvent.press(screen.getByTestId("spaces-create-start"));

  await waitFor(() => expect(router.push).toHaveBeenCalledWith("/spaces/s9"));
  expect(sent).toHaveLength(1);
  expect(sent[0]).toMatchObject({
    title: "文化祭の作戦会議",
    tags: ["文化祭", "雑談"],
    audience: spaces.SpaceAudience.PUBLIC,
  });
  // The next full hour at least half an hour away, as suggested.
  const at = toMillis(sent[0]?.scheduledAt as never);
  expect(at).toBeGreaterThan(Date.now() + 29 * 60_000);
  expect(at % 3_600_000).toBe(0);
});
