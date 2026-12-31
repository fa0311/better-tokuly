import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { NavigationContext, NavigationRouteContext } from "expo-router/react-navigation";
import type { ComponentProps, ReactNode } from "react";
import { Pressable, Text, View } from "react-native";
import { DecisionPlace, useDecided } from "../decided";
import { CurrentPage } from "../tabs";

const onRow = jest.fn();
let press: (row: string) => void = () => {};

/** A list of `now`; `press` is the button of a row as it was drawn last. */
function List({ now }: { now: string }) {
  const asked = useDecided([...now], (row) => row);
  press = (row) => asked.decide(row, `said ${row}`);
  return asked.rows.map((row) => (
    <Pressable key={row} testID={`row-${row}`} onPress={onRow}>
      <DecisionPlace said={asked.saidOf(row)}>
        <Text>{`button ${row}`}</Text>
      </DecisionPlace>
    </Pressable>
  ));
}

const rows = () =>
  screen
    .getAllByTestId(/^row-/)
    .map((row) => row.props.testID.slice(4))
    .join("");
const decide = (row: string) => act(async () => press(row));

it("keeps what was decided in its place, with the words where the button was", async () => {
  await render(<List now="abc" />);
  await decide("a");
  await screen.rerender(<List now="bc" />);
  expect(rows()).toBe("abc");
  expect(screen.getByTestId("decided")).toHaveTextContent(/said a/);
  // The button is there for its room alone.
  expect(screen.queryByText("button a")).toBeNull();
  expect(screen.getByText("button b")).toBeOnTheScreen();
});

it("takes the second of two taps itself", async () => {
  await render(<List now="ab" />);
  await decide("a");
  expect(screen.getByTestId("decided").props.onStartShouldSetResponder()).toBe(true);
  await fireEvent.press(screen.getByText("button b"));
  expect(onRow).toHaveBeenCalledTimes(1);
});

it("begins without them once another page of the tabs was looked at", async () => {
  const page = (now: string, seen: boolean) => (
    <CurrentPage.Provider value={seen}>
      <List now={now} />
    </CurrentPage.Provider>
  );
  await render(page("ab", true));
  await decide("a");
  await screen.rerender(page("b", true));
  expect(rows()).toBe("ab");
  await screen.rerender(page("b", false));
  expect(rows()).toBe("b");
});

/** A list on a screen of a navigator, which `blur` leaves for its route at `index`. */
async function onScreen(actions: object) {
  // As the router has it for a state that a link made: it does not say of what kind it is.
  const state = { index: 0, routes: [{ key: "chats" }, { key: "map" }] };
  let left = () => {};
  const navigation = {
    ...actions,
    getState: () => state,
    addListener: (_: string, listener: () => void) => {
      left = listener;
      return () => {};
    },
  } as unknown as NonNullable<ComponentProps<typeof NavigationContext>["value"]>;
  const screenOf = (children: ReactNode) => (
    <NavigationContext value={navigation}>
      <NavigationRouteContext value={{ key: "chats", name: "chats" }}>
        <View>{children}</View>
      </NavigationRouteContext>
    </NavigationContext>
  );
  await render(screenOf(<List now="ab" />));
  await decide("a");
  await screen.rerender(screenOf(<List now="b" />));
  return (index: number) =>
    act(async () => {
      state.index = index;
      left();
    });
}

it("keeps them under a page over the tabs, and not once another tab was looked at", async () => {
  const blur = await onScreen({ jumpTo: () => {} });
  await blur(0);
  expect(rows()).toBe("ab");
  await blur(1);
  expect(rows()).toBe("b");
});

it("keeps them on a page that another one came over", async () => {
  const blur = await onScreen({ push: () => {} });
  await blur(1);
  expect(rows()).toBe("ab");
});
