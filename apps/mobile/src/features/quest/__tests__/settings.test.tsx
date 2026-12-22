import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { create, quest } from "@tokuly/api";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { api } from "#/lib/api";
import { said } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import { QuestSettingsScreen } from "../settings-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("#/features/session/account", () => ({
  ...jest.requireActual<object>("#/features/session/account"),
  currentAccount: () => ({ sessionId: "s1", userId: "u1", api: {} }),
  isActive: () => true,
}));

it("sends only the switch that moved, and puts it back when refused", async () => {
  let preferences = create(quest.PreferencesSchema, {
    showOnLeaderboards: true,
    showOnProfile: true,
    streakReminders: false,
  });
  const update = jest.fn(async (change: Partial<quest.Preferences>) => {
    preferences = { ...preferences, ...change };
    return { preferences };
  });
  jest.mocked(api).mockReturnValue({
    service: () => ({ getPreferences: async () => ({ preferences }), updatePreferences: update }),
  } as never);
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 320, height: 640 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={testQueryClient()}>
        <QuestSettingsScreen />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
  await fireEvent(await screen.findByTestId("quest-settings-profile"), "valueChange", false);
  await waitFor(() => expect(update).toHaveBeenCalledWith({ showOnProfile: false }));
  expect(screen.getByTestId("quest-settings-profile")).toHaveProp("value", false);

  update.mockRejectedValueOnce(new Error("offline"));
  await fireEvent(screen.getByTestId("quest-settings-leaderboards"), "valueChange", false);
  await waitFor(() => expect(said).toHaveBeenCalled());
  expect(screen.getByTestId("quest-settings-leaderboards")).toHaveProp("value", true);
});
