import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { StyleSheet, Text } from "react-native";
import { GestureHandlerRootView, State } from "react-native-gesture-handler";
import { fireGestureHandler, getByGestureTestId } from "react-native-gesture-handler/jest-utils";
import { MapSheet } from "../map-sheet";

jest.mock("react-native-gesture-handler", () => jest.requireActual("react-native-gesture-handler"));
jest.mock("expo-router", () => ({ useIsFocused: () => true }));

const HEIGHT = 400;
const PEEK = 150;
const onClose = jest.fn();
beforeEach(() => onClose.mockClear());

const onRest = jest.fn();
async function open(peek?: number, startsLow?: boolean) {
  await render(
    <GestureHandlerRootView>
      <MapSheet
        title="ともだち"
        maxHeight={480}
        peek={peek}
        startsLow={startsLow}
        onScroll={jest.fn()}
        onRest={onRest}
        onClose={onClose}
      >
        <Text>なかみ</Text>
      </MapSheet>
    </GestureHandlerRootView>,
  );
  await fireEvent(screen.getByTestId("map-sheet"), "layout", {
    nativeEvent: { layout: { x: 0, y: 0, width: 360, height: HEIGHT } },
  });
}
/** Dragged by `by`, and let go at `velocityY`. */
const drag = (by: number, velocityY = 0) =>
  act(() =>
    fireGestureHandler(getByGestureTestId("map-sheet-drag"), [
      { state: State.BEGAN, translationY: 0, y: 10 },
      { state: State.ACTIVE, translationY: 0, y: 10 },
      { state: State.ACTIVE, translationY: by, y: 10 },
      { state: State.END, translationY: by, velocityY, y: 10 },
    ]),
  );

describe("MapSheet", () => {
  it("is dragged to a lower height and on down to close", async () => {
    await open(PEEK);
    await drag(200);
    expect(onClose).not.toHaveBeenCalled();
    await drag(200);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("stays where it opened after a short drag, and closes with a flick", async () => {
    await open(PEEK);
    await drag(60);
    await drag(60);
    expect(onClose).not.toHaveBeenCalled();
    await drag(120, 3000);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("opens at the lower height it was left at", async () => {
    await open(PEEK, true);
    // On down from there closes it; from its full height the same drag only lowers it.
    await drag(200);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("has nothing to drag it by beside the map", async () => {
    await open();
    expect(screen.queryByTestId("map-sheet-grabber")).toBeNull();
    expect(StyleSheet.flatten(screen.getByTestId("map-sheet").props.style).maxHeight).toBe(480);
  });
});
