import { act, render, screen } from "@testing-library/react-native";
import { NavigationContext } from "expo-router/react-navigation";
import type { ComponentProps, ReactNode } from "react";
import { Text, View } from "react-native";
import { useChosenScheme } from "#/lib/theme";
import { FullScreenModal } from "../full-screen-modal";
import { DarkStage } from "../stage";
import { SystemBars } from "../system-bars";

// Each bar as the element that asks for it: the last one drawn is the one that counts.
jest.mock("expo-status-bar", () => {
  const { createElement } = jest.requireActual<typeof import("react")>("react");
  const { View } = jest.requireActual<typeof import("react-native")>("react-native");
  return {
    StatusBar: ({ style }: { style: string }) =>
      createElement(View, { testID: "status", accessibilityLabel: style }),
  };
});
jest.mock("expo-navigation-bar", () => {
  const { createElement } = jest.requireActual<typeof import("react")>("react");
  const { View } = jest.requireActual<typeof import("react-native")>("react-native");
  return {
    NavigationBar: ({ style }: { style: string }) =>
      createElement(View, { testID: "navigation", accessibilityLabel: style }),
  };
});

const bars = () =>
  ["status", "navigation"].map(
    (bar) => screen.getAllByTestId(bar).at(-1)?.props.accessibilityLabel as string,
  );

/** A screen of a navigator that can get another one in front of it. */
function screenOf() {
  const told: Record<string, () => void> = {};
  const navigation = {
    isFocused: () => true,
    addListener: (event: string, heard: () => void) => {
      told[event] = heard;
      return () => {};
    },
  } as unknown as NonNullable<ComponentProps<typeof NavigationContext>["value"]>;
  return {
    told,
    In: ({ children }: { children: ReactNode }) => (
      <NavigationContext value={navigation}>{children}</NavigationContext>
    ),
  };
}

const app = (page: ReactNode) => (
  <>
    <SystemBars />
    {page}
  </>
);

beforeEach(() => useChosenScheme.setState({ scheme: "light" }));

describe("the system's bars", () => {
  it("are the theme's, and light on what is dark for as long as it is there", async () => {
    const { rerender } = await render(app(<Text>ノート</Text>));
    expect(bars()).toEqual(["dark", "dark"]);
    await rerender(app(<DarkStage>{null}</DarkStage>));
    expect(bars()).toEqual(["light", "light"]);
    await act(async () => useChosenScheme.setState({ scheme: "dark" }));
    expect(bars()).toEqual(["light", "light"]);
    await act(async () => useChosenScheme.setState({ scheme: "light" }));
    expect(bars()).toEqual(["light", "light"]);
    await rerender(app(<Text>ノート</Text>));
    expect(bars()).toEqual(["dark", "dark"]);
  });

  it("keep the theme where the dark surface does not reach", async () => {
    const { rerender } = await render(app(<DarkStage bars="none">{null}</DarkStage>));
    expect(bars()).toEqual(["dark", "dark"]);
    await rerender(app(<DarkStage bars="bottom">{null}</DarkStage>));
    expect(bars()).toEqual(["dark", "light"]);
  });

  it("are those of the screen in front", async () => {
    const { told, In } = screenOf();
    await render(
      app(
        <In>
          <DarkStage>{null}</DarkStage>
        </In>,
      ),
    );
    expect(bars()).toEqual(["light", "light"]);
    await act(async () => told.blur?.());
    expect(bars()).toEqual(["dark", "dark"]);
    await act(async () => told.focus?.());
    expect(bars()).toEqual(["light", "light"]);
  });

  it("are the theme's in a full-screen modal over a dark surface, unless it is dark itself", async () => {
    const over = (inside: ReactNode) =>
      app(
        <>
          <View>
            <SystemBars on="dark" />
          </View>
          <FullScreenModal visible onClose={() => {}}>
            {inside}
          </FullScreenModal>
        </>,
      );
    const { rerender } = await render(over(<Text>字幕</Text>));
    expect(bars()).toEqual(["dark", "dark"]);
    await rerender(over(<SystemBars on="dark" />));
    expect(bars()).toEqual(["light", "light"]);
  });
});
