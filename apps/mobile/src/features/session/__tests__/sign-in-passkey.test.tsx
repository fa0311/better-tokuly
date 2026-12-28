import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { Code, ConnectError, common } from "@tokuly/api";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { authClient } from "#/lib/api";
import i18n from "#/lib/i18n";
import { platform } from "#/platform/device";
import { askForPasskey, type FromSheet, usesPasskeys } from "#/platform/passkeys";
import { testQueryClient } from "#/testing/query";
import { enterAccount } from "../session";
import { SignInScreen } from "../sign-in-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("#/lib/config", () => ({
  ...jest.requireActual("#/lib/config"),
  BUILT_FOR_THIS_SERVER: true,
}));
jest.mock("#/platform/passkeys", () => ({ askForPasskey: jest.fn(), usesPasskeys: jest.fn() }));
jest.mock("../session", () => ({ enterAccount: jest.fn(async () => {}) }));
jest.mock("expo-router", () => ({ router: { push: jest.fn(), replace: jest.fn() } }));

const ANSWER = { sessionId: "s1" };

async function open({
  add = false,
  apps = [platform],
  given = { credentialJson: '{"id":"x"}' } as FromSheet,
  finish = async () => ANSWER as unknown,
} = {}) {
  jest.clearAllMocks();
  const client = {
    getAuthCapabilities: async () => ({
      capabilities: { passkeysAvailable: true, passkeyAppPlatforms: apps },
    }),
    beginPasskeySignIn: jest.fn(async () => ({ challengeId: "c1", optionsJson: '{"a":1}' })),
    finishPasskeySignIn: jest.fn(finish),
  };
  jest.mocked(authClient).mockReturnValue(client as never);
  jest.mocked(usesPasskeys).mockResolvedValue(true);
  jest.mocked(askForPasskey).mockResolvedValue(given);
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 320, height: 640 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={testQueryClient()}>
        <SignInScreen add={add} next="/chat" />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
  return client;
}

const press = async () => fireEvent.press(await screen.findByTestId("sign-in-passkey"));

describe("signing in with a passkey", () => {
  it.each([false, true])(
    "goes on as after a password (beside another account: %s)",
    async (add) => {
      const client = await open({ add });
      await press();
      await waitFor(() => expect(enterAccount).toHaveBeenCalledWith(ANSWER, "/chat"));
      expect(askForPasskey).toHaveBeenCalledWith('{"a":1}');
      expect(client.finishPasskeySignIn).toHaveBeenCalledWith(
        expect.objectContaining({
          challengeId: "c1",
          credentialJson: '{"id":"x"}',
          addAccount: add,
          client: expect.objectContaining({ platform }),
        }),
      );
    },
  );

  it("says nothing when the sheet is closed, and that there is none when there is none", async () => {
    const client = await open({ given: { why: "closed" } });
    await press();
    await waitFor(() => expect(screen.getByTestId("sign-in-passkey")).toBeEnabled());
    expect(screen.getByTestId("sign-in-problem")).toHaveTextContent("");
    jest.mocked(askForPasskey).mockResolvedValue({ why: "noneHere" });
    await press();
    await waitFor(() =>
      expect(screen.getByTestId("sign-in-problem")).toHaveTextContent(
        i18n.t("mobile:passkeys.noneHere"),
      ),
    );
    expect(client.finishPasskeySignIn).not.toHaveBeenCalled();
    expect(enterAccount).not.toHaveBeenCalled();
  });

  it("says why the server did not take it, and nobody is signed in", async () => {
    await open({
      finish: async () => {
        throw new ConnectError("no", Code.Unauthenticated, { "x-tokuly-error": "PASSKEY_UNKNOWN" });
      },
    });
    await press();
    await waitFor(() =>
      expect(screen.getByTestId("sign-in-problem")).toHaveTextContent(
        i18n.t("errors:PASSKEY_UNKNOWN"),
      ),
    );
    expect(enterAccount).not.toHaveBeenCalled();
  });

  it("is not offered where the server names no app here", async () => {
    await open({ apps: [common.Platform.UNSPECIFIED] });
    await waitFor(() => expect(screen.getByTestId("sign-in-forgot")).toBeEnabled());
    expect(screen.queryByTestId("sign-in-passkey")).toBeNull();
  });
});
