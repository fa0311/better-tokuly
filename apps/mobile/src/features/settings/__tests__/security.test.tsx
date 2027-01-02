import { onlineManager, QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { Code, ConnectError, create, identity } from "@tokuly/api";
import { preventScreenCaptureAsync } from "expo-screen-capture";
import type { ReactElement } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { currentAccount } from "#/features/session/account";
import { useSessionStore } from "#/features/session/store";
import { api } from "#/lib/api";
import { keyIn } from "#/testing/keyboard";
import { answerNextConfirm, said } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import { SecurityScreen } from "../security-screen";
import { TotpSetupScreen } from "../totp-screen";

// As a phone would measure the list, its header and each of its rows.
jest.mock("@shopify/flash-list/dist/recyclerview/utils/measureLayout", () => {
  const box = (width: number, height: number) => () => ({ x: 0, y: 0, width, height });
  return {
    ...jest.requireActual("@shopify/flash-list/dist/recyclerview/utils/measureLayout"),
    measureParentSize: box(320, 640),
    measureFirstChildLayout: box(320, 300),
    measureItemLayout: box(320, 70),
  };
});
jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("#/features/session/account", () => ({
  currentAccount: jest.fn(),
  isActive: () => true,
}));
jest.mock("expo-screen-capture", () => ({
  preventScreenCaptureAsync: jest.fn(async () => {}),
  allowScreenCaptureAsync: jest.fn(async () => {}),
  enableAppSwitcherProtectionAsync: jest.fn(async () => {}),
  disableAppSwitcherProtectionAsync: jest.fn(async () => {}),
}));
jest.mock("expo-router", () => ({ router: { push: jest.fn(), back: jest.fn() } }));

const ME = create(identity.MeSchema, { hasPassword: true, totpEnabled: false });

const refused = (reason: string) =>
  new ConnectError(reason, Code.FailedPrecondition, { "x-tokuly-error": reason });

type Service = Record<string, (request: never) => Promise<unknown>>;

/** One account's AccountService: its sessions, and what it was asked. `answers` replace single methods. */
function account(answers: Service = {}) {
  const calls: { method: string; request: unknown }[] = [];
  const record =
    (method: string, answer: () => unknown = () => ({})) =>
    async (request: unknown) => {
      calls.push({ method, request });
      return answer();
    };
  const service = {
    listSessions: async () => ({
      sessions: [
        { id: "here", current: true, client: { deviceName: "Pixel" } },
        { id: "laptop", current: false, client: { deviceName: "MacBook" } },
      ],
    }),
    listSecurityEvents: async () => ({ events: [] }),
    listPasskeys: async () => ({ passkeys: [] }),
    revokeSession: record("revokeSession"),
    beginTotpSetup: async () => ({ secret: "JBSWY3DP", otpauthUrl: "otpauth://totp/Tokuly" }),
    enableTotp: record("enableTotp", () => ({ recoveryCodes: ["aaaa-bbbb", "cccc-dddd"] })),
    getMe: async () => ({ me: { ...ME, totpEnabled: true } }),
    ...answers,
  };
  const updateMe = jest.fn();
  return { object: { service: () => service, session: { updateMe } }, calls, updateMe };
}

async function open(element: ReactElement, { me = ME, answers = {} as Service } = {}) {
  const main = account(answers);
  jest.mocked(api).mockReturnValue(main.object as never);
  jest
    .mocked(currentAccount)
    .mockReturnValue({ sessionId: "here", userId: "u1", api: main.object as never });
  useSessionStore.setState({
    state: { status: "signedIn", sessionId: "here", me } as never,
  });
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 320, height: 640 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider
        client={testQueryClient({ defaultOptions: { queries: { retry: false } } })}
      >
        {element}
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
  return main;
}

describe("security settings", () => {
  it("sign another device out after asking, never this one", async () => {
    const main = await open(<SecurityScreen />);
    await screen.findByText("MacBook");
    expect(screen.queryByTestId("session-revoke-here")).toBeNull();

    await fireEvent.press(screen.getByTestId("session-revoke-laptop"));
    await answerNextConfirm(true);
    await waitFor(() =>
      expect(main.calls).toEqual([{ method: "revokeSession", request: { sessionId: "laptop" } }]),
    );
  });

  it("turn two-step verification on with a code and the password, then show the recovery codes once", async () => {
    const main = await open(<TotpSetupScreen />);
    expect(await screen.findByTestId("totp-secret")).toHaveTextContent("JBSWY3DP");
    // The key and the codes stay out of screenshots and the app switcher.
    expect(preventScreenCaptureAsync).toHaveBeenCalled();
    await fireEvent.changeText(screen.getByTestId("totp-code"), "12a3456");
    expect(await keyIn("totp-code")).toBe("totp-password");
    await fireEvent.changeText(screen.getByTestId("totp-password"), "secret-pass");
    await keyIn("totp-password");

    expect(await screen.findByTestId("recovery-codes")).toHaveTextContent(/aaaa-bbbb/);
    expect(main.calls).toEqual([
      { method: "enableTotp", request: { code: "123456", currentPassword: "secret-pass" } },
    ]);
    expect(main.updateMe).toHaveBeenCalledWith(expect.objectContaining({ totpEnabled: true }));
  });

  it("sign every other device out: one that already left is no failure, this one is never asked for", async () => {
    const revoked: string[] = [];
    await open(<SecurityScreen />, {
      answers: {
        listSessions: async () => ({
          sessions: [
            { id: "here", current: true, client: { deviceName: "Pixel" } },
            { id: "laptop", current: false, client: { deviceName: "MacBook" } },
            { id: "tablet", current: false, client: { deviceName: "iPad" } },
          ],
        }),
        revokeSession: async ({ sessionId }: { sessionId: string }) => {
          if (sessionId === "laptop") throw refused("SESSION_NOT_FOUND");
          revoked.push(sessionId);
          return {};
        },
      },
    });
    await fireEvent.press(await screen.findByTestId("session-revoke-others"));
    await answerNextConfirm(true);

    await waitFor(() =>
      expect(said).toHaveBeenLastCalledWith("ほかのデバイスをすべてログアウトさせたよ"),
    );
    expect(revoked).toEqual(["tablet"]);
  });

  it("two-step verification that was turned off is off, even when the account cannot be read again", async () => {
    const main = await open(<SecurityScreen />, {
      me: { ...ME, totpEnabled: true },
      answers: {
        disableTotp: async () => ({}),
        getMe: async () => {
          throw new Error("offline");
        },
      },
    });
    await fireEvent.press(await screen.findByTestId("totp-disable"));
    await fireEvent.changeText(screen.getByTestId("totp-disable-code"), "123456");
    await fireEvent.press(screen.getByTestId("totp-disable-confirm"));

    await waitFor(() => expect(said).toHaveBeenCalledWith("2段階認証をオフにしたよ"));
    expect(main.updateMe).toHaveBeenCalledWith(expect.objectContaining({ totpEnabled: false }));
  });

  it("draw the devices near the screen of hundreds, and count every one in", async () => {
    const revoked: string[] = [];
    await open(<SecurityScreen />, {
      answers: {
        listSessions: async () => ({
          sessions: [
            ...Array.from({ length: 499 }, (_, n) => ({
              id: `other${n}`,
              current: false,
              client: { deviceName: `MacBook ${n}` },
            })),
            { id: "here", current: true, client: { deviceName: "Pixel" } },
          ],
        }),
        revokeSession: async ({ sessionId }: { sessionId: string }) => {
          revoked.push(sessionId);
          return {};
        },
        // What stands under the devices is still read: they are not held back by it.
        listSecurityEvents: () => new Promise(() => {}),
      },
    });
    const drawn = await screen.findAllByTestId("session-row");
    expect(drawn.length).toBeLessThan(50);
    expect(drawn[0]).toHaveTextContent(/Pixel/);
    expect(drawn[0]).toBeVisible();
    const list = screen.getByTestId("security-screen");
    expect(screen.queryByText("MacBook 498")).toBeNull();

    // Down to the end of it.
    await fireEvent.scroll(list, {
      nativeEvent: {
        contentOffset: { x: 0, y: 34_960 },
        contentSize: { width: 320, height: 35_600 },
        layoutMeasurement: { width: 320, height: 640 },
      },
    });
    expect(await screen.findByText("MacBook 498")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("session-revoke-others"));
    await answerNextConfirm(true);
    await waitFor(() => expect(revoked).toHaveLength(499));
    expect(revoked).not.toContain("here");
  });

  it("devices that could not be read are not no devices", async () => {
    let reachable = false;
    await open(<SecurityScreen />, {
      answers: {
        listSessions: async () => {
          if (!reachable) throw new ConnectError("away", Code.Unavailable);
          return { sessions: [{ id: "here", current: true, client: { deviceName: "Pixel" } }] };
        },
      },
    });
    const retry = await screen.findByText("もう一度");
    expect(screen.queryByTestId("session-row")).toBeNull();
    reachable = true;
    await fireEvent.press(retry);
    expect(await screen.findByText("Pixel")).toBeTruthy();
  });

  it("devices that are read again after a failure push nothing that is in sight", async () => {
    let answer = () => {};
    let asked = 0;
    await open(<SecurityScreen />, {
      answers: {
        listSessions: () => {
          asked += 1;
          if (asked === 1) return Promise.reject(new ConnectError("away", Code.Unavailable));
          return new Promise((resolve) => {
            answer = () =>
              resolve({
                sessions: [{ id: "here", current: true, client: { deviceName: "Pixel" } }],
              });
          });
        },
      },
    });
    const end = () => screen.getByTestId("security-device", { includeHiddenElements: true });
    const again = await screen.findByText("もう一度");
    expect(end()).toBeVisible();
    await fireEvent.press(again);
    await waitFor(() => expect(asked).toBe(2));
    await waitFor(() => expect(end()).not.toBeVisible());
    expect(screen.getByRole("alert")).toBeVisible();
    await act(async () => answer());
    expect(await screen.findByText("Pixel")).toBeVisible();
    expect(end()).toBeVisible();
  });

  it("a setup that could not begin does once the network is back; one that began keeps its key", async () => {
    const begin = jest
      .fn()
      .mockRejectedValueOnce(new TypeError("Network request failed"))
      .mockResolvedValue({ secret: "JBSWY3DP", otpauthUrl: "otpauth://totp/Tokuly" });
    await open(<TotpSetupScreen />, { answers: { beginTotpSetup: begin } });
    await screen.findByText("もう一度");
    const reconnect = () =>
      act(async () => {
        onlineManager.setOnline(false);
        onlineManager.setOnline(true);
      });
    await reconnect();
    expect(await screen.findByTestId("totp-secret")).toHaveTextContent("JBSWY3DP");
    await reconnect();
    expect(begin).toHaveBeenCalledTimes(2);
  });

  it("a setup that ran out starts over with a new key", async () => {
    const secrets = ["JBSWY3DP", "NEWKEY22"];
    await open(<TotpSetupScreen />, {
      answers: {
        beginTotpSetup: async () => ({
          secret: secrets.shift(),
          otpauthUrl: "otpauth://totp/Tokuly",
        }),
        enableTotp: async () => {
          throw refused("TOTP_SETUP_EXPIRED");
        },
      },
    });
    expect(await screen.findByTestId("totp-secret")).toHaveTextContent("JBSWY3DP");
    await fireEvent.changeText(screen.getByTestId("totp-code"), "123456");
    await fireEvent.changeText(screen.getByTestId("totp-password"), "secret-pass");
    await fireEvent.press(screen.getByTestId("totp-confirm"));

    await waitFor(() => expect(screen.getByTestId("totp-secret")).toHaveTextContent("NEWKEY22"));
    expect(screen.getByTestId("totp-code")).toHaveProp("value", "");
  });
});
