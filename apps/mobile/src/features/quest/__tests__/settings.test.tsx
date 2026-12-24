import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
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

async function open(updatePreferences: jest.Mock, preferences: () => quest.Preferences) {
  jest.mocked(api).mockReturnValue({
    service: () => ({
      getPreferences: async () => ({ preferences: preferences() }),
      updatePreferences,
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
        <QuestSettingsScreen />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
}

/** A row is drawn again a moment after what it shows changed: the query client tells in a batch. */
const shows = (id: string, value: boolean) =>
  waitFor(() => expect(screen.getByTestId(id)).toHaveProp("value", value));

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
  await open(update, () => preferences);
  await fireEvent(await screen.findByTestId("quest-settings-profile"), "valueChange", false);
  await waitFor(() => expect(update).toHaveBeenCalledWith({ showOnProfile: false }));
  await shows("quest-settings-profile", false);

  update.mockRejectedValueOnce(new Error("offline"));
  await fireEvent(screen.getByTestId("quest-settings-leaderboards"), "valueChange", false);
  await waitFor(() => expect(said).toHaveBeenCalled());
  await shows("quest-settings-leaderboards", true);
});

it("keeps what another switch saved when a slower one is refused", async () => {
  const stored = create(quest.PreferencesSchema, {
    showOnLeaderboards: true,
    showOnProfile: true,
    streakReminders: false,
  });
  let refuse: (error: Error) => void = () => {};
  const update = jest.fn((change: Partial<quest.Preferences>) =>
    "showOnLeaderboards" in change
      ? new Promise((_, reject) => (refuse = reject))
      : Promise.resolve({ preferences: { ...stored, ...change } }),
  );
  await open(update, () => stored);
  await fireEvent(await screen.findByTestId("quest-settings-leaderboards"), "valueChange", false);
  await fireEvent(screen.getByTestId("quest-settings-profile"), "valueChange", false);
  await waitFor(() => expect(update).toHaveBeenCalledTimes(2));
  // The answer to one does not move the other, still on its way.
  await shows("quest-settings-leaderboards", false);
  await act(async () => refuse(new Error("offline")));
  await shows("quest-settings-leaderboards", true);
  await shows("quest-settings-profile", false);
});
