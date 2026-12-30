import { act, fireEvent, render, screen, within } from "@testing-library/react-native";
import { useState } from "react";
import { Platform, StyleSheet, Text } from "react-native";
import { Pressable } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { FullScreenModal, FullScreenOverAll } from "../full-screen-modal";
import { Sheet } from "../sheet";
import { StaysOver, UrgentCard, useUrgentEnd } from "../urgent";

const onAnswer = jest.fn();

/** Rings for as long as nobody answered: what it knows is not in the card. */
function Ringing() {
  const [presses, setPresses] = useState(0);
  return (
    <UrgentCard testID="ringing">
      <Pressable
        testID="answer"
        onPress={() => {
          setPresses(presses + 1);
          onAnswer(presses + 1);
        }}
      >
        <Text>{`presses ${presses}`}</Text>
      </Pressable>
    </UrgentCard>
  );
}

const End = () => <Text testID="end">{useUrgentEnd()}</Text>;

const app = ({ photo = false, sheet = false, call = false, player = false }) => (
  <SafeAreaProvider
    initialMetrics={{
      frame: { x: 0, y: 0, width: 360, height: 720 },
      insets: { top: 24, left: 0, right: 0, bottom: 0 },
    }}
  >
    <End />
    <Ringing />
    {player && (
      <StaysOver testID="player">
        <Text>in a call</Text>
      </StaysOver>
    )}
    <FullScreenModal visible={photo} onClose={() => {}}>
      <Text testID="photo">a photo</Text>
      <Sheet visible={sheet} onClose={() => {}} testID="sheet">
        <Text>a form</Text>
      </Sheet>
    </FullScreenModal>
    <FullScreenOverAll visible={call} onClose={() => {}}>
      <Text testID="call">a call</Text>
    </FullScreenOverAll>
  </SafeAreaProvider>
);

/** Where the card lies, and in which window: it is in the modal, the sheet or neither. */
const place = () => {
  let card = screen.getByTestId("ringing").parent;
  while (card && StyleSheet.flatten(card.props.style)?.top === undefined) card = card.parent;
  return StyleSheet.flatten(card?.props.style).top;
};
const windowsWith = (testID = "ringing") =>
  screen
    .queryAllByTestId(/^window-/)
    .filter((window) => within(window).queryByTestId(testID))
    .map((window) => window.props.testID);

jest.mock("../toast-area", () => {
  const { createElement } = jest.requireActual<typeof import("react")>("react");
  const { View } = jest.requireActual<typeof import("react-native")>("react-native");
  return {
    ToastArea: ({ inSheet, children }: { inSheet: boolean; children: React.ReactNode }) =>
      createElement(View, { testID: inSheet ? "window-sheet" : "window-modal" }, children),
  };
});

describe("what has to be answered, on Android", () => {
  const { OS } = Platform;
  beforeEach(() => {
    Platform.OS = "android";
    onAnswer.mockClear();
  });
  afterEach(() => {
    Platform.OS = OS;
  });

  it("is drawn in the window in front, in one place, and keeps what it knows", async () => {
    const { rerender } = await render(app({}));
    expect(windowsWith()).toEqual([]);
    const top = place();
    await act(() => fireEvent.press(screen.getByTestId("answer")));

    await rerender(app({ photo: true }));
    expect(windowsWith()).toEqual(["window-modal"]);
    expect(screen.getAllByTestId("ringing")).toHaveLength(1);
    expect(place()).toBe(top);
    await act(() => fireEvent.press(screen.getByTestId("answer")));
    expect(onAnswer).toHaveBeenLastCalledWith(2);

    await rerender(app({ photo: true, sheet: true }));
    expect(windowsWith()).toEqual(["window-sheet"]);
    expect(place()).toBe(top);

    await rerender(app({ photo: true, call: true }));
    expect(windowsWith()).toEqual(["window-modal"]);
    await rerender(app({}));
    expect(windowsWith()).toEqual([]);
    expect(screen.getByText("presses 2")).toBeOnTheScreen();
    expect(place()).toBe(top);
  });

  it("says how far down it reaches to the window it is in, and to no other", async () => {
    const lay = () =>
      act(() => {
        let card = screen.getByTestId("ringing").parent;
        while (card && !card.props.onLayout) card = card.parent;
        card?.props.onLayout({ nativeEvent: { layout: { height: 72 } } });
      });
    const { rerender } = await render(app({}));
    await lay();
    expect(screen.getByTestId("end")).toHaveTextContent(String(place() + 72));
    await rerender(app({ photo: true }));
    await lay();
    expect(screen.getByTestId("end")).toHaveTextContent("0");
  });

  it("has what stays in the window that fills the screen, under its bar, and rings under that", async () => {
    const at = () => StyleSheet.flatten(screen.getByTestId("player").props.style);
    const { rerender } = await render(app({ player: true }));
    expect(windowsWith("player")).toEqual([]);
    expect(at()).toMatchObject({ bottom: 76 });
    const free = place();

    await rerender(app({ player: true, photo: true }));
    expect(windowsWith("player")).toEqual(["window-modal"]);
    expect(at()).toMatchObject({ top: free });
    await fireEvent(screen.getByTestId("player"), "layout", {
      nativeEvent: { layout: { height: 48 } },
    });
    expect(place()).toBe(free + 48 + 8);

    // A sheet lies over it, as over a page.
    await rerender(app({ player: true, photo: true, sheet: true }));
    expect(windowsWith("player")).toEqual(["window-modal"]);
    await rerender(app({ player: true }));
    expect(windowsWith("player")).toEqual([]);
    expect(at()).toMatchObject({ bottom: 76 });
  });
});
