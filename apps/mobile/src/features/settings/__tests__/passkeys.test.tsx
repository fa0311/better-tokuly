import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { Code, ConnectError, common, create, identity } from "@tokuly/api";
import * as WebBrowser from "expo-web-browser";
import type { ReactNode } from "react";
import { Text } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { FillsDown } from "#/components/held";
import { currentAccount } from "#/features/session/account";
import { authCapabilitiesQuery } from "#/features/session/auth-capabilities";
import { useSessionStore } from "#/features/session/store";
import { api, authClient } from "#/lib/api";
import { platform } from "#/platform/device";
import { type FromSheet, makePasskey, usesPasskeys } from "#/platform/passkeys";
import { keyIn } from "#/testing/keyboard";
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
jest.mock("#/platform/passkeys", () => ({ makePasskey: jest.fn(), usesPasskeys: jest.fn() }));
jest.mock("expo-web-browser", () => ({ openBrowserAsync: jest.fn(async () => {}) }));

const ME = create(identity.MeSchema, { hasPassword: true });

async function open({
  apps = [platform],
  available = true,
  build = true,
  capabilities = async () => {},
  list = async () => ({ passkeys: [{ id: "p1", name: "Laptop" }] }),
  under,
  made = { credentialJson: '{"id":"x"}' } as FromSheet,
  begin = async () => ({ challengeId: "c1", optionsJson: "{}" }),
}: {
  apps?: common.Platform[];
  available?: boolean;
  build?: boolean;
  /** Before the server says what it offers. */
  capabilities?: () => Promise<void>;
  /** What is asked for the passkeys there are. */
  list?: () => Promise<unknown>;
  /** What stands under the card on the page. */
  under?: ReactNode;
  made?: FromSheet;
  begin?: () => Promise<unknown>;
} = {}) {
  const service = {
    listPasskeys: jest.fn(list),
    deletePasskey: jest.fn(async () => ({})),
    beginPasskeyRegistration: jest.fn(begin),
    finishPasskeyRegistration: jest.fn(async () => ({})),
    getMe: async () => ({ me: ME }),
  };
  const object = { service: () => service, session: { updateMe: jest.fn() } };
  jest.mocked(api).mockReturnValue(object as never);
  jest.mocked(authClient).mockReturnValue({
    getAuthCapabilities: async () => {
      await capabilities();
      return { capabilities: { passkeysAvailable: available, passkeyAppPlatforms: apps } };
    },
  } as never);
  jest.mocked(currentAccount).mockReturnValue({ sessionId: "s", api: object } as never);
  jest.mocked(usesPasskeys).mockResolvedValue(build);
  jest.mocked(makePasskey).mockResolvedValue(made);
  useSessionStore.setState({ state: { status: "signedIn", sessionId: "s", me: ME } as never });
  const client = testQueryClient({ defaultOptions: { queries: { retry: false } } });
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 320, height: 640 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={client}>
        <FillsDown>
          <PasskeysSection />
          {under}
        </FillsDown>
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
  await waitFor(() => expect(service.listPasskeys).toHaveBeenCalled());
  return Object.assign(service, { client });
}

async function add() {
  await waitFor(() => expect(screen.getByTestId("passkey-add")).toBeEnabled());
  await fireEvent.press(screen.getByTestId("passkey-add"));
  await fireEvent.changeText(await screen.findByTestId("passkey-name"), "My phone");
  await fireEvent.changeText(screen.getByTestId("passkey-password"), "secret-pass");
  await fireEvent.press(screen.getByTestId("passkey-create"));
}

describe("passkeys in the app", () => {
  it("goes from the name to the password by the keyboard's own key, and sends from there", async () => {
    const service = await open();
    await waitFor(() => expect(screen.getByTestId("passkey-add")).toBeEnabled());
    await fireEvent.press(screen.getByTestId("passkey-add"));
    await screen.findByTestId("passkey-name");
    expect(await keyIn("passkey-name")).toBe("passkey-password");
    await fireEvent.changeText(screen.getByTestId("passkey-password"), "secret-pass");
    await keyIn("passkey-password");
    await waitFor(() => expect(service.finishPasskeyRegistration).toHaveBeenCalled());
  });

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
    await fireEvent.press(await screen.findByTestId("passkey-remove-p1"));
    await answerNextConfirm(true);
    await waitFor(() => expect(service.deletePasskey).toHaveBeenCalledWith({ passkeyId: "p1" }));
  });

  it("shows the list, how to add one and what is under the card together, once both are known", async () => {
    let say = () => {};
    const said = new Promise<void>((resolve) => {
      say = resolve;
    });
    await open({ build: false, capabilities: () => said, under: <Text>under</Text> });
    await act(async () => {});
    expect(screen.queryByText("Laptop")).toBeNull();
    expect(screen.queryByTestId("passkey-add")).toBeNull();
    expect(screen.queryByText("under")).toBeNull();
    await act(async () => say());
    expect(await screen.findByText("Laptop")).toBeVisible();
    expect(screen.getByTestId("passkey-add")).toBeEnabled();
    expect(screen.getByText("under")).toBeVisible();
  });

  it("keeps the list in sight while a server that did not answer is asked again", async () => {
    let asked = 0;
    const { client } = await open({
      capabilities: () => {
        asked += 1;
        return asked === 1 ? Promise.reject(new Error("away")) : new Promise(() => {});
      },
    });
    expect(await screen.findByText("Laptop")).toBeVisible();
    expect(screen.getByTestId("passkey-add")).toBeDisabled();
    await act(async () => {
      void client.refetchQueries({ queryKey: authCapabilitiesQuery.queryKey });
      // The screen is told in the next task.
      await new Promise((resolve) => setTimeout(resolve, 0));
    });
    expect(asked).toBe(2);
    expect(screen.getByText("Laptop")).toBeVisible();
  });

  /** What is under the card, whether it is in sight or not. */
  const under = () => screen.getByText("under", { includeHiddenElements: true });
  /** The screen is told of a read in the next task. */
  const told = () => act(() => new Promise<void>((resolve) => setTimeout(resolve, 0)));

  it.each([
    [
      "comes",
      () => ({ passkeys: [{ id: "p1", name: "Laptop" }] }),
      () => expect(screen.getByText("Laptop")).toBeVisible(),
    ],
    [
      "fails again",
      () => Promise.reject(new Error("away")),
      () => expect(screen.getByText("もう一度")).toBeVisible(),
    ],
  ])(
    "holds back what is under the card while the list is read again, until it %s",
    async (_, second, seen) => {
      let answer = () => {};
      let asked = 0;
      await open({
        under: <Text>under</Text>,
        list: () => {
          asked += 1;
          if (asked === 1) return Promise.reject(new Error("away"));
          return new Promise((resolve) => {
            answer = () => resolve(second());
          });
        },
      });
      const again = await screen.findByText("もう一度");
      expect(under()).toBeVisible();
      await fireEvent.press(again);
      await told();
      expect(asked).toBe(2);
      // The failure stays, and nothing is in sight that the list would push.
      expect(screen.getByRole("alert")).toBeVisible();
      expect(under()).not.toBeVisible();
      await act(async () => answer());
      await told();
      seen();
      expect(under()).toBeVisible();
    },
  );

  it("holds it back too while a server that did not say where one is made is asked again", async () => {
    let asked = 0;
    let say = () => {};
    const { client } = await open({
      build: false,
      under: <Text>under</Text>,
      capabilities: () => {
        asked += 1;
        if (asked === 1) return Promise.reject(new Error("away"));
        return new Promise((resolve) => {
          say = resolve;
        });
      },
    });
    expect(await screen.findByText("Laptop")).toBeVisible();
    expect(under()).toBeVisible();
    await act(async () => {
      void client.refetchQueries({ queryKey: authCapabilitiesQuery.queryKey });
    });
    await told();
    expect(screen.getByText("Laptop")).toBeVisible();
    expect(under()).not.toBeVisible();
    await act(async () => say());
    await told();
    expect(screen.getByTestId("passkey-add")).toBeEnabled();
    expect(under()).toBeVisible();
  });
});
