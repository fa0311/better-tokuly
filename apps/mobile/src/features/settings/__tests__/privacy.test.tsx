import type { MessageInitShape } from "@bufbuild/protobuf";
import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { create, identity } from "@tokuly/api";
import type { SettingsChange } from "@tokuly/core/settings";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { currentAccount, isActive } from "#/features/session/account";
import { useSessionStore } from "#/features/session/store";
import { api } from "#/lib/api";
import { said } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import { PrivacyScreen } from "../privacy-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("#/features/session/account", () => ({
  currentAccount: jest.fn(),
  isActive: jest.fn(() => true),
}));
jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));

/** One account's API: the settings it holds, and every change it was sent. */
function account(stored: MessageInitShape<typeof identity.PrivacySettingsSchema> = {}) {
  let privacy = create(identity.PrivacySettingsSchema, {
    shareBattery: true,
    friendRequestsFrom: identity.Audience.EVERYONE,
    locationHistoryDays: 30,
    ...stored,
  });
  const saves: SettingsChange<"privacy">[] = [];
  /** Set: no request gets through, and each fails once this ends. */
  const server: { lost?: Promise<void>; old?: boolean } = {};
  const connection = async () => {
    if (!server.lost) return;
    await server.lost;
    throw new Error("no connection");
  };
  const service = {
    getSettings: async () => {
      await connection();
      return { settings: create(identity.SettingsSchema, { privacy }) };
    },
    updateSettings: async (request: { privacyChange: SettingsChange<"privacy"> }) => {
      await connection();
      // A server from before the request: it answers with success and changes nothing.
      if (server.old) return { settings: create(identity.SettingsSchema, { privacy }) };
      saves.push(request.privacyChange);
      privacy = { ...privacy, ...request.privacyChange };
      return { settings: create(identity.SettingsSchema, { privacy }) };
    },
  };
  /** Changed on another device: the app has not read it. */
  const elsewhere = (patch: Partial<identity.PrivacySettings>) => {
    privacy = { ...privacy, ...patch };
  };
  return { object: { service: () => service }, saves, server, elsewhere };
}

async function open() {
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 320, height: 640 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={testQueryClient()}>
        <PrivacyScreen />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
  await screen.findByTestId("privacy-screen");
}

describe("privacy settings", () => {
  it("save what a control changed the moment it changes, one change after another", async () => {
    const main = account();
    jest.mocked(api).mockReturnValue(main.object as never);
    jest
      .mocked(currentAccount)
      .mockReturnValue({ sessionId: "s1", userId: "u1", api: main.object as never });
    await open();

    await fireEvent(screen.getByTestId("privacy-shareBattery"), "valueChange", false);
    await fireEvent.press(screen.getByTestId("privacy-friendRequestsFrom"));
    await fireEvent.press(screen.getByTestId("privacy-friendRequestsFrom-NOBODY"));

    await waitFor(() => expect(main.saves).toHaveLength(2));
    expect(main.saves).toEqual([
      { shareBattery: false },
      { friendRequestsFrom: identity.Audience.NOBODY },
    ]);
    expect(screen.getByTestId("privacy-friendRequestsFrom")).toHaveProp(
      "accessibilityHint",
      "だれにも",
    );
  });

  it("never write back a value another device changed meanwhile", async () => {
    const main = account();
    jest.mocked(api).mockReturnValue(main.object as never);
    jest
      .mocked(currentAccount)
      .mockReturnValue({ sessionId: "s1", userId: "u1", api: main.object as never });
    await open();

    main.elsewhere({ friendRequestsFrom: identity.Audience.NOBODY });
    await fireEvent(screen.getByTestId("privacy-shareBattery"), "valueChange", false);
    await waitFor(() => expect(main.saves).toHaveLength(1));
    expect(main.saves).toEqual([{ shareBattery: false }]);
    await waitFor(() =>
      expect(screen.getByTestId("privacy-friendRequestsFrom")).toHaveProp(
        "accessibilityHint",
        "だれにも",
      ),
    );
  });

  it("show what the server has after several changes in a row were not saved", async () => {
    const main = account();
    jest.mocked(api).mockReturnValue(main.object as never);
    jest
      .mocked(currentAccount)
      .mockReturnValue({ sessionId: "s1", userId: "u1", api: main.object as never });
    await open();
    const hint = () => screen.getByTestId("privacy-friendRequestsFrom").props.accessibilityHint;
    const before = hint();

    let fail = () => {};
    main.server.lost = new Promise((resolve) => {
      fail = resolve;
    });
    said.mockClear();
    for (const choice of ["FRIENDS_OF_FRIENDS", "NOBODY"]) {
      await fireEvent.press(screen.getByTestId("privacy-friendRequestsFrom"));
      await fireEvent.press(screen.getByTestId(`privacy-friendRequestsFrom-${choice}`));
    }
    // Both are still on their way when the first one fails.
    expect(said).not.toHaveBeenCalled();
    expect(hint()).toBe("だれにも");
    fail();
    await waitFor(() => expect(said).toHaveBeenCalledTimes(2));
    await waitFor(() => expect(hint()).toBe(before));
    expect(main.saves).toHaveLength(0);
  });

  it("do not look saved on a server that did not keep the change", async () => {
    const main = account();
    main.server.old = true;
    jest.mocked(api).mockReturnValue(main.object as never);
    jest
      .mocked(currentAccount)
      .mockReturnValue({ sessionId: "s1", userId: "u1", api: main.object as never });
    await open();
    const hint = () => screen.getByTestId("privacy-friendRequestsFrom").props.accessibilityHint;
    const before = hint();
    said.mockClear();
    await fireEvent.press(screen.getByTestId("privacy-friendRequestsFrom"));
    await fireEvent.press(screen.getByTestId("privacy-friendRequestsFrom-NOBODY"));
    await waitFor(() => expect(said).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(hint()).toBe(before));
  });

  it("send a change as the account that made it, even once another is active", async () => {
    const main = account();
    const other = account();
    jest.mocked(api).mockReturnValue(main.object as never);
    jest
      .mocked(currentAccount)
      .mockReturnValue({ sessionId: "s1", userId: "u1", api: main.object as never });
    await open();

    await fireEvent(screen.getByTestId("privacy-shareBattery"), "valueChange", false);
    jest.mocked(api).mockReturnValue(other.object as never);
    jest.mocked(isActive).mockReturnValue(false);

    await waitFor(() => expect(main.saves).toHaveLength(1));
    expect(other.saves).toHaveLength(0);
  });

  it("tell a minor that adults reach them only through friends of friends, and offer every audience", async () => {
    // What the server shows a minor: within the limits.
    const main = account({
      friendRequestsFrom: identity.Audience.FRIENDS_OF_FRIENDS,
      discoverableTo: identity.Audience.FRIENDS_OF_FRIENDS,
    });
    jest.mocked(api).mockReturnValue(main.object as never);
    jest
      .mocked(currentAccount)
      .mockReturnValue({ sessionId: "s1", userId: "u1", api: main.object as never });
    useSessionStore.setState({
      state: { status: "signedIn", me: create(identity.MeSchema, { minor: true }) } as never,
    });
    await open();

    expect(
      screen.getByText(
        "18歳になるまでは「だれでも」にしても、大人から見つかったり、リクエストやフォローが来たり、リンクで同じグループに入ったりするのは「ともだちのともだち」までだよ。同年代のクラスメイトとはすぐつながれる！",
      ),
    ).toBeTruthy();
    for (const field of ["friendRequestsFrom", "discoverableTo"]) {
      await fireEvent.press(screen.getByTestId(`privacy-${field}`));
      expect(screen.getByTestId(`privacy-${field}-EVERYONE`)).toBeTruthy();
      expect(screen.getByTestId(`privacy-${field}-FRIENDS_OF_FRIENDS`)).toBeTruthy();
    }
    useSessionStore.setState({ state: { status: "unknown" } });
  });
});
