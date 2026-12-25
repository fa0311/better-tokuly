import { render, screen } from "@testing-library/react-native";
import { Text } from "react-native";
import {
  Column,
  isPhone,
  type PageWidth,
  panesOf,
  Room,
  sheetHeight,
  sheetPlace,
  sideOf,
  stageHeight,
  tilesAcross,
  useLayout,
  widthClassOf,
} from "../layout";

let mockWindow = { width: 411, height: 914, scale: 2.6, fontScale: 1 };
jest.mock("react-native/Libraries/Utilities/useWindowDimensions", () => ({
  __esModule: true,
  default: () => mockWindow,
}));
let mockFold: unknown = null;
jest.mock("#/platform/fold", () => ({ useFold: () => mockFold }));

const book = { runs: "down", start: 336, end: 336 } as const;
const tabletop = { runs: "across", start: 336, end: 336 } as const;

beforeEach(() => {
  mockWindow = { width: 411, height: 914, scale: 2.6, fontScale: 1 };
  mockFold = null;
});

describe("widthClassOf", () => {
  it.each([
    [337, "compact"],
    [599, "compact"],
    [600, "medium"],
    [839, "medium"],
    [840, "expanded"],
  ])("%i dp is %s", (width, name) => expect(widthClassOf(width)).toBe(name));
});

describe("isPhone", () => {
  it.each([
    ["a phone", 411, 914, true],
    ["a phone held sideways", 914, 411, true],
    ["a folded Fold", 374, 748, true],
    ["an unfolded Fold", 673, 841, false],
    ["a tablet", 1024, 1366, false],
  ])("%s", (_, width, height, phone) => expect(isPhone({ width, height })).toBe(phone));
});

describe("panesOf", () => {
  it("shows one at a time below the expanded class", () => {
    expect(panesOf(411, null)).toBeNull();
    expect(panesOf(673, null)).toBeNull();
  });
  it("puts the list beside the rest as wide as on the web", () => {
    expect(panesOf(841, null)).toEqual({ first: 336, gap: 0, second: 505 });
    expect(panesOf(1200, null)).toEqual({ first: 384, gap: 0, second: 816 });
  });
  it("parts at an upright fold, whatever the class, and leaves the hinge free", () => {
    expect(panesOf(673, book)).toEqual({ first: 336, gap: 0, second: 337 });
    expect(panesOf(700, { runs: "down", start: 340, end: 360 })).toEqual({
      first: 340,
      gap: 20,
      second: 340,
    });
    expect(panesOf(500, { runs: "down", start: 250, end: 250 })).toBeNull();
    expect(panesOf(673, tabletop)).toBeNull();
  });
});

it("keeps what must not lie across a fold to its larger side", () => {
  expect(sideOf(673, null)).toEqual({ left: 0, width: 673 });
  expect(sideOf(673, tabletop)).toEqual({ left: 0, width: 673 });
  expect(sideOf(673, book)).toEqual({ left: 336, width: 337 });
  expect(sideOf(700, { runs: "down", start: 400, end: 420 })).toEqual({ left: 0, width: 400 });
});

it("puts a sheet's content beside an upright fold and under a lying one", () => {
  expect(sheetPlace(411, null)).toEqual({ sheet: 411, left: 0, width: 411 });
  expect(sheetPlace(841, null)).toEqual({ sheet: 640, left: 0, width: 640 });
  const place = sheetPlace(673, book);
  expect(place).toEqual({ sheet: 640, left: 319.5, width: 320.5 });
  expect(sheetHeight(914, 36, 0, null)).toBeCloseTo(776.9);
  expect(sheetHeight(673, 36, 0, tabletop)).toBeLessThanOrEqual(337);
  // The keyboard takes the lower half: what is left is over the fold anyway.
  expect(sheetHeight(914, 36, 300, tabletop)).toBeCloseTo(521.9);
  // A small window: the grip and the status bar leave less than that above the keyboard.
  expect(sheetHeight(640, 36, 281, null)).toBe(275);
});

it("gives a video 16:9, half of a short window at most, and all there is above a lying fold", () => {
  expect(stageHeight(411, 914, null, 60)).toBeCloseTo(231.2, 1);
  expect(stageHeight(672, 415, null, 60)).toBe(207.5);
  expect(stageHeight(672, 673, tabletop, 88)).toBe(248);
  expect(stageHeight(337, 841, book, 88)).toBeCloseTo(189.6, 1);
});

it("shows a phone's number of tiles, and more where each stays as wide", () => {
  expect(tilesAcross(387, { phone: 4, tile: 104 })).toBe(4);
  expect(tilesAcross(616, { phone: 4, tile: 104 })).toBe(5);
});

describe("useLayout", () => {
  const Told = () => {
    const { widthClass, width } = useLayout();
    return <Text testID="told">{`${widthClass} ${width}`}</Text>;
  };
  const told = () => screen.getByTestId("told").props.children;

  it("follows the window in the same render, keeping what is inside", async () => {
    let mounted = 0;
    const Counted = () => {
      const [id] = require("react").useState(() => ++mounted);
      return <Text testID="id">{id}</Text>;
    };
    const page = (width: PageWidth) => (
      <Column width={width}>
        <Told />
        <Counted />
      </Column>
    );
    const { rerender } = await render(page("narrow"));
    expect(told()).toBe("compact 411");
    mockWindow = { ...mockWindow, width: 841, height: 673 };
    await rerender(page("narrow"));
    expect(told()).toBe("expanded 672");
    mockWindow = { ...mockWindow, width: 673, height: 841 };
    mockFold = book;
    await rerender(page("narrow"));
    expect(told()).toBe("medium 337");
    await rerender(page("own"));
    expect(told()).toBe("medium 673");
    expect(mounted).toBe(1);
  });

  it("keeps a column inside another on the side it is on", async () => {
    mockWindow = { ...mockWindow, width: 900 };
    mockFold = { runs: "down", start: 390, end: 400 };
    await render(
      <Column width="full">
        <Column width="wide">
          <Told />
        </Column>
      </Column>,
    );
    expect(told()).toBe("expanded 500");
  });

  it("tells a pane's width inside a pane, and the window's class", async () => {
    mockWindow = { ...mockWindow, width: 841 };
    await render(
      <Room width={336}>
        <Told />
      </Room>,
    );
    expect(told()).toBe("expanded 336");
  });
});
