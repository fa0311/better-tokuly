import { fireEvent, render, screen } from "@testing-library/react-native";
import { useState } from "react";
import { StyleSheet, Text } from "react-native";
import { Button } from "../button";
import { Page } from "../page";
import { moved, Sortable } from "../sortable";
import { SwipeableRow } from "../swipeable-row";
import { TabPages, TabSwipe, Tabs, useIsCurrentPage } from "../tabs";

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
    expect(screen.queryByText(START)).toBeNull();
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
    // A count that waits in a view is part of its label.
    expect(screen.getByText("トーク 3")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("tab-requests"));
    expect(onChange).toHaveBeenCalledWith("requests");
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
  it("keeps clear of the status bar as well as the home indicator", async () => {
    await render(
      <Page testID="page">
        <Text>{START}</Text>
      </Page>,
    );
    expect(screen.getByTestId("page").parent?.props.edges).toMatchObject({
      top: "additive",
      bottom: "additive",
    });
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
