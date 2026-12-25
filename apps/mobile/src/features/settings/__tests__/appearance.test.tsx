import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { create, identity } from "@tokuly/api";
import { type SettingsChange, withSettingsChange } from "@tokuly/core/settings";
import { colors } from "@tokuly/core/tokens";
import * as Haptics from "expo-haptics";
import { Appearance, Pressable, Text } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { currentAccount } from "#/features/session/account";
import { api } from "#/lib/api";
import { useTheme } from "#/lib/theme";
import { said } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import { AccountTheme } from "../account-theme";
import { AppearanceScreen } from "../appearance-screen";
import { useFormatDistance, useHaptics } from "../preferences";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("#/features/session/account", () => ({
  currentAccount: jest.fn(),
  isActive: jest.fn(() => true),
}));
jest.mock("expo-router", () => ({ router: { push: jest.fn() }, useFocusEffect: jest.fn() }));
jest.mock("expo-haptics", () => ({
  impactAsync: jest.fn(async () => {}),
  ImpactFeedbackStyle: { Light: "light", Medium: "medium" },
}));

/** What the settings do elsewhere in the app. */
function Elsewhere() {
  const distance = useFormatDistance();
  const vibrate = useHaptics();
  return (
    <Pressable testID="grab" onPress={() => vibrate("medium")}>
      <Text testID="distance">{distance(5000)}</Text>
    </Pressable>
  );
}

function server() {
  const state = {
    refuse: false,
    offline: false,
    appearance: create(identity.AppearanceSettingsSchema, {
      theme: "system",
      accentColor: "#7c5cff",
      mapStyle: "tokuly",
      distanceUnit: "km",
      haptics: true,
      dopamineLevel: 4,
    }),
  };
  const answer = () => ({
    settings: create(identity.SettingsSchema, { appearance: state.appearance }),
  });
  const service = {
    getSettings: async () => {
      if (state.offline) throw new Error("no connection");
      return answer();
    },
    updateSettings: async (request: { appearanceChange: SettingsChange<"appearance"> }) => {
      if (state.offline) throw new Error("no connection");
      if (state.refuse) throw new Error("no");
      const stored = withSettingsChange(
        create(identity.SettingsSchema, { appearance: state.appearance }),
        "appearance",
        request.appearanceChange,
      );
      if (stored.appearance) state.appearance = stored.appearance;
      return answer();
    },
  };
  const object = { service: () => service } as never;
  jest.mocked(api).mockReturnValue(object);
  jest.mocked(currentAccount).mockReturnValue({ sessionId: "s1", userId: "u1", api: object });
  return state;
}

/** What is drawn above the signed-in app: the status bar, the sheets. */
function Above() {
  return <Text testID="above">{useTheme().dark ? "dark" : "light"}</Text>;
}

/** What a stack or the tabs hand their headers. */
function Header() {
  return <Text testID="header">{useTheme().colors.bg}</Text>;
}

async function open() {
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 320, height: 640 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={testQueryClient()}>
        <Above />
        <AccountTheme>
          <Header />
          <AppearanceScreen />
          <Elsewhere />
        </AccountTheme>
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
  await screen.findByTestId("appearance-theme-dark");
}

describe("the appearance settings", () => {
  let scheme: jest.SpyInstance;
  beforeEach(() => {
    scheme = jest.spyOn(Appearance, "setColorScheme").mockImplementation(() => {});
  });
  afterEach(() => scheme.mockRestore());

  it("put the whole app in the chosen theme, and give it back to the device on leaving", async () => {
    const stored = server();
    await open();
    await fireEvent.press(screen.getByTestId("appearance-theme-dark"));
    await waitFor(() => expect(scheme).toHaveBeenLastCalledWith("dark"));
    await waitFor(() => expect(stored.appearance.theme).toBe("dark"));
    await screen.unmount();
    expect(scheme).toHaveBeenLastCalledWith("auto");
  });

  it("draw everything in the chosen theme, whether or not the system answers", async () => {
    // `setColorScheme` does nothing here: the device stays light, and nobody hears of a change.
    server();
    await open();
    expect(screen.getByTestId("header")).toHaveTextContent(colors.light.bg);
    await fireEvent.press(screen.getByTestId("appearance-theme-dark"));
    await waitFor(() => expect(screen.getByTestId("header")).toHaveTextContent(colors.dark.bg));
    expect(screen.getByTestId("above")).toHaveTextContent("dark");
    await fireEvent.press(screen.getByTestId("appearance-theme-system"));
    await waitFor(() => expect(screen.getByTestId("header")).toHaveTextContent(colors.light.bg));
    expect(screen.getByTestId("above")).toHaveTextContent("light");
  });

  it("apply the unit and the vibration where they are used", async () => {
    server();
    await open();
    expect(screen.getByTestId("distance")).toHaveTextContent("5.0 km");
    await fireEvent.press(screen.getByTestId("appearance-distance-unit"));
    await fireEvent.press(screen.getByTestId("appearance-distance-unit-mi"));
    expect(screen.getByTestId("distance")).toHaveTextContent("3.1 mi");

    await fireEvent.press(screen.getByTestId("grab"));
    expect(Haptics.impactAsync).toHaveBeenCalledTimes(1);
    await fireEvent(screen.getByTestId("appearance-haptics"), "valueChange", false);
    await fireEvent.press(screen.getByTestId("grab"));
    expect(Haptics.impactAsync).toHaveBeenCalledTimes(1);
  });

  it("change only what was changed, also when the web changed something meanwhile", async () => {
    const stored = server();
    await open();
    stored.appearance = create(identity.AppearanceSettingsSchema, {
      ...stored.appearance,
      dopamineLevel: 0,
      mapStyle: "mono",
      customColors: create(identity.ThemeColorsSchema, {
        light: { brand: "#d02060", ink: "#111111" },
      }),
    });
    await fireEvent.press(screen.getByTestId("appearance-accent-pink"));
    await waitFor(() => expect(stored.appearance.accentColor).not.toBe("#7c5cff"));
    expect(stored.appearance).toMatchObject({ dopamineLevel: 0, mapStyle: "mono" });
    // The theme editor's colours too, apart from the brand, which follows the new accent.
    expect(stored.appearance.customColors?.light).toEqual({ ink: "#111111" });
  });

  it("go back to what the server has when it refuses, and say so", async () => {
    server().refuse = true;
    await open();
    await fireEvent(screen.getByTestId("appearance-haptics"), "valueChange", false);
    await waitFor(() => expect(said).toHaveBeenCalled());
    await waitFor(() => expect(screen.getByTestId("appearance-haptics")).toHaveProp("value", true));
  });

  it("do not go on showing what was never saved without a connection", async () => {
    const stored = server();
    await open();
    stored.offline = true;
    await fireEvent.press(screen.getByTestId("appearance-theme-light"));
    await waitFor(() => expect(scheme).toHaveBeenLastCalledWith("auto"));
    expect(screen.getByTestId("appearance-theme-system")).toBeChecked();
  });
});
