import { fireEvent, render, screen } from "@testing-library/react-native";
import type { ComponentProps } from "react";
import { StyleSheet } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useCreate } from "#/features/create/store";
import { TabBar } from "../tab-bar";

jest.mock("#/features/session/store", () => ({ useMe: () => undefined }));

type Props = ComponentProps<typeof TabBar>;

/** The tab bar over two tabs, the map open; what it told the navigator. */
async function show() {
  const routes = [
    { key: "map-1", name: "map" },
    { key: "chats-1", name: "chats" },
  ];
  const emitted: string[] = [];
  const navigateToTab = jest.fn();
  const props = {
    state: { index: 0, routes },
    descriptors: Object.fromEntries(
      routes.map((route) => [
        route.key,
        { options: { title: route.name, tabBarButtonTestID: `tab-${route.name}` } },
      ]),
    ),
    emitter: {
      emit: (event: { type: string; target: string }) => {
        emitted.push(`${event.type} ${event.target}`);
        return { defaultPrevented: false };
      },
    },
    navigateToTab,
  } as unknown as Props;
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 390, height: 844 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <TabBar {...props} />
    </SafeAreaProvider>,
  );
  return { emitted, navigateToTab };
}

describe("the tab bar", () => {
  it("opens a tab on a press", async () => {
    const { emitted, navigateToTab } = await show();
    await fireEvent.press(screen.getByTestId("tab-chats"));
    expect(emitted).toEqual(["tabPress chats-1"]);
    expect(navigateToTab).toHaveBeenCalledWith("chats-1");
  });

  // #358: right after sign-in a press could last past the long-press delay (the phone busy
  // between finger down and up), and the tab stayed where it was.
  it("opens a tab on a press that lasted, too", async () => {
    const { emitted, navigateToTab } = await show();
    await fireEvent(screen.getByTestId("tab-chats"), "longPress");
    expect(emitted).toEqual(["tabLongPress chats-1", "tabPress chats-1"]);
    expect(navigateToTab).toHaveBeenCalledWith("chats-1");
  });

  it("does not navigate to the tab that is open", async () => {
    const { navigateToTab } = await show();
    await fireEvent.press(screen.getByTestId("tab-map"));
    expect(navigateToTab).not.toHaveBeenCalled();
  });

  it("is a row at the foot of the map it floats over, no taller than itself", async () => {
    await show();
    const style = StyleSheet.flatten(screen.getByTestId("tab-bar").props.style);
    expect(style).toMatchObject({ position: "absolute", bottom: 0, alignItems: "center" });
    expect(style.top).toBeUndefined();
  });

  it("has the create button beside it, which opens the sheet with what the tab is about", async () => {
    await show();
    useCreate.setState({ read: () => ({ here: { lat: 35.66, lng: 139.7 } }) });
    await fireEvent.press(screen.getByTestId("create"));
    expect(useCreate.getState()).toMatchObject({
      open: true,
      subject: { here: { lat: 35.66, lng: 139.7 } },
    });
  });
});
