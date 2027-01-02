import { timestampFromDate } from "@bufbuild/protobuf/wkt";
import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { Code, ConnectError, create, identity } from "@tokuly/api";
import { noteServerTime } from "@tokuly/core/server/clock";
import { Linking } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { signOut, signOutDevice } from "#/features/session/session";
import { useSessionStore } from "#/features/session/store";
import { parkedTokens } from "#/features/session/vault";
import { api } from "#/lib/api";
import { keyIn } from "#/testing/keyboard";
import { answerNextConfirm, said } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import { DataScreen } from "../data-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("#/features/session/session", () => ({
  signOut: jest.fn(async () => ({ everywherePending: false })),
  signOutDevice: jest.fn(async () => {}),
}));
jest.mock("#/features/session/vault", () => ({
  ...jest.requireActual("#/features/session/vault"),
  parkedTokens: jest.fn(async () => ({})),
}));

const { PENDING, READY } = identity.DataExportState;

/** The account's side of the server; `accounts` are on this phone. */
async function open({ accounts = 1, exports = [] as identity.DataExport[] } = {}) {
  const state = {
    exports,
    me: create(identity.MeSchema, {
      user: { id: "u1", handle: "sakura" },
      email: "sakura@example.com",
      hasPassword: true,
    }),
    deletions: [] as unknown[],
    refuse: undefined as string | undefined,
  };
  const guard = () => {
    if (state.refuse)
      throw new ConnectError("no", Code.PermissionDenied, { "x-tokuly-error": state.refuse });
  };
  const adopt = (me: identity.Me) => {
    state.me = me;
    useSessionStore.setState({ state: { status: "signedIn", sessionId: "s1", me } as never });
  };
  const service = {
    getMe: async () => ({ me: state.me }),
    listDataExports: async () => ({ exports: state.exports }),
    requestDataExport: async () => {
      guard();
      state.exports = [create(identity.DataExportSchema, { id: "e1", state: PENDING })];
      return {};
    },
    requestAccountDeletion: async (request: unknown) => {
      guard();
      state.deletions.push(request);
      const at = timestampFromDate(new Date(Date.now() + 30 * 24 * 3600 * 1000));
      return { deletionScheduledAt: at };
    },
    cancelAccountDeletion: async () => ({}),
  };
  const object = { service: () => service, session: { updateMe: adopt } } as never;
  jest.mocked(api).mockReturnValue(object);
  jest
    .mocked(parkedTokens)
    .mockResolvedValue(
      Object.fromEntries(Array.from({ length: accounts - 1 }, (_, i) => [`parked${i}`, "rt"])),
    );
  adopt(state.me);
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 320, height: 640 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={testQueryClient()}>
        <DataScreen />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
  await screen.findByTestId("data-screen");
  return state;
}

beforeEach(() => jest.clearAllMocks());
afterEach(() => useSessionStore.setState({ state: { status: "unknown" } }));

describe("deleting the account", () => {
  it("needs the handle and the password, and can be taken back", async () => {
    const state = await open();
    await fireEvent.press(await screen.findByTestId("deletion-start"));
    await fireEvent.changeText(screen.getByTestId("deletion-password"), "secret pass");
    expect(screen.getByTestId("deletion-confirm")).toBeDisabled();
    await fireEvent.changeText(screen.getByTestId("deletion-handle"), "someone");
    expect(screen.getByTestId("deletion-confirm")).toBeDisabled();
    await fireEvent.changeText(screen.getByTestId("deletion-handle"), "@Sakura");
    await fireEvent.changeText(screen.getByTestId("deletion-reason"), " 受験 ");
    await fireEvent.press(screen.getByTestId("deletion-confirm"));
    await screen.findByTestId("deletion-scheduled");
    expect(state.deletions).toEqual([{ currentPassword: "secret pass", reason: "受験" }]);

    await fireEvent.press(screen.getByTestId("deletion-cancel"));
    await screen.findByTestId("deletion-start");
  });

  it("goes from the password to the handle by the keyboard's own key, which asks once the handle is there", async () => {
    const state = await open();
    await fireEvent.press(await screen.findByTestId("deletion-start"));
    await fireEvent.changeText(screen.getByTestId("deletion-password"), "secret pass");
    expect(await keyIn("deletion-password")).toBe("deletion-handle");
    await fireEvent.changeText(screen.getByTestId("deletion-handle"), "sakur");
    await keyIn("deletion-handle");
    expect(state.deletions).toEqual([]);
    await fireEvent.changeText(screen.getByTestId("deletion-handle"), "sakura");
    await keyIn("deletion-handle");
    await screen.findByTestId("deletion-scheduled");
    expect(state.deletions).toHaveLength(1);
  });

  it("says the days by the server's clock, also once it is told after the page opened", async () => {
    const clock = jest.spyOn(Date, "now").mockReturnValue(Date.parse("2027-01-02T06:00:00Z"));
    try {
      const state = await open();
      const erased = new Date(Date.now() + 29 * 24 * 3600 * 1000);
      await act(async () =>
        useSessionStore.setState({
          state: {
            status: "signedIn",
            sessionId: "s1",
            me: { ...state.me, deletionScheduledAt: timestampFromDate(erased) },
          } as never,
        }),
      );
      expect(screen.getByText(/あと29日/)).toBeOnTheScreen();
      // The device is a day ahead.
      await act(async () => noteServerTime(Date.now() - 24 * 3600 * 1000));
      expect(screen.getByText(/あと30日/)).toBeOnTheScreen();
    } finally {
      noteServerTime(1, 1);
      clock.mockRestore();
    }
  });

  it("says under the password that it is wrong, and deletes nothing", async () => {
    const state = await open();
    state.refuse = "INVALID_CREDENTIALS";
    await fireEvent.press(await screen.findByTestId("deletion-start"));
    await fireEvent.changeText(screen.getByTestId("deletion-password"), "wrong");
    await fireEvent.changeText(screen.getByTestId("deletion-handle"), "sakura");
    await fireEvent.press(screen.getByTestId("deletion-confirm"));
    await waitFor(() => expect(screen.getByTestId("deletion-confirm")).toBeEnabled());
    expect(screen.queryByTestId("deletion-scheduled")).toBeNull();
    expect(screen.getByTestId("deletion-handle")).toHaveProp("value", "sakura");
    expect(said).not.toHaveBeenCalled();
  });
});

describe("the archive of the account", () => {
  it("is asked for once, then waited for", async () => {
    await open();
    await waitFor(() => expect(screen.getByTestId("export-request")).toBeEnabled());
    await fireEvent.press(screen.getByTestId("export-request"));
    await screen.findByTestId("export-state");
    expect(screen.getByTestId("export-request")).toBeDisabled();
    expect(screen.queryByTestId("export-download")).toBeNull();
  });

  it("opens in the phone's browser when it is ready", async () => {
    const openURL = jest.spyOn(Linking, "openURL").mockResolvedValue(undefined);
    const ready = create(identity.DataExportSchema, {
      id: "e1",
      state: READY,
      downloadUrl: "https://tokuly.example/export/e1",
      sizeBytes: 1_500_000n,
    });
    await open({ exports: [ready] });
    await screen.findByText("ダウンロード（1.5 MB）");
    await fireEvent.press(screen.getByTestId("export-download"));
    expect(openURL).toHaveBeenCalledWith("https://tokuly.example/export/e1");
    openURL.mockRestore();
  });
});

describe("signing out", () => {
  it("of the whole phone is offered only with other accounts on it, and asks first", async () => {
    await open();
    expect(screen.queryByTestId("data-sign-out-device")).toBeNull();
    await screen.unmount();
    await open({ accounts: 2 });
    await fireEvent.press(await screen.findByTestId("data-sign-out-device"));
    await answerNextConfirm(false);
    expect(signOutDevice).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByTestId("data-sign-out-device"));
    await answerNextConfirm(true);
    await waitFor(() => expect(signOutDevice).toHaveBeenCalledTimes(1));
    expect(signOut).not.toHaveBeenCalled();
  });

  it("that the phone refused says so and can be tried again", async () => {
    jest.mocked(signOutDevice).mockRejectedValueOnce(new Error("storage"));
    await open({ accounts: 2 });
    await fireEvent.press(await screen.findByTestId("data-sign-out-device"));
    await answerNextConfirm(true);
    await waitFor(() => expect(said).toHaveBeenCalled());
    await waitFor(() => expect(screen.getByTestId("data-sign-out-device")).toBeEnabled());
  });

  it("everywhere says when the other devices have to wait", async () => {
    jest.mocked(signOut).mockResolvedValueOnce({ everywherePending: true });
    await open();
    await fireEvent.press(await screen.findByTestId("data-sign-out-everywhere"));
    await answerNextConfirm(true);
    await waitFor(() => expect(signOut).toHaveBeenCalledWith(true));
    await waitFor(() => expect(said).toHaveBeenCalled());
  });
});
