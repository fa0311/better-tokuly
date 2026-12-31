import { render, screen, within } from "@testing-library/react-native";
import type { ReactElement } from "react";
import { Text, TextInput } from "react-native";
import { KeyboardAvoidingView, KeyboardAwareScrollView, KeyboardFormWithBar } from "../keyboard";
import { FlashList } from "../list";
import { FormScrollView } from "../reveal";
import { AnimatedScrollView, FlatList, ScrollView } from "../scroll-view";

// Android ends the typing in a view that gets no height, however tall the keyboard is.
const LEAST = { minHeight: 1 };
const field = <TextInput testID="field" />;
const bar = <Text testID="bar">bar</Text>;

it("leaves what the keyboard covers a height, and squeezes it for no bar", async () => {
  await render(
    <KeyboardAvoidingView className="flex-1" bar={bar}>
      {field}
    </KeyboardAvoidingView>,
  );
  const room = screen.getByTestId("keyboard-room");
  expect(room).toHaveStyle(LEAST);
  expect(within(room).getByTestId("field")).toBeTruthy();
  expect(within(room).queryByTestId("bar")).toBeNull();
  expect(screen.getByTestId("bar")).toBeTruthy();
});

it("gives a form over a bar the same room", async () => {
  await render(<KeyboardFormWithBar bar={bar}>{field}</KeyboardFormWithBar>);
  const room = screen.getByTestId("keyboard-room");
  expect(room).toHaveStyle(LEAST);
  expect(within(room).queryByTestId("bar")).toBeNull();
});

const row = { data: ["a"], renderItem: () => field, keyExtractor: (item: string) => item };
it.each<[string, ReactElement]>([
  ["ScrollView", <ScrollView key="1" testID="scroller" />],
  ["AnimatedScrollView", <AnimatedScrollView key="2" testID="scroller" />],
  ["FlatList", <FlatList key="3" testID="scroller" {...row} />],
  ["FlashList", <FlashList key="4" testID="scroller" {...row} />],
  ["KeyboardAwareScrollView", <KeyboardAwareScrollView key="5" testID="scroller" />],
  ["FormScrollView", <FormScrollView key="6" testID="scroller" footer={bar} />],
])("keeps a height in the kit's %s", async (name, scroller) => {
  await render(scroller);
  const scrolls = screen.getByTestId("scroller");
  // What scrolls in a `FlashList` fills a view round it, which has the list's style.
  expect(name === "FlashList" ? scrolls.parent : scrolls).toHaveStyle(LEAST);
});
