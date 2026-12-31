import { act, render, screen } from "@testing-library/react-native";
import { Text } from "react-native";
import { coveredRows } from "../covered-rows";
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

it("is without a row that was deleted before it is drawn again", async () => {
  await render(list("きのう", "おととい"));
  await screen.findByText("きのう");
  await act(async () => tell(false));
  await screen.rerender(list("きょう", "おととい"));
  expect(screen.queryByText("きのう")).toBeNull();
  expect(screen.queryByText("きょう")).toBeNull();
  await act(async () => tell(true));
  expect(await screen.findByText("きょう")).toBeTruthy();
});

it("lets what is above the row being read wait, and nothing else", () => {
  const of = (was: string, first: number, now: string) =>
    coveredRows([...was], first, [...now], (row) => row).join("");
  expect(of("abcde", 2, "xabcde")).toBe("abcde");
  expect(of("abcde", 2, "xabce")).toBe("abce");
  expect(of("abcde", 2, "bcdef")).toBe("abcdef");
  // The one being read is gone: the next is in its place.
  expect(of("abcde", 2, "xabde")).toBe("abde");
  // One from below that came to the top is there once.
  expect(of("abcde", 2, "eabcd")).toBe("abcd");
  // One from above that went below stays where it was.
  expect(of("abcde", 2, "bcdea")).toBe("abcde");
  expect(of("abc", 2, "xab")).toBe("xab");
  // Changed, a row is the one of now.
  const row = (id: string, says: string) => ({ id, says });
  const now = [row("a", "new"), row("b", "new")];
  const was = [row("a", "old"), row("b", "old")];
  expect(coveredRows(was, 1, now, ({ id }) => id).map(({ says }) => says)).toEqual(["old", "new"]);
});

it("fills off the window while it has none", async () => {
  await render(list());
  await act(async () => tell(false));
  await screen.rerender(list("きのう"));
  expect(await screen.findByText("きのう")).toBeTruthy();
});
