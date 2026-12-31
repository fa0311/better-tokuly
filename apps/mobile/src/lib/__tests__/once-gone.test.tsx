import { QueryClient, QueryClientProvider, useQuery } from "@tanstack/react-query";
import { act, render, screen } from "@testing-library/react-native";
import { NavigationContext } from "expo-router/react-navigation";
import { useEffect } from "react";
import { Text } from "react-native";
import { useLeavesOnceGone } from "../once-gone";

/** What the page under has drawn. */
let drawn: string[] | undefined;
function PageUnder() {
  const { data } = useQuery<string[]>({ queryKey: ["rows"], enabled: false });
  useEffect(() => {
    drawn = data;
  }, [data]);
  return data?.map((row) => <Text key={row}>{row}</Text>);
}

let leaveIt: (go: () => void) => void;
function PageOfOne() {
  const { data } = useQuery<string | null>({ queryKey: ["one"], enabled: false });
  const { shown, leave } = useLeavesOnceGone(data ?? undefined);
  leaveIt = leave;
  return <Text>{shown ?? "nothing there"}</Text>;
}

/** Deletes the one thing from its page, and says what was drawn under it as that was left (`null`: it was not). */
async function deleted(inFront: boolean) {
  const queryClient = new QueryClient();
  queryClient.setQueryData(["rows"], ["kept", "row of it"]);
  queryClient.setQueryData(["one"], "the thing");
  await render(
    <NavigationContext value={{ isFocused: () => inFront } as never}>
      <QueryClientProvider client={queryClient}>
        <PageUnder />
        <PageOfOne />
      </QueryClientProvider>
    </NavigationContext>,
  );
  let under: string[] | undefined | null = null;
  await act(async () => {
    queryClient.setQueryData(["rows"], ["kept"]);
    queryClient.setQueryData(["one"], null);
    leaveIt(() => {
      under = drawn;
    });
    // Nothing goes in the task the thing was deleted in.
    expect(under).toBeNull();
  });
  await act(async () => new Promise((done) => setTimeout(done, 0)));
  queryClient.clear();
  return under;
}

test("the page of what is deleted stands, and is left once the page under is drawn without it", async () => {
  expect(await deleted(true)).toEqual(["kept"]);
  expect(screen.getByText("the thing")).toBeOnTheScreen();
});

test("under another page it stays, and says that the thing is gone", async () => {
  expect(await deleted(false)).toBeNull();
  expect(screen.getByText("nothing there")).toBeOnTheScreen();
});
