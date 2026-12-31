import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { ScrollView, Text, TextInput } from "react-native";
import { FlashList } from "../list";
import { SheetTexts } from "../sheet-text";

const scrollTo = jest.fn();
/** Where the field typed in begins, from the window's top; the list goes from 100 to 500. */
let field = { top: 520 };
let height = 400;

beforeEach(() => {
  scrollTo.mockClear();
  field = { top: 520 };
  height = 400;
  jest
    .spyOn(TextInput.State, "currentlyFocusedInput")
    .mockImplementation(() => ({ getBoundingClientRect: () => field }) as never);
  Object.assign(ScrollView.prototype, {
    scrollTo,
    getNativeScrollRef: () => ({ getBoundingClientRect: () => ({ top: 100, bottom: 500 }) }),
  });
});
afterEach(() => jest.restoreAllMocks());

const list = () => screen.getByTestId("rows");
const lay = (to: number) =>
  act(async () => {
    height = to;
    fireEvent(list(), "layout", { nativeEvent: { layout: { x: 0, y: 0, width: 390, height } } });
    await new Promise((frame) => requestAnimationFrame(frame));
  });
/** The list says where it stands. */
const at = (y: number, tall = height) =>
  act(async () => {
    fireEvent.scroll(list(), {
      nativeEvent: {
        contentOffset: { x: 0, y },
        layoutMeasurement: { width: 390, height: tall },
        contentSize: { width: 390, height: 2000 },
      },
    });
  });

async function open(sheet: boolean) {
  await render(
    <SheetTexts.Provider value={sheet ? new Map() : null}>
      <FlashList
        testID="rows"
        data={["a", "b"]}
        keyExtractor={(row) => row}
        renderItem={({ item }) => <Text>{item}</Text>}
      />
    </SheetTexts.Provider>,
  );
  await lay(400);
  await at(200);
  scrollTo.mockClear();
}
const went = () => scrollTo.mock.calls.map(([to]) => to.y);

it("keeps its foot on the field under it as the sheet gets lower, and is back where it was after", async () => {
  await open(true);
  await lay(250);
  await at(350);
  await lay(200);
  await at(400);
  await lay(250);
  await at(350);
  await lay(400);
  expect(went()).toEqual([350, 400, 350, 200]);
});

it("goes on from where the person scrolled to meanwhile", async () => {
  await open(true);
  await lay(250);
  await at(350);
  await at(700);
  await lay(200);
  await at(750);
  await lay(400);
  expect(went()).toEqual([350, 750, 550]);
});

it("is at its end again when the platform moved it there first", async () => {
  await open(true);
  await at(1600);
  await lay(250);
  await at(1750);
  // Taller again, the list has less to scroll: the platform tells of that before the new height is known.
  await at(1600, 400);
  await lay(400);
  expect(went()).toEqual([1750, 1600]);
});

it("keeps its top under the field typed in, as what a search finds", async () => {
  field = { top: 40 };
  await open(true);
  await lay(250);
  expect(went()).toEqual([]);
});

it("is left alone on a page", async () => {
  await open(false);
  await lay(250);
  expect(went()).toEqual([]);
});
