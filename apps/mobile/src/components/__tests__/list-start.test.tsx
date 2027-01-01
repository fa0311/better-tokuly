import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { useState } from "react";
import { Text } from "react-native";
import { FlashList } from "../list";

// Every row is 100 high, in a window of 900.
jest.mock("@shopify/flash-list/dist/recyclerview/utils/measureLayout", () => {
  const box = (width: number, height: number) => () => ({ x: 0, y: 0, width, height });
  return {
    ...jest.requireActual("@shopify/flash-list/dist/recyclerview/utils/measureLayout"),
    measureParentSize: box(400, 900),
    measureFirstChildLayout: box(400, 900),
    measureItemLayout: box(400, 100),
  };
});

const OLD = Array.from({ length: 40 }, (_, at) => `row ${at}`);

/** A list as the notices', the comments' and the notes' are: where it begins, what comes on top shows there. */
function Rows({ rows }: { rows: string[] }) {
  const [atStart, setAtStart] = useState(true);
  return (
    <FlashList
      testID="list"
      data={rows}
      keyExtractor={(row) => row}
      maintainVisibleContentPosition={{ disabled: atStart }}
      onScroll={({ nativeEvent }) => setAtStart(nativeEvent.contentOffset.y <= 0)}
      renderItem={({ item }) => <Text>{item}</Text>}
    />
  );
}

const scrollTo = async (y: number) => {
  await act(async () =>
    fireEvent.scroll(screen.getByTestId("list"), {
      nativeEvent: {
        contentOffset: { x: 0, y },
        contentSize: { width: 400, height: 4000 },
        layoutMeasurement: { width: 400, height: 900 },
      },
    }),
  );
  await rest();
};
/** After it moved by itself, the library hears no scrolling for 100 ms. */
const rest = () => act(async () => new Promise((done) => setTimeout(done, 150)));
/** How far the list moved by itself: the library moves what the platform holds in its place, 1000000 down. */
const moved = () =>
  Number(/"top":(1\d{6})/.exec(JSON.stringify(screen.toJSON()))?.[1] ?? 1_000_000) - 1_000_000;

it("holds the row being read in its place further down, also after one came where the list begins", async () => {
  await render(<Rows rows={OLD} />);
  await scrollTo(500);
  await screen.rerender(<Rows rows={["further down", ...OLD]} />);
  await rest();
  expect(moved()).toBe(100);

  await scrollTo(0);
  await screen.rerender(<Rows rows={["at the start", "further down", ...OLD]} />);
  await rest();
  expect(moved()).toBe(0);
  // What came there was seen to come: the list does not make up for it as it is scrolled.
  await scrollTo(20);
  await scrollTo(40);
  expect(moved()).toBe(0);
});
