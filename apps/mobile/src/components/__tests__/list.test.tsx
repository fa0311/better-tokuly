import { act, render, screen, waitFor } from "@testing-library/react-native";
import { NavigationContext } from "expo-router/react-navigation";
import { Text } from "react-native";
import { FlashList } from "../list";

const heard: Record<string, () => void> = {};
const navigation = {
  isFocused: () => true,
  addListener: (event: string, listener: () => void) => {
    heard[event] = listener;
    return () => delete heard[event];
  },
};
const list = (...rows: string[]) => (
  <NavigationContext.Provider value={navigation as never}>
    <FlashList
      data={rows}
      keyExtractor={(row) => row}
      renderItem={({ item }) => <Text>{item}</Text>}
    />
  </NavigationContext.Provider>
);

it("keeps its rows under another page, and takes the new ones once it is back", async () => {
  await render(list("きのう"));
  await screen.findByText("きのう");
  await act(async () => heard.blur?.());
  await screen.rerender(list("きょう", "きのう"));
  expect(screen.queryByText("きょう")).toBeNull();
  await act(async () => heard.focus?.());
  await waitFor(() => expect(screen.getByText("きょう")).toBeTruthy());
});

it("fills under another page while it has none", async () => {
  await render(list());
  await act(async () => heard.blur?.());
  await screen.rerender(list("きのう"));
  expect(await screen.findByText("きのう")).toBeTruthy();
});
