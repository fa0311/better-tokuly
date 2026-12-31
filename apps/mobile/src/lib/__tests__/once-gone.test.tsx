import { QueryClient, QueryClientProvider, useQuery } from "@tanstack/react-query";
import { act, render, screen } from "@testing-library/react-native";
import { NavigationContext } from "expo-router/react-navigation";
import { Text } from "react-native";
import { onceGone, useLeavesOnceGone } from "../once-gone";

function Rows() {
  const { data } = useQuery<string[]>({ queryKey: ["rows"], enabled: false });
  return data?.map((row) => <Text key={row}>{row}</Text>);
}

test("a page is left once the list under it is drawn without what was deleted", async () => {
  const queryClient = new QueryClient();
  queryClient.setQueryData(["rows"], ["kept", "deleted"]);
  await render(
    <QueryClientProvider client={queryClient}>
      <Rows />
    </QueryClientProvider>,
  );
  expect(screen.getByText("deleted")).toBeOnTheScreen();

  let stood: unknown = "not left";
  await act(async () => {
    queryClient.setQueryData(["rows"], ["kept"]);
    await new Promise<void>((left) =>
      onceGone(() => {
        stood = screen.queryByText("deleted");
        left();
      }),
    );
  });
  expect(stood).toBeNull();
  expect(screen.getByText("kept")).toBeOnTheScreen();
  queryClient.clear();
});

let leaveIt: (go: () => void) => void;
function OnePage() {
  const { data } = useQuery<string | null>({ queryKey: ["one"], enabled: false });
  const { shown, leave } = useLeavesOnceGone(data ?? undefined);
  leaveIt = leave;
  return <Text>{shown ?? "gone"}</Text>;
}

test.each([
  { page: "in front", inFront: true, stands: "the thing", left: 1 },
  { page: "under another", inFront: false, stands: "gone", left: 0 },
])("the page $page of what is deleted shows $stands", async ({ inFront, stands, left }) => {
  const queryClient = new QueryClient();
  queryClient.setQueryData(["one"], "the thing");
  await render(
    <NavigationContext value={{ isFocused: () => inFront } as never}>
      <QueryClientProvider client={queryClient}>
        <OnePage />
      </QueryClientProvider>
    </NavigationContext>,
  );
  const go = jest.fn();
  await act(async () => {
    queryClient.setQueryData(["one"], null);
    leaveIt(go);
    await new Promise<void>((done) => onceGone(done));
  });
  expect(go).toHaveBeenCalledTimes(left);
  expect(screen.getByText(stands)).toBeOnTheScreen();
  queryClient.clear();
});
