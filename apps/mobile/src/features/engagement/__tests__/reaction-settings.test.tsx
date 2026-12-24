import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { create, engagement } from "@tokuly/api";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { api } from "#/lib/api";
import { said } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import { ReactionSettingsScreen } from "../reaction-settings-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("#/features/session/account", () => ({
  ...jest.requireActual<object>("#/features/session/account"),
  currentAccount: () => ({ sessionId: "s1", userId: "u1", api: {} }),
  isActive: () => true,
}));

it("saves each switch as it moves, and puts it back when refused", async () => {
  const stored = create(engagement.ReactionSettingsSchema, {
    customEmoji: true,
    sensitiveEmoji: true,
  });
  const save = jest.fn(async ({ settings }: { settings: object }) => ({
    settings: { ...stored, ...settings },
  }));
  jest.mocked(api).mockReturnValue({
    service: () => ({
      getReactionSettings: async () => ({ settings: stored }),
      updateReactionSettings: save,
    }),
  } as never);
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 320, height: 640 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={testQueryClient()}>
        <ReactionSettingsScreen />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
  const custom = await screen.findByTestId("reaction-settings-custom");
  await fireEvent(custom, "valueChange", false);
  await waitFor(() =>
    expect(save).toHaveBeenCalledWith({ settings: { customEmoji: false, sensitiveEmoji: true } }),
  );
  // Without custom emoji the sensitive ones are off too, and cannot be moved.
  await waitFor(() =>
    expect(screen.getByTestId("reaction-settings-sensitive")).toHaveProp("value", false),
  );
  expect(screen.getByTestId("reaction-settings-sensitive")).toBeDisabled();

  save.mockRejectedValueOnce(new Error("offline"));
  await fireEvent(custom, "valueChange", true);
  await waitFor(() => expect(said).toHaveBeenCalled());
  await waitFor(() =>
    expect(screen.getByTestId("reaction-settings-custom")).toHaveProp("value", false),
  );
});
