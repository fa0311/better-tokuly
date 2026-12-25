import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { chat, create } from "@tokuly/api";
import { Text } from "react-native";
import { IconButton } from "#/components/icon-button";
import { api } from "#/lib/api";
import { said } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import { useCalls } from "../data";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));

function CallButton() {
  const { calls, reading } = useCalls();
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
