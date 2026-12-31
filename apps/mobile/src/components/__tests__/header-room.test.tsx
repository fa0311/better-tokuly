import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { NavigationRouteContext } from "expo-router/react-navigation";
import type { ReactNode } from "react";
import { Dimensions, View } from "react-native";
import { HeaderTitle } from "../header-title";
import { NewButton } from "../new-button";

jest.mock("expo-router", () => ({ Stack: jest.requireActual("#/testing/header").Stack }));

const WORDS = "動画をアップロード";
const press = jest.fn();
const wide = (width: number) => ({ nativeEvent: { layout: { width, height: 24, x: 0, y: 0 } } });

function Header({ route, title }: { route: string; title: string }): ReactNode {
  return (
    <NavigationRouteContext.Provider value={{ key: route, name: route } as never}>
      <View testID="title">
        <HeaderTitle>{title}</HeaderTitle>
      </View>
      <NewButton testID="new" onPress={press}>
        {WORDS}
      </NewButton>
    </NavigationRouteContext.Provider>
  );
}

/** Lays the header out: the title's longest word and the button are this wide, in a window of `window`. */
async function drawn(longestWord: number, button: number, window: number) {
  jest
    .spyOn(Dimensions, "get")
    .mockReturnValue({ width: window, height: 640, scale: 1, fontScale: 1 });
  await render(<Header route={`r${longestWord}-${button}-${window}`} title="つくる" />);
  const words = screen.getAllByText("つくる", { includeHiddenElements: true }).at(-1);
  const whole = screen.getAllByText(WORDS, { includeHiddenElements: true }).at(-1);
  if (!words || !whole) throw new Error("not measured");
  await fireEvent(words, "layout", wide(longestWord));
  await fireEvent(whole, "layout", wide(button));
}

afterEach(() => jest.restoreAllMocks());

describe("a title and a new button in one header", () => {
  it("both keep their words where there is room", async () => {
    await drawn(60, 180, 400);
    expect(screen.getByText(WORDS)).toBeOnTheScreen();
  });

  it("the button's words go before a word of the title is broken, and are still said", async () => {
    await drawn(60, 190, 320);
    expect(screen.queryByText(WORDS)).toBeNull();
    const button = screen.getByRole("button", { name: WORDS });
    await act(() => fireEvent.press(button));
    expect(press).toHaveBeenCalled();
  });
});
