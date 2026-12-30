import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { video } from "@tokuly/api";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useSessionStore } from "#/features/session/store";
import { api } from "#/lib/api";
import { testQueryClient } from "#/testing/query";
import { SubscribeButton } from "../subscribe-button";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));

it("ticks another notification level at the tap, and the old one again when it is refused", async () => {
  let refuse: (error: Error) => void = () => {};
  const subscribe = jest.fn(
    () =>
      new Promise((_, reject) => {
        refuse = reject;
      }),
  );
  jest.mocked(api).mockReturnValue({ service: () => ({ subscribe }) } as never);
  useSessionStore.setState({
    state: { status: "signedIn", sessionId: "s", me: { user: { id: "me" } } as never },
  });
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 320, height: 640 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={testQueryClient()}>
        <SubscribeButton
          channel={{ id: "c1", name: "うみ", version: 1n }}
          subscribed
          notificationLevel={video.NotificationLevel.PERSONALIZED}
        />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
  const open = () => act(() => fireEvent.press(screen.getByTestId("video-subscribed")));
  await open();
  await act(() => fireEvent.press(screen.getByTestId("sheet-level-all")));
  await open();
  await waitFor(() => expect(screen.getByTestId("sheet-level-all")).toHaveTextContent(/✓/));
  expect(screen.getByTestId("sheet-level-personalized")).not.toHaveTextContent(/✓/);
  await act(async () => refuse(new Error("no")));
  await waitFor(() =>
    expect(screen.getByTestId("sheet-level-personalized")).toHaveTextContent(/✓/),
  );
});
