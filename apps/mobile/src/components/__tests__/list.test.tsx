import { act, render, screen } from "@testing-library/react-native";
import { Text } from "react-native";
import { FlashList } from "../list";

let tell: (drawn: boolean) => void;
jest.mock("#/platform/drawn", () => ({
  Drawn: ({ onChange }: { onChange: (drawn: boolean) => void }) => {
    tell = onChange;
    return null;
  },
}));

const list = (...rows: string[]) => (
  <FlashList
    data={rows}
    keyExtractor={(row) => row}
    renderItem={({ item }) => <Text>{item}</Text>}
  />
);

it("keeps its rows while it is off the window, and takes the new ones once it is drawn again", async () => {
  await render(list("きのう"));
  await screen.findByText("きのう");
  await act(async () => tell(false));
  await screen.rerender(list("きょう", "きのう"));
  expect(screen.queryByText("きょう")).toBeNull();
  await act(async () => tell(true));
  expect(await screen.findByText("きょう")).toBeTruthy();
});

it("fills off the window while it has none", async () => {
  await render(list());
  await act(async () => tell(false));
  await screen.rerender(list("きのう"));
  expect(await screen.findByText("きのう")).toBeTruthy();
});
