import { render, screen } from "@testing-library/react-native";
import { Text } from "react-native";
import { FlashList } from "../list";
import { AnimatedScrollView, FlatList, ScrollView } from "../scroll-view";

const row = () => <Text>row</Text>;

it.each([
  ["a view", <ScrollView key="view" testID="scrolls" />],
  ["a row", <ScrollView key="row" horizontal testID="scrolls" />],
  ["an animated view", <AnimatedScrollView key="animated" testID="scrolls" />],
  ["a list", <FlatList key="list" testID="scrolls" data={[1]} renderItem={row} />],
  ["a long list", <FlashList key="long" testID="scrolls" data={[1]} renderItem={row} />],
])("%s that scrolls lets a tap through while the keyboard is up", async (_, scrolls) => {
  await render(scrolls);
  expect(screen.getByTestId("scrolls").props.keyboardShouldPersistTaps).toBe("handled");
});
