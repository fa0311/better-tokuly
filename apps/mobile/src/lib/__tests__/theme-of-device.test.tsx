import { act, render, screen } from "@testing-library/react-native";
import { colors } from "@tokuly/core/tokens";
import { useState } from "react";
import { Text } from "react-native";
import { create } from "zustand";
import { useAccountLook, useTheme } from "#/lib/theme";

/** The device's light or dark, as React Native's hook answers it; its jest preset says "light" always. */
const mockDevice = create<{ scheme: "light" | "dark" }>(() => ({ scheme: "light" }));
jest.mock("react-native/Libraries/Utilities/useColorScheme", () => ({
  __esModule: true,
  default: () => mockDevice((state) => state.scheme),
}));

let screens = 0;

/** A page: what it is drawn in, and which mounting of it this is. */
function Page() {
  const [mounted] = useState(() => ++screens);
  return <Text testID="page">{`${mounted} ${useTheme().colors.bg}`}</Text>;
}

const deviceTurns = (scheme: "light" | "dark") => act(async () => mockDevice.setState({ scheme }));

const choose = (scheme?: "light" | "dark") => act(async () => useAccountLook.setState({ scheme }));

beforeEach(async () => {
  screens = 0;
  await deviceTurns("light");
  await choose(undefined);
});

it("turns with the device while the page stays as it is", async () => {
  await render(<Page />);
  expect(screen.getByTestId("page")).toHaveTextContent(`1 ${colors.light.bg}`);
  await deviceTurns("dark");
  expect(screen.getByTestId("page")).toHaveTextContent(`1 ${colors.dark.bg}`);
  await deviceTurns("light");
  expect(screen.getByTestId("page")).toHaveTextContent(`1 ${colors.light.bg}`);
});

it("is in the device's theme from the first frame", async () => {
  await deviceTurns("dark");
  await render(<Page />);
  expect(screen.getByTestId("page")).toHaveTextContent(`1 ${colors.dark.bg}`);
});

it("stays as the person chose it, whatever the device says", async () => {
  await choose("light");
  await render(<Page />);
  await deviceTurns("dark");
  expect(screen.getByTestId("page")).toHaveTextContent(`1 ${colors.light.bg}`);
  await choose(undefined);
  expect(screen.getByTestId("page")).toHaveTextContent(`1 ${colors.dark.bg}`);
});
