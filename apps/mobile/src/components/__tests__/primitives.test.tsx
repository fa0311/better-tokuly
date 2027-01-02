import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react-native";
import { type ReactNode, useState } from "react";
import { StyleSheet, Text } from "react-native";
import "#/lib/i18n";
import { SafeAreaInsetsContext } from "react-native-safe-area-context";
import { testQueryClient } from "#/testing/query";
import { Button } from "../button";
import { Card } from "../card";
import { ChoiceChips, FilterChip } from "../choice-chips";
import { SwitchRow } from "../form-rows";
import { FullScreenModal } from "../full-screen-modal";
import { LoadMore, loadMore, type PagedQuery } from "../load-more";
import { Page } from "../page";
import { Slider } from "../slider";
import { moved, Sortable } from "../sortable";
import { SwipeableRow } from "../swipeable-row";
import { TabPages, TabSwipe, Tabs, useIsCurrentPage } from "../tabs";
import { Field } from "../text-field";

/** The account's cache around a primitive that asks for its settings. */
const Account = ({ children }: { children: ReactNode }) => (
  <QueryClientProvider client={testQueryClient()}>{children}</QueryClientProvider>
);

const START = "はじめる";

describe("Button", () => {
  // NativeWind drops a style function from a component with a className: the pill must be a plain style.
  it("is a pill with the sticker outline, as a plain style", async () => {
    await render(<Button testID="go">{START}</Button>);
    const button = screen.getByTestId("go");
    expect(typeof button.props.style).not.toBe("function");
    expect(StyleSheet.flatten(button.props.style)).toMatchObject({
      borderRadius: 999,
      borderWidth: 2,
      height: 44,
      backgroundColor: "#7859f7",
    });
  });

  it("does nothing while it is loading", async () => {
    const onPress = jest.fn();
    await render(
      <Button testID="go" loading onPress={onPress}>
        {START}
      </Button>,
    );
    await fireEvent.press(screen.getByTestId("go"));
    expect(onPress).not.toHaveBeenCalled();
    // The words are out of sight but keep their room: the button does not shrink.
    expect(screen.getByText(START)).not.toBeVisible();
  });

  // Android keeps "busy" as the whole description of a button that loaded, unless it has a label.
  it("is named by its words while it loads and after", async () => {
    const { rerender } = await render(
      <Button testID="go" loading>
        {START}
      </Button>,
    );
    expect(screen.getByTestId("go").props.accessibilityLabel).toBe(START);
    await rerender(<Button testID="go">{START}</Button>);
    expect(screen.getByTestId("go").props.accessibilityLabel).toBe(START);
    expect(screen.getByLabelText(START)).toBeTruthy();
  });
});

describe("ChoiceChips", () => {
  it("draws a count that comes later beside the words, and says it with the chip's name", async () => {
    const chips = (badge: number) => (
      <ChoiceChips
        label="絞り込み"
        testID="chip"
        value={"all" as "all" | "invited"}
        onChange={jest.fn()}
        options={[
          { value: "all", label: "すべて" },
          { value: "invited", label: "招待", badge },
        ]}
      />
    );
    await render(chips(0));
    expect(screen.getByTestId("chip-invited").props.accessibilityLabel).toBe("招待");
    await screen.rerender(chips(2));
    expect(screen.getByRole("radio", { name: "招待 2" })).toBeTruthy();
    // Not a part of the words, whose width would grow with it.
    expect(screen.getByText("招待")).toBeTruthy();
    expect(screen.getByText("2")).toBeTruthy();
    expect(screen.getByTestId("corner-count")).toHaveStyle({ position: "absolute" });
  });
});

describe("FilterChip", () => {
  it("is as wide with the dot of something new as without: the dot is out of the row", async () => {
    await render(<FilterChip testID="chip" active={false} label="雑談" />);
    const without = screen.getByTestId("chip").children.length;
    expect(screen.queryByTestId("corner-dot")).toBeNull();
    await screen.rerender(<FilterChip testID="chip" active={false} label="雑談" dot="未読あり" />);
    expect(screen.getByTestId("corner-dot")).toHaveStyle({ position: "absolute" });
    expect(screen.getByTestId("chip").children).toHaveLength(without + 1);
  });

  it("says the dot to a screen reader, after the words", async () => {
    await render(<FilterChip active={false} label="雑談" dot="未読あり" />);
    expect(screen.getByRole("button", { name: "雑談 未読あり" })).toBeTruthy();
    await screen.rerender(<FilterChip active={false} label="雑談" />);
    expect(screen.getByRole("button", { name: "雑談" })).toBeTruthy();
  });

  it("says a mark after the words too", async () => {
    const mark = { icon: <Text>🥸</Text>, says: "匿名" };
    await render(<FilterChip active={false} label="ひみつ" mark={mark} dot="未読あり" />);
    expect(screen.getByRole("button", { name: "ひみつ 匿名 未読あり" })).toBeTruthy();
  });
});

describe("Tabs", () => {
  it("marks the chosen view and reports another one tapped (the segmented control)", async () => {
    const onChange = jest.fn();
    await render(
      <Tabs
        testID="tab"
        items={[
          { value: "inbox", label: "トーク", badge: 3 },
          { value: "requests", label: "リクエスト" },
        ]}
        value={"inbox" as "inbox" | "requests"}
        onChange={onChange}
      />,
    );
    expect(screen.getByTestId("tab-inbox").props.accessibilityState).toMatchObject({
      selected: true,
    });
    // A count that waits in a view stands over the control, outside the words, and says whose it is.
    expect(screen.getByText("3")).toBeTruthy();
    expect(screen.getByLabelText("トーク 3")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("tab-requests"));
    expect(onChange).toHaveBeenCalledWith("requests");
  });

  it("draws the marks of views that have one, and answers the same way", async () => {
    const onChange = jest.fn();
    await render(
      <Tabs
        testID="tab"
        items={[
          { value: "all", label: "すべて", icon: <Text>*</Text> },
          { value: "unread", label: "未読", badge: 3, icon: <Text>+</Text> },
        ]}
        value={"all" as "all" | "unread"}
        onChange={onChange}
      />,
    );
    expect(screen.getByRole("tab", { name: "すべて", selected: true })).toBeTruthy();
    expect(screen.getByText("+")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("tab-all"));
    expect(onChange).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByRole("tab", { name: "未読 3", selected: false }));
    expect(onChange).toHaveBeenCalledWith("unread");
  });
});

type View3 = "a" | "b" | "c";

/** The rail and the pager of one screen, as the screens put them together. */
function Paged() {
  const [value, setValue] = useState<View3>("a");
  return (
    <>
      <Tabs
        testID="rail"
        items={[
          { value: "a", label: "A" },
          { value: "b", label: "B" },
          { value: "c", label: "C" },
        ]}
        value={value}
        onChange={setValue}
      />
      <TabPages testID="pages" values={["a", "b", "c"] as const} value={value} onChange={setValue}>
        {(page) => <Shown page={page} />}
      </TabPages>
    </>
  );
}

function Shown({ page }: { page: string }) {
  return <Text>{`page ${page}${useIsCurrentPage() ? " (on screen)" : ""}`}</Text>;
}

describe("TabPages", () => {
  it("slides to the view tapped on the rail, and a swipe moves the rail", async () => {
    await render(<Paged />);
    expect(screen.getByText("page a (on screen)")).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId("rail-c"));
    expect(screen.getByText("page c (on screen)")).toBeOnTheScreen();
    await fireEvent(screen.getByTestId("pages"), "pageSelected", { nativeEvent: { position: 1 } });
    expect(screen.getByText("page b (on screen)")).toBeOnTheScreen();
    expect(screen.getByTestId("rail-b").props.accessibilityState).toMatchObject({
      selected: true,
    });
  });
});

describe("TabSwipe", () => {
  it("shows the chosen view", async () => {
    await render(
      <TabSwipe values={["a", "b"] as const} value="b" onChange={() => {}}>
        <Text>view b</Text>
      </TabSwipe>,
    );
    expect(screen.getByText("view b")).toBeOnTheScreen();
  });
});

describe("Page", () => {
  // A screen shown without a native header (the first launch's server screen) sat under the status bar.
  it("keeps clear of the status bar as well as the home indicator, from when it is first drawn", async () => {
    await render(
      <SafeAreaInsetsContext.Provider value={{ top: 24, right: 0, bottom: 16, left: 0 }}>
        <Page testID="page">
          <Text>{START}</Text>
        </Page>
      </SafeAreaInsetsContext.Provider>,
    );
    expect(screen.getByTestId("page").parent).toHaveStyle({ paddingTop: 24, paddingBottom: 16 });
  });
});

describe("SwipeableRow", () => {
  it("offers its actions to accessibility, and runs the one asked for", async () => {
    const read = jest.fn();
    const remove = jest.fn();
    await render(
      <SwipeableRow
        testID="row"
        left={{ key: "read", label: "既読にする", onPress: read }}
        right={{ key: "delete", label: "削除", tone: "danger", onPress: remove }}
      >
        <Text>お知らせ</Text>
      </SwipeableRow>,
      { wrapper: Account },
    );
    const actionable = screen.getByTestId("row");
    expect(actionable.props.accessibilityActions).toEqual([
      { name: "read", label: "既読にする" },
      { name: "delete", label: "削除" },
    ]);
    fireEvent(actionable, "accessibilityAction", { nativeEvent: { actionName: "delete" } });
    expect(remove).toHaveBeenCalledTimes(1);
    expect(read).not.toHaveBeenCalled();
  });

  it("has only the actions it is given", async () => {
    await render(
      <SwipeableRow testID="row" right={{ key: "delete", label: "削除", onPress: () => {} }}>
        <Text>下書き</Text>
      </SwipeableRow>,
      { wrapper: Account },
    );
    const actionable = screen.getByTestId("row");
    expect(actionable.props.accessibilityActions).toEqual([{ name: "delete", label: "削除" }]);
  });
});

describe("Sortable", () => {
  const items = ["あ", "い", "う"];

  it("moves an item one place by its accessibility actions, never past either end", async () => {
    const onReorder = jest.fn();
    await render(
      <Sortable testID="list" items={items} getKey={(item) => item} onReorder={onReorder}>
        {(item) => <Text>{item}</Text>}
      </Sortable>,
      { wrapper: Account },
    );
    const names = (key: string) =>
      screen
        .getByTestId(`list-${key}`)
        .props.accessibilityActions.map((action: { name: string }) => action.name);
    expect(names("あ")).toEqual(["later"]);
    expect(names("い")).toEqual(["earlier", "later"]);
    expect(names("う")).toEqual(["earlier"]);
    fireEvent(screen.getByTestId("list-う"), "accessibilityAction", {
      nativeEvent: { actionName: "earlier" },
    });
    expect(onReorder).toHaveBeenCalledWith(["あ", "う", "い"], { from: 2, to: 1 });
  });

  it("offers no moves while it is disabled", async () => {
    await render(
      <Sortable testID="list" items={items} getKey={(item) => item} onReorder={() => {}} disabled>
        {(item) => <Text>{item}</Text>}
      </Sortable>,
      { wrapper: Account },
    );
    expect(screen.getByTestId("list-い").props.accessibilityActions).toEqual([]);
  });
});

describe("moved", () => {
  it("takes an item out and puts it at its new place", () => {
    expect(moved(["a", "b", "c", "d"], 0, 2)).toEqual(["b", "c", "a", "d"]);
    expect(moved(["a", "b", "c", "d"], 3, 0)).toEqual(["d", "a", "b", "c"]);
  });
});

describe("Card", () => {
  it("is a panel with the sticker outline, on the paper of its tone", async () => {
    await render(
      <Card testID="card" tone="sun" className="p-4">
        <Text>中身</Text>
      </Card>,
    );
    expect(StyleSheet.flatten(screen.getByTestId("card").props.style)).toMatchObject({
      borderWidth: 2,
    });
  });
});

describe("LoadMore", () => {
  const query = (fields: Partial<PagedQuery>): PagedQuery => ({
    hasNextPage: true,
    isFetchingNextPage: false,
    fetchNextPage: jest.fn(),
    ...fields,
  });

  it("reads the next page from its button, once", async () => {
    const paged = query({});
    await render(<LoadMore testID="more" button query={paged} />);
    fireEvent.press(screen.getByText("もっと見る"));
    expect(paged.fetchNextPage).toHaveBeenCalledTimes(1);
    loadMore({ ...paged, isFetchingNextPage: true });
    expect(paged.fetchNextPage).toHaveBeenCalledTimes(1);
  });

  it("offers a next page that failed again, and does not ask by itself meanwhile", async () => {
    const paged = query({ isFetchNextPageError: true });
    await render(<LoadMore testID="more" query={paged} />);
    expect(screen.getByRole("alert")).toHaveTextContent("つづきを読み込めなかった…");
    // Scrolling at the end of the list (`onEndReached`) does not hammer the server.
    loadMore(paged);
    expect(paged.fetchNextPage).not.toHaveBeenCalled();
    fireEvent.press(screen.getByTestId("load-more-retry"));
    expect(paged.fetchNextPage).toHaveBeenCalledTimes(1);
  });

  it("says the list is finished only when asked to", async () => {
    await render(<LoadMore query={query({ hasNextPage: false })} />);
    expect(screen.queryByText("ここまでで全部だよ！")).toBeNull();
    await render(<LoadMore showEnd query={query({ hasNextPage: false })} />);
    expect(screen.getByText("ここまでで全部だよ！")).toBeTruthy();
  });
});

describe("SwitchRow", () => {
  it("fades its switch, and not the words that say why it cannot be turned", async () => {
    const row = (disabled: boolean) => (
      <SwitchRow
        testID="toggle"
        label="ほかのサーバー"
        hint="いまは使えないよ"
        value={false}
        disabled={disabled}
        onChange={() => {}}
      />
    );
    const faded = (element: ReturnType<typeof screen.getByTestId> | null) => {
      for (let at = element; at; at = at.parent)
        if (String(at.props.className).includes("opacity-50")) return true;
      return false;
    };
    const { rerender } = await render(row(true));
    expect(faded(screen.getByTestId("toggle"))).toBe(true);
    expect(faded(screen.getByText("いまは使えないよ"))).toBe(false);
    expect(faded(screen.getByText("ほかのサーバー"))).toBe(false);
    await rerender(row(false));
    expect(faded(screen.getByTestId("toggle"))).toBe(false);
  });
});

describe("Field", () => {
  it("puts the label over the control, and an error in place of the hint", async () => {
    await render(
      <Field label="カテゴリ" hint="ひとつえらんでね" error="えらんでね">
        <Text>チップ</Text>
      </Field>,
    );
    expect(screen.getByText("カテゴリ")).toBeTruthy();
    expect(screen.getByText("えらんでね")).toBeTruthy();
    expect(screen.queryByText("ひとつえらんでね")).toBeNull();
  });
});

describe("Slider", () => {
  it("shows its value in words and hands over values on its steps", async () => {
    const onChange = jest.fn();
    await render(
      <Slider
        testID="radius"
        label="半径"
        value={100}
        min={25}
        max={1000}
        step={25}
        valueText="100 m"
        onChange={onChange}
      />,
    );
    expect(screen.getByTestId("radius-value")).toHaveTextContent("100 m");
    fireEvent(screen.getByTestId("radius"), "valueChange", 137.9);
    expect(onChange).toHaveBeenCalledWith(150);
  });
});

describe("FullScreenModal", () => {
  it("draws nothing of what it holds while it is closed", async () => {
    await render(
      <FullScreenModal visible={false} onClose={() => {}}>
        <Text>カメラ</Text>
      </FullScreenModal>,
    );
    expect(screen.queryByText("カメラ")).toBeNull();
  });

  // React Native asks the parents of a modal, the screen under it, once nothing in it takes a touch. A modal that took
  // it itself would take it from the native views in it: Android gives a touch React holds to nothing inside.
  it("lets no touch out to what opened it, and takes none itself", async () => {
    await render(
      <FullScreenModal visible onClose={() => {}}>
        <Text>カメラ</Text>
      </FullScreenModal>,
    );
    let part = screen.getByText("カメラ").parent;
    while (part && !part.props.onStartShouldSetResponder) part = part.parent;
    const stopPropagation = jest.fn();
    expect(part?.props.onStartShouldSetResponder({ stopPropagation })).toBe(false);
    expect(stopPropagation).toHaveBeenCalled();
  });
});
