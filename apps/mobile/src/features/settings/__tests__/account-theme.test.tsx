import { QueryClientProvider } from "@tanstack/react-query";
import { act, render, screen, waitFor } from "@testing-library/react-native";
import { create, identity } from "@tokuly/api";
import { accentTokens, wordShades } from "@tokuly/core/theme";
import { colors, palettes } from "@tokuly/core/tokens";
import { Text } from "react-native";
import { api } from "#/lib/api";
import { useTheme } from "#/lib/theme";
import { startIn } from "#/platform/start-theme";
import { testQueryClient } from "#/testing/query";
import { AccountTheme } from "../account-theme";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("#/platform/start-theme", () => ({ startIn: jest.fn() }));

/** What a component reads as its colours: over the app's screens, as the toasts are. */
function Probe() {
  const { colors } = useTheme();
  return <Text testID="probe">{JSON.stringify(colors)}</Text>;
}

async function themed(
  appearance: Parameters<typeof create<typeof identity.AppearanceSettingsSchema>>[1],
) {
  const settings = create(identity.SettingsSchema, {
    appearance: create(identity.AppearanceSettingsSchema, appearance),
  });
  jest
    .mocked(api)
    .mockReturnValue({ service: () => ({ getSettings: async () => ({ settings }) }) } as never);
  await render(
    <QueryClientProvider client={testQueryClient()}>
      <AccountTheme>
        <Text>app</Text>
      </AccountTheme>
      <Probe />
    </QueryClientProvider>,
  );
}

/** The colours read, once the settings have loaded. */
const colorsRead = () =>
  JSON.parse(String(screen.getByTestId("probe").props.children)) as Record<string, string>;

describe("the account's colours on the phone", () => {
  it("recolour the tokens the theme editor changed, and keep only valid ones", async () => {
    await themed({
      accentColor: "#12a36b",
      customColors: {
        light: { bg: "#FFF4E0", ink: "red", sparkle: "#000000" },
        dark: { ink: "#ffe0f0" },
      },
    });
    const accent = accentTokens("#12a36b").light;
    const theme = {
      ...colors.light,
      brand: accent.brand,
      "brand-strong": accent.brandStrong,
      "brand-soft": accent.brandSoft,
      "on-brand": accent.onBrand,
      bg: "#fff4e0",
    };
    // The words get shades that read on the account's own surfaces.
    await waitFor(() => expect(colorsRead()).toEqual({ ...theme, ...wordShades(theme) }));
  });

  it("are the shipped tokens for an account that changed nothing", async () => {
    await themed({ accentColor: "" });
    await screen.findByTestId("probe");
    expect(colorsRead()).toEqual(palettes.light);
  });

  it("go with the account", async () => {
    await themed({ accentColor: "#12a36b" });
    await waitFor(() => expect(colorsRead().brand).toBe(accentTokens("#12a36b").light.brand));
    await screen.rerender(<Probe />);
    expect(colorsRead()).toEqual(palettes.light);
  });
});

describe("the splash", () => {
  const settle = () => act(async () => {});
  beforeEach(() => jest.mocked(startIn).mockClear());

  it("is told the choice once it is known, and that it went with the account", async () => {
    await themed({ theme: "dark" });
    await waitFor(() => expect(startIn).toHaveBeenCalled());
    await settle();
    expect(jest.mocked(startIn).mock.calls).toEqual([["dark"]]);
    await screen.rerender(<Probe />);
    expect(jest.mocked(startIn).mock.calls).toEqual([["dark"], [null]]);
  });

  it("follows the device where the account does", async () => {
    await themed({ theme: "system" });
    await waitFor(() => expect(startIn).toHaveBeenCalledWith(null));
  });
});
