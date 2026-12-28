import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { Code, ConnectError, common, create, identity } from "@tokuly/api";
import * as WebBrowser from "expo-web-browser";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { currentAccount } from "#/features/session/account";
import { useSessionStore } from "#/features/session/store";
import { api, authClient } from "#/lib/api";
import { platform } from "#/platform/device";
import { type MadePasskey, makePasskey, makesPasskeys } from "#/platform/passkeys";
import { answerNextConfirm } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import { PasskeysSection } from "../passkeys-section";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("#/lib/config", () => ({
  ...jest.requireActual("#/lib/config"),
  BUILT_FOR_THIS_SERVER: true,
}));
jest.mock("#/features/session/account", () => ({
  currentAccount: jest.fn(),
  isActive: () => true,
}));
jest.mock("#/platform/passkeys", () => ({ makePasskey: jest.fn(), makesPasskeys: jest.fn() }));
jest.mock("expo-web-browser", () => ({ openBrowserAsync: jest.fn(async () => {}) }));

const ME = create(identity.MeSchema, { hasPassword: true });

async function open({
  apps = [platform],
  available = true,
  build = true,
  made = { credentialJson: '{"id":"x"}' } as MadePasskey,
  begin = async () => ({ challengeId: "c1", optionsJson: "{}" }),
}: {
  apps?: common.Platform[];
  available?: boolean;
  build?: boolean;
  made?: MadePasskey;
  begin?: () => Promise<unknown>;
} = {}) {
  const service = {
    listPasskeys: jest.fn(async () => ({ passkeys: [{ id: "p1", name: "Laptop" }] })),
    deletePasskey: jest.fn(async () => ({})),
    beginPasskeyRegistration: jest.fn(begin),
    finishPasskeyRegistration: jest.fn(async () => ({})),
    getMe: async () => ({ me: ME }),
  };
  const object = { service: () => service, session: { updateMe: jest.fn() } };
  jest.mocked(api).mockReturnValue(object as never);
  jest.mocked(authClient).mockReturnValue({
    getAuthCapabilities: async () => ({
      capabilities: { passkeysAvailable: available, passkeyAppPlatforms: apps },
    }),
  } as never);
  jest.mocked(currentAccount).mockReturnValue({ sessionId: "s", api: object } as never);
  jest.mocked(makesPasskeys).mockResolvedValue(build);
  jest.mocked(makePasskey).mockResolvedValue(made);
  useSessionStore.setState({ state: { status: "signedIn", sessionId: "s", me: ME } as never });
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 320, height: 640 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={testQueryClient()}>
        <PasskeysSection />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
  await screen.findByText("Laptop");
  return service;
}

async function add() {
  await waitFor(() => expect(screen.getByTestId("passkey-add")).toBeEnabled());
  await fireEvent.press(screen.getByTestId("passkey-add"));
  await fireEvent.changeText(await screen.findByTestId("passkey-name"), "My phone");
  await fireEvent.changeText(screen.getByTestId("passkey-password"), "secret-pass");
  await fireEvent.press(screen.getByTestId("passkey-create"));
}

describe("passkeys in the app", () => {
  it("makes one with the phone's sheet, for the name and with the password", async () => {
    const service = await open();
    await add();
    await waitFor(() =>
      expect(service.finishPasskeyRegistration).toHaveBeenCalledWith({
        challengeId: "c1",
        credentialJson: '{"id":"x"}',
      }),
    );
    expect(service.beginPasskeyRegistration).toHaveBeenCalledWith({
      name: "My phone",
      currentPassword: "secret-pass",
    });
    await waitFor(() => expect(screen.queryByTestId("passkey-create")).toBeNull());
  });

  it("leaves everything as it was when the sheet is closed", async () => {
    const service = await open({ made: { why: "closed" } });
    await add();
    await waitFor(() => expect(makePasskey).toHaveBeenCalled());
    await waitFor(() => expect(screen.getByTestId("passkey-create")).toBeEnabled());
    expect(service.finishPasskeyRegistration).not.toHaveBeenCalled();
    expect(screen.getByTestId("passkey-name")).toHaveProp("value", "My phone");
  });

  it("says a wrong password at its field, before any sheet", async () => {
    jest.mocked(makePasskey).mockClear();
    await open({
      begin: async () => {
        throw new ConnectError("no", Code.Unauthenticated, {
          "x-tokuly-error": "INVALID_CREDENTIALS",
        });
      },
    });
    await add();
    expect(await screen.findByRole("alert")).toBeTruthy();
    expect(makePasskey).not.toHaveBeenCalled();
  });

  it.each([
    ["the server names no app here", { apps: [common.Platform.UNSPECIFIED] }],
    ["the build is from before the library", { build: false }],
  ])("leads to the browser when %s", async (_, state) => {
    await open(state);
    await waitFor(() => expect(screen.getByTestId("passkey-add")).toBeEnabled());
    await fireEvent.press(screen.getByTestId("passkey-add"));
    expect(WebBrowser.openBrowserAsync).toHaveBeenLastCalledWith(
      expect.stringMatching(/\/settings\/security$/),
    );
  });

  it("offers none on a server without passkeys, and still removes an old one after asking", async () => {
    const service = await open({ available: false });
    await waitFor(() => expect(screen.queryByTestId("passkey-add")).toBeNull());
    await fireEvent.press(screen.getByTestId("passkey-remove-p1"));
    await answerNextConfirm(true);
    await waitFor(() => expect(service.deletePasskey).toHaveBeenCalledWith({ passkeyId: "p1" }));
  });
});
