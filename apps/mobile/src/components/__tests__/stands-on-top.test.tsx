import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { HeaderHeightContext } from "expo-router/react-navigation";
import { ScrollView, Text, View } from "react-native";
import { SafeAreaInsetsContext } from "react-native-safe-area-context";
import { Heading } from "../block";
import { ChoiceChips } from "../choice-chips";
import { Page } from "../page";
import { ScreenTop } from "../screen-top";
import { SearchField } from "../search-field";
import { Sheet } from "../sheet";
import { endOf, StandsOnTop, useStandsStill } from "../stands-on-top";
import { Tabs } from "../tabs";
import { Toaster } from "../toast";

jest.mock("sonner-native", () => {
  const { createElement } = jest.requireActual<typeof import("react")>("react");
  const { View } = jest.requireActual<typeof import("react-native")>("react-native");
  const toast = Object.assign(jest.fn(), {
    success: jest.fn(),
    error: jest.fn(),
    info: jest.fn(),
    warning: jest.fn(),
    dismiss: jest.fn(),
    __said: jest.fn(),
  });
  return {
    toast,
    Toaster: (props: { offset?: number; positionerStyle: { right?: number } }) =>
      createElement(View, {
        testID: "toasts",
        accessibilityValue: { now: props.offset, max: props.positionerStyle.right },
      }),
  };
});

let mockFocused = true;
jest.mock("expo-router", () => ({
  ...jest.requireActual("expo-router"),
  useIsFocused: () => mockFocused,
}));

/** Where each control stands in its screen, by its test ID. */
const places: Record<string, [x: number, y: number, height: number]> = {
  search: [0, 12, 48],
  chips: [0, 72, 44],
  low: [0, 400, 44],
  column: [300, 12, 400],
};
beforeEach(() => {
  mockFocused = true;
  jest
    .spyOn(View.prototype as never as { measureLayout: unknown }, "measureLayout" as never)
    .mockImplementation(function (
      this: { props: { testID?: string } },
      _around: unknown,
      done: (...box: number[]) => void,
    ) {
      const [x, y, height] = places[this.props.testID ?? ""] ?? [0, 12, 48];
      done(x, y, 100, height);
    } as never);
});
afterEach(() => jest.restoreAllMocks());

const chips = (testID: string) => (
  <ChoiceChips testID={testID} label="kind" options={[]} value={undefined} onChange={() => {}} />
);
const at = async (content: React.ReactNode, header = 80) => {
  const page = (content: React.ReactNode) => (
    <SafeAreaInsetsContext.Provider value={{ top: 24, right: 0, bottom: 0, left: 0 }}>
      <Toaster />
      <HeaderHeightContext.Provider value={header}>
        <ScreenTop>{content}</ScreenTop>
      </HeaderHeightContext.Provider>
    </SafeAreaInsetsContext.Provider>
  );
  const { rerender } = await render(page(content));
  await act(async () => {});
  return { rerender: (next: React.ReactNode) => rerender(page(next)) };
};
const toasts = () => screen.getByTestId("toasts").props.accessibilityValue;

it("ends under what stands without a toast's room between", () => {
  expect(endOf(80, [])).toBe(80);
  expect(
    endOf(80, [
      { top: 160, bottom: 200 },
      { top: 92, bottom: 140 },
    ]),
  ).toBe(200);
  expect(endOf(80, [{ top: 300, bottom: 340 }])).toBe(80);
  expect(endOf(80, [{ top: 92, bottom: 500, side: 64 }])).toBe(80);
});

describe("toasts", () => {
  it("hang under the header, and a header's room where there is none", async () => {
    await at(<Text>a page</Text>);
    expect(toasts().now).toBe(88);
    await screen.unmount();
    await at(<Text>a stage</Text>, 0);
    expect(toasts().now).toBeGreaterThanOrEqual(52);
  });

  it("hang under the controls that stand below it, and move up when those go", async () => {
    const { rerender } = await at(
      <>
        <SearchField testID="q" value="" onChange={() => {}} placeholder="" />
        {chips("chips")}
        {chips("low")}
      </>,
    );
    expect(toasts().now).toBe(80 + 72 + 44 + 8);
    await rerender(<Tabs testID="tab" items={[]} value="a" onChange={() => {}} />);
    expect(toasts().now).toBe(80 + 12 + 48 + 8);
  });

  it("go by nothing that scrolls, and by nothing of a sheet", async () => {
    await at(
      <>
        {/* Jest's own scroller does not say that it is one. */}
        <ScrollView.Context.Provider value={{ horizontal: false }}>
          {chips("chips")}
        </ScrollView.Context.Provider>
        <Sheet visible onClose={() => {}}>
          {chips("chips")}
        </Sheet>
      </>,
    );
    expect(toasts().now ?? 88).toBe(88);
  });

  it("hang under the title of a page without a header, and by no title under one", async () => {
    const page = (
      <Page>
        <Text>Step 1 of 4</Text>
        <Heading level={1} lead="Friends find you by it">
          Your profile
        </Heading>
        <Heading level={2}>A part of it</Heading>
      </Page>
    );
    // The heading has no test ID of its own.
    places[""] = [0, 60, 100];
    await at(page, 0);
    expect(toasts().now).toBe(60 + 100 + 8);
    await screen.unmount();
    await at(page);
    expect(toasts().now).toBe(88);
    delete places[""];
  });

  it("keep to the left of a column of controls", async () => {
    await at(
      <StandsOnTop beside testID="column">
        <Text>buttons</Text>
      </StandsOnTop>,
    );
    expect(toasts()).toEqual({ now: 88, max: expect.any(Number) });
  });

  it("go by the screen in front only", async () => {
    mockFocused = false;
    await at(chips("chips"), 300);
    expect(toasts().now).toBeLessThan(100);
  });
});

it("hangs them under the row a list begins with, for as long as that is in view", async () => {
  const List = () => {
    const standsStill = useStandsStill();
    return (
      <ScrollView testID="list" onMomentumScrollEnd={standsStill}>
        <StandsOnTop leading testID="chips" />
      </ScrollView>
    );
  };
  await at(<List />);
  const under = toasts().now;
  const [x, y, height] = places.chips!;
  places.chips = [x, y - 200, height];
  await fireEvent(screen.getByTestId("list"), "momentumScrollEnd");
  const scrolled = toasts().now;
  places.chips = [x, y, height];
  expect(under - scrolled).toBe(y + height);
});
