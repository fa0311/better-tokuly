import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { create, identity } from "@tokuly/api";
import { type SettingsChange, withSettingsChange } from "@tokuly/core/settings";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { currentAccount } from "#/features/session/account";
import { api } from "#/lib/api";
import { testQueryClient } from "#/testing/query";
import { ThemeEditorScreen } from "../theme-editor-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("#/features/session/account", () => ({
  currentAccount: jest.fn(),
  isActive: jest.fn(() => true),
}));

async function open() {
  const saves: identity.AppearanceSettings[] = [];
  const state = {
    settings: create(identity.SettingsSchema, {
      appearance: {
        theme: "light",
        accentColor: "#7c5cff",
        customColors: { light: { ink: "#111111" }, dark: { ink: "#eeeeee" } },
      },
    }),
  };
  const service = {
    getSettings: async () => state,
    updateSettings: async (request: { appearanceChange: SettingsChange<"appearance"> }) => {
      state.settings = withSettingsChange(state.settings, "appearance", request.appearanceChange);
      if (state.settings.appearance) saves.push(state.settings.appearance);
      return state;
    },
  };
  const object = { service: () => service } as never;
  jest.mocked(api).mockReturnValue(object);
  jest.mocked(currentAccount).mockReturnValue({ sessionId: "s1", userId: "u1", api: object });
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 320, height: 640 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={testQueryClient()}>
        <ThemeEditorScreen />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
  await screen.findByTestId("theme-token-bg");
  return saves;
}

describe("the theme editor", () => {
  it("saves a typed colour once it is whole, and leaves the other colours and the other theme", async () => {
    const saves = await open();
    await fireEvent.press(screen.getByTestId("theme-token-bg"));
    await fireEvent.changeText(screen.getByTestId("theme-color-hex"), "#ffee");
    await fireEvent.changeText(screen.getByTestId("theme-color-hex"), "#FFEE00");
    await waitFor(() => expect(saves).toHaveLength(1));
    expect(saves[0]?.customColors).toMatchObject({
      light: { ink: "#111111", bg: "#ffee00" },
      dark: { ink: "#eeeeee" },
    });
    await fireEvent.press(screen.getByTestId("theme-color-reset"));
    await waitFor(() => expect(saves).toHaveLength(2));
    expect(saves[1]?.customColors?.light).toEqual({ ink: "#111111" });
  });

  it("changes nothing for a file that is no theme", async () => {
    const saves = await open();
    await fireEvent.press(screen.getByTestId("theme-import"));
    await fireEvent.changeText(screen.getByTestId("theme-import-json"), '{"light":{}}');
    await fireEvent.press(screen.getByTestId("theme-import-submit"));
    await screen.findByText("Tokulyのテーマファイルじゃないみたい。");
    await fireEvent.changeText(
      screen.getByTestId("theme-import-json"),
      '{"format":"tokuly-theme","light":{"bg":"#fafafa"}}',
    );
    await fireEvent.press(screen.getByTestId("theme-import-submit"));
    await waitFor(() => expect(saves).toHaveLength(1));
    expect(saves[0]?.customColors).toMatchObject({ light: { bg: "#fafafa" }, dark: {} });
  });
});
