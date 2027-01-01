import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { HeaderHeightContext } from "expo-router/react-navigation";
import { type RefObject, useRef } from "react";
import {
  type HostInstance,
  ScrollView,
  type ScrollViewInstance,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaInsetsContext } from "react-native-safe-area-context";
import { ArrivedPill } from "../arrivals";
import { Heading } from "../block";
import { ChoiceChips } from "../choice-chips";
import { SelectField } from "../form-rows";
import { ScreenInsets } from "../full-screen-modal";
import { FlashList } from "../list";
import { Page } from "../page";
import { ScreenTop } from "../screen-top";
import { ScrollView as KitScrollView } from "../scroll-view";
import { SearchField } from "../search-field";
import { Sheet } from "../sheet";
import { StandsOnTop, useFootBar, useKeepsFoot, useScreenPlays } from "../stands-on-top";
import { useSticks } from "../sticks";
import { CurrentPage, Tabs } from "../tabs";
import { TextField } from "../text-field";
import { Toaster } from "../toast";
import { UnderHead } from "../under-head";
import { StaysOver, WaitsAtFoot } from "../urgent";
import { VideoStage } from "../video-stage";

jest.unmock("#/components/sticks");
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
const at = async (content: React.ReactNode, header = 80, over?: React.ReactNode) => {
  const page = (content: React.ReactNode, above: React.ReactNode) => (
    <SafeAreaInsetsContext.Provider value={{ top: 24, right: 0, bottom: 0, left: 0 }}>
      <Toaster />
      <HeaderHeightContext.Provider value={header}>
        <ScreenTop underHeader={header > 0}>
          {/* Over the tab bar. */}
          <ScreenInsets.Provider value={{ top: 24, right: 0, bottom: 0, left: 0 }}>
            {content}
          </ScreenInsets.Provider>
        </ScreenTop>
      </HeaderHeightContext.Provider>
      {above}
    </SafeAreaInsetsContext.Provider>
  );
  const { rerender } = await render(page(content, over));
  await act(async () => {});
  return { rerender: (next: React.ReactNode, above = over) => rerender(page(next, above)) };
};
const toasts = () => screen.getByTestId("toasts").props.accessibilityValue;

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

describe("what stays over every page", () => {
  /** What is above the field of a talk; beside the list of talks it begins further to the right. */
  function Talk() {
    const ref = useRef<HostInstance>(null);
    return <View ref={ref} testID="talk" collapsable={false} onLayout={useKeepsFoot(ref)} />;
  }
  const page = (talk: boolean) => (
    <>
      {chips("chips")}
      {talk && <Talk />}
    </>
  );
  const player = () => StyleSheet.flatten(screen.getByTestId("player").props.style);
  const free = { bottom: 76, left: 12 };

  it("stands above a page's bottom bars, and under the top of one that needs its foot itself", async () => {
    places.talk = [320, 116, 500];
    const { rerender } = await at(page(false), 80, <StaysOver testID="player" />);
    expect(player()).toMatchObject(free);
    await rerender(page(true));
    const [, y, height] = places.chips!;
    const top = 80 + y + height + 8;
    expect(player()).toMatchObject({ top, left: 332 });
    expect(player().bottom).toBeUndefined();

    // Toasts come under it there.
    await fireEvent(screen.getByTestId("player"), "layout", {
      nativeEvent: { layout: { height: 50 } },
    });
    expect(toasts().now).toBe(top + 50 + 8);
    await rerender(page(false));
    expect(player()).toMatchObject(free);
    delete places.talk;
  });

  it("has one place whatever comes and goes under the page's head, which lies below it", async () => {
    places.talk = [0, 116, 500];
    places["below-player"] = [0, 116, 130];
    const Below = () => (
      <UnderHead over={[<Text key="poll">a poll</Text>, false]}>{() => null}</UnderHead>
    );
    const live = (comes: boolean, call = true) => (
      <>
        {chips("chips")}
        <Talk />
        {comes && <Below />}
        {call && <StaysOver testID="player" />}
      </>
    );
    const { rerender } = await at(live(false));
    const [, y, height] = places.chips!;
    const top = 80 + y + height + 8;
    await fireEvent(screen.getByTestId("player"), "layout", {
      nativeEvent: { layout: { height: 50 } },
    });
    expect(player()).toMatchObject({ top });
    await rerender(live(true));
    expect(player()).toMatchObject({ top });
    const room = () =>
      StyleSheet.flatten(screen.getByTestId("below-player").props.style).paddingTop;
    expect(room()).toBe(8 + 50);
    // Toasts come under it all.
    expect(toasts().now).toBe(80 + 116 + 130 + 8);
    // What is there stays where it is when the call ends; what comes after that has no room to keep.
    await rerender(live(true, false));
    expect(room()).toBe(8 + 50);
    await rerender(live(false, false));
    await rerender(live(true, false));
    expect(room()).toBe(0);
    delete places.talk;
    delete places["below-player"];
  });

  it("stands on the bar at the foot of a page, however high it is, for as long as it is there", async () => {
    const Field = () => <View testID="field" onLayout={useFootBar()} />;
    const { rerender } = await at(<Field />, 80, <StaysOver testID="player" />);
    const high = (height: number) =>
      fireEvent(screen.getByTestId("field"), "layout", { nativeEvent: { layout: { height } } });
    await high(52);
    expect(player()).toMatchObject({ bottom: 76 + 52 + 8, left: 12 });
    await high(74);
    expect(player()).toMatchObject({ bottom: 76 + 74 + 8, left: 12 });
    await rerender(page(false));
    expect(player()).toMatchObject(free);
  });

  it("has what waits for an answer over it, one at a time, and the page's end clear of both", async () => {
    const Waits = ({ id }: { id: string }) => <WaitsAtFoot testID={id} />;
    const over = (player: boolean, ...waiting: string[]) => (
      <>
        {player && <StaysOver testID="player" />}
        {waiting.map((id) => (
          <Waits key={id} id={id} />
        ))}
      </>
    );
    const list = (
      <KitScrollView testID="read">
        <Text>last line</Text>
      </KitScrollView>
    );
    const high = (id: string, height: number) =>
      fireEvent(screen.getByTestId(id, { includeHiddenElements: true }), "layout", {
        nativeEvent: { layout: { height } },
      });
    const card = (id: string) =>
      StyleSheet.flatten(screen.getByTestId(id, { includeHiddenElements: true }).props.style);
    const end = () => StyleSheet.flatten(screen.queryByTestId("page-end")?.props.style)?.height;
    const { rerender } = await at(list, 80, over(true, "update", "offer"));
    expect(end()).toBeUndefined();
    await high("player", 50);
    await high("update", 90);
    expect(card("update")).toMatchObject({ bottom: 76 + 50 + 8 });
    expect(card("update").display).toBeUndefined();
    expect(card("offer").display).toBe("none");
    expect(end()).toBe(50 + 8 + 90 + 8);
    // Answered: the next one comes, and what is read moves nowhere.
    await rerender(list, over(false, "offer"));
    await high("offer", 70);
    expect(card("offer")).toMatchObject({ bottom: 76 });
    expect(card("offer").display).toBeUndefined();
    expect(end()).toBe(50 + 8 + 90 + 8);
    // A page that needs its foot itself has it.
    await rerender(<Talk />, over(false, "offer"));
    expect(card("offer").display).toBe("none");
  });

  it("goes by the screen in front only", async () => {
    mockFocused = false;
    await at(<Talk />, 80, <StaysOver testID="player" />);
    expect(player()).toMatchObject(free);
  });
});

describe("the controls a list begins with", () => {
  const list = (page?: { seen: boolean }) => (
    <CurrentPage.Provider value={page?.seen ?? true}>
      <FlashList
        testID="list"
        data={[1]}
        renderItem={() => chips("low")}
        ListHeaderComponent={chips("chips")}
      />
    </CurrentPage.Provider>
  );

  it("have the toasts under them for as long as they are in view, on every list", async () => {
    await at(list());
    const [, y, height] = places.chips!;
    expect(toasts().now).toBe(80 + y + height + 8);
    // Where they are laid out says nothing of it: only the list knows how far it has scrolled.
    const scrollTo = async (y: number) => {
      await fireEvent.scroll(screen.getByTestId("list"), { nativeEvent: { contentOffset: { y } } });
      await fireEvent(screen.getByTestId("list"), "momentumScrollEnd");
    };
    await scrollTo(200);
    expect(toasts().now).toBe(88);
    await scrollTo(0);
    expect(toasts().now).toBe(80 + y + height + 8);
  });

  it("are its fields too, which hold no toast down anywhere else", async () => {
    const field = <TextField testID="field" label="Filter" value="" />;
    const choice = <SelectField label="Kind" value="a" options={[]} onChange={() => {}} />;
    // Neither view that is measured has a test ID of its own.
    for (const each of [field, choice]) {
      await at(<FlashList testID="list" data={[]} renderItem={null} ListHeaderComponent={each} />);
      expect(toasts().now).toBe(80 + 12 + 48 + 8);
      await screen.unmount();
      await at(each);
      expect(toasts().now).toBe(88);
      await screen.unmount();
    }
  });

  it("hold no toast down from a page beside the one that is seen", async () => {
    await at(list({ seen: false }));
    expect(toasts().now).toBe(88);
  });
});

describe("the controls a page begins with", () => {
  const scrollTo = async (y: number) => {
    await fireEvent.scroll(screen.getByTestId("page"), { nativeEvent: { contentOffset: { y } } });
    await fireEvent(screen.getByTestId("page"), "momentumScrollEnd");
  };

  it("have the toasts under them for as long as they are in view, and no others of the page do", async () => {
    await at(
      <Page testID="page">
        {chips("chips")}
        {chips("low")}
      </Page>,
    );
    const [, y, height] = places.chips!;
    expect(toasts().now).toBe(80 + y + height + 8);
    await scrollTo(200);
    expect(toasts().now).toBe(88);
    await scrollTo(0);
    expect(toasts().now).toBe(80 + y + height + 8);
  });

  it("are the card of what the page is about too, and no field of a form", async () => {
    await at(
      <Page testID="page">
        <StandsOnTop testID="search">
          <Text>a circle, with a button to add people</Text>
        </StandsOnTop>
      </Page>,
    );
    expect(toasts().now).toBe(80 + 12 + 48 + 8);
    await screen.unmount();
    await at(
      <Page testID="page">
        <TextField testID="field" label="Name" value="" />
      </Page>,
    );
    expect(toasts().now).toBe(88);
  });

  it("hold no toast down from a page beside the one that is seen", async () => {
    await at(
      <CurrentPage.Provider value={false}>
        <Page testID="page">{chips("chips")}</Page>
      </CurrentPage.Provider>,
    );
    expect(toasts().now).toBe(88);
  });
});

describe("the word for what arrived", () => {
  const word = (label: string | false) => (
    <ArrivedPill testID="word" label={label} onShow={() => {}} />
  );
  // What scrolls begins 12 under the header. Test views do not say where it is.
  const scroller = {
    current: {
      getInnerViewRef: () => null,
      getNativeScrollRef: () => ({
        measureLayout: (_around: unknown, done: (x: number, y: number) => void) => done(0, 12),
      }),
    },
  } as unknown as RefObject<ScrollViewInstance | null>;
  function Scrolls({ label }: { label: string | false }) {
    return useSticks(scroller).around(
      <ScrollView.Context.Provider value={{ horizontal: false }}>
        {word(label)}
      </ScrollView.Context.Provider>,
    );
  }

  it("has the toasts under where it sticks, whether it has come or not", async () => {
    const { rerender } = await at(<Scrolls label={false} />);
    const stuck = 80 + 12 + 8 + 48;
    expect(toasts().now).toBe(stuck + 8);
    await rerender(<Scrolls label="1件" />);
    expect(toasts().now).toBe(stuck + 8);
    await rerender(<Text>a page</Text>);
    expect(toasts().now).toBe(88);
  });

  it("has them under its line too where a list begins with it", async () => {
    await at(
      <FlashList testID="list" data={[1]} renderItem={null} ListHeaderComponent={word("1件")} />,
    );
    expect(toasts().now).toBe(80 + 12 + 48 + 8);
  });

  it("holds none down from a page beside the one that is seen", async () => {
    await at(
      <CurrentPage.Provider value={false}>
        <Scrolls label="1件" />
      </CurrentPage.Provider>,
    );
    expect(toasts().now).toBe(88);
  });
});

it("leaves a page where it stood when its header tells no height while the screen slides in", async () => {
  const page = (height: number) => (
    <SafeAreaInsetsContext.Provider value={{ top: 24, right: 0, bottom: 16, left: 0 }}>
      <HeaderHeightContext.Provider value={height}>
        <ScreenTop underHeader>
          <Page testID="page">
            <Text>places</Text>
          </Page>
        </ScreenTop>
      </HeaderHeightContext.Provider>
    </SafeAreaInsetsContext.Provider>
  );
  const room = () => StyleSheet.flatten(screen.getByTestId("page").parent?.props.style);
  await render(page(80));
  const before = room();
  expect(before).toMatchObject({ paddingBottom: 16 });
  expect(before).not.toHaveProperty("paddingTop");
  await screen.rerender(page(0));
  expect(room()).toEqual(before);
});

describe("a screen that plays something", () => {
  it("says so by its stage, for as long as it is there and in front", async () => {
    const Plays = () => <Text testID="plays">{String(useScreenPlays())}</Text>;
    const page = (stage: boolean) => (
      <>
        <ScreenTop underHeader>{stage && <VideoStage />}</ScreenTop>
        <Plays />
      </>
    );
    const plays = () => screen.getByTestId("plays").props.children;
    const { rerender } = await render(page(false));
    expect(plays()).toBe("false");
    await rerender(page(true));
    expect(plays()).toBe("true");
    mockFocused = false;
    await rerender(page(true));
    expect(plays()).toBe("false");
  });
});
