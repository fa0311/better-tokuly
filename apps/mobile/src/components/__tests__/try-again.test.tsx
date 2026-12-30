import { type QueryClient, QueryClientProvider, useQuery } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { Code, ConnectError } from "@tokuly/api";
import { Text } from "react-native";
import { createQueryClient } from "#/lib/query";
import { testQueryClient } from "#/testing/query";
import { NotRead, notRead } from "../page";

const calls: { answer(value: string): void; fail(error: Error): void }[] = [];
let client: QueryClient;
beforeEach(() => {
  calls.length = 0;
  client = testQueryClient();
});
afterEach(() => client.clear());

function Screen() {
  const query = useQuery({
    queryKey: ["it"],
    queryFn: () =>
      new Promise<string>((answer, fail) => {
        calls.push({ answer, fail });
      }),
    retry: false,
  });
  if (notRead(query)) return <NotRead query={query} testID="it" />;
  return <Text>{query.data}</Text>;
}
const open = () =>
  render(
    <QueryClientProvider client={client}>
      <Screen />
    </QueryClientProvider>,
  );
const settle = (what: () => void) => act(async () => what());
const button = () => screen.getByTestId("it-retry");
const isBusy = (busy: boolean) =>
  waitFor(() => expect(button().props.accessibilityState).toEqual({ busy, disabled: false }));

describe("the button for another try", () => {
  it("stays, busy, from the press to the answer, and a second press joins", async () => {
    await open();
    await settle(() => calls[0]?.fail(new Error("no")));
    await isBusy(false);

    await settle(() => fireEvent.press(button()));
    await isBusy(true);
    await settle(() => fireEvent.press(button()));
    expect(calls).toHaveLength(2);

    await settle(() => calls[1]?.fail(new Error("still not")));
    await isBusy(false);

    await settle(() => fireEvent.press(button()));
    await settle(() => calls[2]?.answer("here"));
    expect(await screen.findByText("here")).toBeTruthy();
    expect(screen.queryByTestId("it-retry")).toBeNull();
  });

  it("stays when the page reads again by itself, and a press joins that", async () => {
    await open();
    await settle(() => calls[0]?.fail(new Error("no")));
    await isBusy(false);
    await settle(() => void client.invalidateQueries());
    await isBusy(true);
    await settle(() => fireEvent.press(button()));
    expect(calls).toHaveLength(2);
    await settle(() => calls[1]?.answer("here"));
    expect(await screen.findByText("here")).toBeTruthy();
  });

  it("is busy for as long as a read may take, and then says the next error", async () => {
    // The app's own client: it gives up a read nobody answers.
    client = createQueryClient();
    client.setDefaultOptions({
      queries: { ...client.getDefaultOptions().queries, gcTime: Infinity },
    });
    await open();
    await settle(() => calls[0]?.fail(new ConnectError("no", Code.InvalidArgument)));
    await isBusy(false);
    const words = () => screen.getByRole("alert").props.children;
    const before = words();
    jest.useFakeTimers();
    try {
      await settle(() => fireEvent.press(button()));
      await act(() => jest.advanceTimersByTimeAsync(29_900));
      expect(button().props.accessibilityState).toEqual({ busy: true, disabled: false });
      expect(words()).toEqual(before);
      await act(() => jest.advanceTimersByTimeAsync(200));
      expect(button().props.accessibilityState).toEqual({ busy: false, disabled: false });
      expect(words()).not.toEqual(before);
      expect(calls).toHaveLength(2);
    } finally {
      jest.useRealTimers();
    }
  });
});
