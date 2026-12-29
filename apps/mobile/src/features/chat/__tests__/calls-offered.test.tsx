import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { chat, create } from "@tokuly/api";
import { Text } from "react-native";
import { IconButton } from "#/components/icon-button";
import { api } from "#/lib/api";
import i18n from "#/lib/i18n";
import { said } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import { useFeature } from "../data";
import { MessageBubble } from "../message-bubble";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));

function CallButton() {
  const { has: calls, reading } = useFeature("callsEnabled");
  if (!calls) return null;
  return (
    <IconButton
      testID="call"
      label="call"
      hidden={reading}
      refused={calls === "unknown" ? "not known" : undefined}
      icon={<Text>☎</Text>}
      onPress={pressed}
    />
  );
}
const pressed = jest.fn();

it("a call button keeps its place, says why it waits, and works once the server has answered", async () => {
  let answer = () => Promise.reject<object>(new Error("no connection"));
  jest.mocked(api).mockReturnValue({
    service: () => ({ getCapabilities: () => answer() }),
  } as never);
  const queryClient = testQueryClient({ defaultOptions: { queries: { retry: false } } });
  await render(
    <QueryClientProvider client={queryClient}>
      <CallButton />
    </QueryClientProvider>,
  );
  await waitFor(() => expect(screen.getByTestId("call").props.accessibilityHint).toBe("not known"));
  await act(async () => fireEvent.press(screen.getByTestId("call")));
  expect(said).toHaveBeenCalledWith("not known");
  expect(pressed).not.toHaveBeenCalled();

  answer = async () => ({
    capabilities: create(chat.CapabilitiesSchema, { callsEnabled: true }),
  });
  await act(() => queryClient.refetchQueries());
  await waitFor(() => expect(screen.getByTestId("call").props.accessibilityHint).toBeUndefined());
  await act(async () => fireEvent.press(screen.getByTestId("call")));
  expect(pressed).toHaveBeenCalledTimes(1);
});

it("a call that is over keeps the way to call again while nobody knows whether there are calls", async () => {
  let answer = () => Promise.reject<object>(new Error("no connection"));
  jest.mocked(api).mockReturnValue({
    service: () => ({ getCapabilities: () => answer() }),
  } as never);
  const queryClient = testQueryClient({ defaultOptions: { queries: { retry: false } } });
  const card = (state: chat.CallState) => (
    <QueryClientProvider client={queryClient}>
      <MessageBubble
        message={create(chat.MessageSchema, {
          id: "m1",
          conversationId: "c1",
          kind: chat.MessageKind.CALL,
          call: { callId: "call-1", startedById: "me", state },
        })}
        myId="me"
        first
        last
        group={false}
        canCall
        canCallAgain
        menu={() => ({ actions: [] })}
        onReact={() => {}}
        onUnsent={() => {}}
      />
    </QueryClientProvider>
  );
  const { rerender } = await render(card(chat.CallState.ENDED));
  await act(async () => fireEvent.press(await screen.findByTestId("call-again")));
  expect(said).toHaveBeenLastCalledWith(i18n.t("chat:call.toast.unknown"));
  // One that runs says by itself that there are calls here.
  await rerender(card(chat.CallState.ACTIVE));
  expect(screen.getByTestId("call-join")).toBeOnTheScreen();

  answer = async () => ({
    capabilities: create(chat.CapabilitiesSchema, { callsEnabled: false }),
  });
  await rerender(card(chat.CallState.ENDED));
  await act(() => queryClient.refetchQueries());
  await waitFor(() => expect(screen.queryByTestId("call-again")).toBeNull());
});
