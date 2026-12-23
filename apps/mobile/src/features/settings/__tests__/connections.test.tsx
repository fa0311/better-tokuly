import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { Code, ConnectError } from "@tokuly/api";
import { router } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import type { ReactElement } from "react";
import { currentAccount } from "#/features/session/account";
import { api } from "#/lib/api";
import { WEB_URL } from "#/lib/config";
import { screenFor } from "#/seams/links";
import { answerNextConfirm } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import { ConnectionCallbackScreen, ConnectionsScreen } from "../connections-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
const mockAccounts = jest.fn();
const mockSwitch = jest.fn();
jest.mock("#/features/session/device-accounts", () => ({
  useDeviceAccounts: (state: string) => mockAccounts(state),
}));
jest.mock("#/features/session/session", () => ({
  switchAccount: (...asked: unknown[]) => mockSwitch(...asked),
}));
jest.mock("#/features/session/account", () => ({
  currentAccount: jest.fn(),
  isActive: () => true,
}));
jest.mock("expo-router", () => ({ router: { push: jest.fn(), replace: jest.fn() } }));
jest.mock("expo-web-browser", () => ({
  openBrowserAsync: jest.fn(async () => ({})),
  dismissBrowser: jest.fn(async () => ({})),
}));

const refused = (reason: string) =>
  new ConnectError(reason, Code.FailedPrecondition, { "x-tokuly-error": reason });

async function open(element: ReactElement, service: Record<string, jest.Mock>) {
  const object = { service: () => service };
  jest.mocked(api).mockReturnValue(object as never);
  jest
    .mocked(currentAccount)
    .mockReturnValue({ sessionId: "here", userId: "u1", api: object as never });
  await render(<QueryClientProvider client={testQueryClient()}>{element}</QueryClientProvider>);
}

const list = (connections: object[], availableProviders = ["spotify"]) =>
  jest.fn(async () => ({ connections, availableProviders }));

beforeEach(() => jest.clearAllMocks());

describe("connected services", () => {
  it("opens the provider's page, which leads back to this server", async () => {
    const beginConnection = jest.fn(async () => ({ authorizationUrl: "https://provider.example" }));
    await open(<ConnectionsScreen />, { listConnections: list([]), beginConnection });
    await fireEvent.press(await screen.findByTestId("connection-spotify-connect"));
    await waitFor(() =>
      expect(WebBrowser.openBrowserAsync).toHaveBeenCalledWith("https://provider.example"),
    );
    expect(beginConnection).toHaveBeenCalledWith({
      provider: "spotify",
      redirectUri: `${WEB_URL}/settings/connections/callback/spotify`,
    });
  });

  it("offers nothing to press when the server is not set up for it", async () => {
    await open(<ConnectionsScreen />, { listConnections: list([], []) });
    await screen.findByTestId("connection-spotify");
    expect(screen.queryByTestId("connection-spotify-connect")).toBeNull();
  });

  it("disconnects only after asking", async () => {
    const deleteConnection = jest.fn(async () => ({}));
    await open(<ConnectionsScreen />, {
      listConnections: list([{ provider: "spotify", accountName: "listener" }]),
      deleteConnection,
    });
    await fireEvent.press(await screen.findByTestId("connection-spotify-disconnect"));
    expect(deleteConnection).not.toHaveBeenCalled();
    await answerNextConfirm(true);
    await waitFor(() => expect(deleteConnection).toHaveBeenCalledWith({ provider: "spotify" }));
  });
});

describe("the way back from a provider", () => {
  const back = (given: Partial<Parameters<typeof ConnectionCallbackScreen>[0]>) => (
    <ConnectionCallbackScreen provider="spotify" code="c" state="s" error="" {...given} />
  );

  it("is the app's screen for the address the provider was given, with its answer", () => {
    expect(screenFor("/settings/connections/callback/spotify?code=c&state=s")).toBe(
      "/settings/connection-callback?provider=spotify&code=c&state=s",
    );
  });

  it("finishes once and returns to the list", async () => {
    const finishConnection = jest.fn(async () => ({ connection: { provider: "spotify" } }));
    await open(back({}), { finishConnection });
    await waitFor(() => expect(router.replace).toHaveBeenCalledWith("/settings/connections"));
    expect(finishConnection).toHaveBeenCalledTimes(1);
    expect(finishConnection).toHaveBeenCalledWith({ provider: "spotify", code: "c", state: "s" });
    expect(WebBrowser.dismissBrowser).toHaveBeenCalled();
  });

  it.each([
    ["declined", { error: "access_denied", code: "" }],
    ["without a state", { state: "" }],
    ["of a service that is not known", { provider: "other" }],
  ])("%s asks the server for nothing", async (_, given) => {
    const finishConnection = jest.fn();
    await open(back(given), { finishConnection });
    await screen.findByTestId("connection-back");
    expect(finishConnection).not.toHaveBeenCalled();
  });

  it("says why it failed and leads back", async () => {
    await open(back({}), {
      finishConnection: jest.fn(async () => Promise.reject(refused("CONNECTION_EXPIRED"))),
    });
    await fireEvent.press(await screen.findByTestId("connection-back"));
    expect(router.replace).toHaveBeenCalledWith("/settings/connections");
  });

  describe("begun with another account", () => {
    const here = "/settings/connection-callback?provider=spotify&code=c&state=s";
    const began = { sessionId: "s-main", beganConnection: true, user: { handle: "main" } };
    const inUse = { sessionId: "here", active: true, user: { handle: "other" } };
    const show = async (accounts: object[]) => {
      mockAccounts.mockReturnValue({ data: { accounts } });
      const finishConnection = jest.fn(async () =>
        Promise.reject(refused("CONNECTION_OF_ANOTHER_ACCOUNT")),
      );
      await open(back({}), { finishConnection });
    };

    it("offers to switch to it, and comes back here as that account", async () => {
      mockSwitch.mockResolvedValue("switched");
      await show([inUse, began]);
      await fireEvent.press(await screen.findByTestId("connection-switch"));
      await waitFor(() => expect(mockSwitch).toHaveBeenCalledWith("s-main", undefined, here));
      expect(mockAccounts).toHaveBeenCalledWith("s");
    });

    it("asks for its second factor first", async () => {
      mockSwitch.mockResolvedValue("switched");
      await show([inUse, { ...began, mfaRequired: true }]);
      await fireEvent.press(await screen.findByTestId("connection-switch"));
      expect(mockSwitch).not.toHaveBeenCalled();
      await fireEvent.changeText(await screen.findByTestId("switch-code"), "123456");
      await fireEvent.press(screen.getByTestId("switch-code-submit"));
      await waitFor(() => expect(mockSwitch).toHaveBeenCalledWith("s-main", "123456", here));
    });

    it("leads to its sign-in when it is not on this device, without naming it", async () => {
      await show([inUse]);
      await fireEvent.press(await screen.findByTestId("connection-sign-in"));
      expect(router.push).toHaveBeenCalledWith({
        pathname: "/add-account",
        params: { next: here },
      });
      expect(screen.queryByTestId("connection-switch")).toBeNull();
    });
  });
});
