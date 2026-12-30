import { type QueryClient, QueryClientProvider, useQuery } from "@tanstack/react-query";
import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { Text } from "react-native";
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
const settle = (what: () => void) =>
  act(async () => {
    what();
    await new Promise((done) => setTimeout(done));
  });
const button = () => screen.getByTestId("it-retry");
const busy = () => button().props.accessibilityState.busy;

describe("the button for another try", () => {
  it("stays, busy, from the press to the answer, and a second press joins", async () => {
    await open();
    await settle(() => calls[0]?.fail(new Error("no")));
    expect(busy()).toBe(false);

    await settle(() => fireEvent.press(button()));
    expect(busy()).toBe(true);
    expect(button().props.accessibilityState.disabled).toBe(false);
    await settle(() => fireEvent.press(button()));
    expect(calls).toHaveLength(2);

    await settle(() => calls[1]?.fail(new Error("still not")));
    expect(busy()).toBe(false);

    await settle(() => fireEvent.press(button()));
    await settle(() => calls[2]?.answer("here"));
    expect(screen.getByText("here")).toBeTruthy();
    expect(screen.queryByTestId("it-retry")).toBeNull();
  });

  it("stays when the page reads again by itself, and a press joins that", async () => {
    await open();
    await settle(() => calls[0]?.fail(new Error("no")));
    await settle(() => void client.invalidateQueries());
    expect(busy()).toBe(true);
    await settle(() => fireEvent.press(button()));
    expect(calls).toHaveLength(2);
    await settle(() => calls[1]?.answer("here"));
    expect(screen.getByText("here")).toBeTruthy();
  });
});
