import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { api } from "#/lib/api";
import { said } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import { FollowSettingsScreen } from "../follow-settings-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("expo-router", () => ({ router: { push: jest.fn() }, Stack: { Screen: () => null } }));
jest.mock("#/features/session/account", () => ({
  ...jest.requireActual<object>("#/features/session/account"),
  currentAccount: () => ({ sessionId: "s1", userId: "u1", api: {} }),
  isActive: () => true,
}));

/** `here` people and `elsewhere` accounts of other servers wait. */
async function open(here: number, elsewhere: number, update: jest.Mock) {
  let locked = true;
  jest.mocked(api).mockReturnValue({
    service: () => ({
      getFollowSettings: async () => ({
        settings: { locked },
        pendingRequestCount: locked ? here : 0,
      }),
      listFollowRequests: async () => ({ requests: [], incomingCount: locked ? here : 0 }),
      listRemoteFollowRequests: async () => ({ requests: [], total: locked ? elsewhere : 0 }),
      updateFollowSettings: async (request: { settings: { locked: boolean } }) => {
        const answer = await update(request);
        locked = request.settings.locked;
        return { settings: { locked }, ...answer };
      },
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
        <FollowSettingsScreen />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
  const lock = await screen.findByTestId("follow-settings-lock");
  await waitFor(() => expect(lock).toBeEnabled());
  return lock;
}

describe("the 鍵アカウント switch", () => {
  it("asks before letting in everyone who waits", async () => {
    const update = jest.fn(async () => ({}));
    const lock = await open(2, 3, update);
    await fireEvent(lock, "valueChange", false);
    expect(update).not.toHaveBeenCalled();
    expect(await screen.findByText(/待っている5件のリクエスト/)).toBeOnTheScreen();
    await fireEvent.press(await screen.findByTestId("confirm-ok"));
    await waitFor(() => expect(update).toHaveBeenCalledWith({ settings: { locked: false } }));
    await waitFor(() =>
      expect(screen.getByTestId("follow-settings-lock")).toHaveProp("value", false),
    );
    expect(said).toHaveBeenCalledWith("鍵を外したよ！待っていたリクエストは順番に承認されるよ");
  });

  it("stays as the server has it when the change is refused", async () => {
    const update = jest.fn(async () => {
      throw new Error("offline");
    });
    const lock = await open(0, 0, update);
    await fireEvent(lock, "valueChange", false);
    await waitFor(() => expect(said).toHaveBeenCalled());
    expect(screen.getByTestId("follow-settings-lock")).toHaveProp("value", true);
  });
});
