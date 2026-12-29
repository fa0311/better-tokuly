import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { Code, ConnectError, create, federation, identity } from "@tokuly/api";
import { usePreventRemove } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { currentAccount } from "#/features/session/account";
import { useSessionStore } from "#/features/session/store";
import { api } from "#/lib/api";
import { reasonText } from "#/lib/errors";
import { testQueryClient } from "#/testing/query";
import { MoveScreen } from "../move-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), profileClient: jest.fn() }));
jest.mock("#/features/session/account", () => ({
  currentAccount: jest.fn(),
  isActive: jest.fn(() => true),
}));
jest.mock("expo-router", () => ({ router: { push: jest.fn() }, usePreventRemove: jest.fn() }));

const refused = (reason: string) =>
  new ConnectError(reason, Code.FailedPrecondition, { "x-tokuly-error": reason });

const NEW = { actorUrl: "https://new.example/users/yui", address: "@yui@new.example" };
type Settings = Parameters<typeof create<typeof federation.MoveSettingsSchema>>[1];
const settings = (init: Settings = {}) => ({
  settings: create(federation.MoveSettingsSchema, {
    enabled: true,
    address: "@yui@here.example",
    maxAliases: 10,
    cooldownDays: 30,
    ...init,
  }),
});

async function open(service: Record<string, jest.Mock>) {
  const object = { service: () => service };
  jest.mocked(api).mockReturnValue(object as never);
  jest
    .mocked(currentAccount)
    .mockReturnValue({ sessionId: "s1", userId: "u1", api: object as never });
  useSessionStore.setState({
    state: {
      status: "signedIn",
      sessionId: "s1",
      me: create(identity.MeSchema, { user: { id: "u1", handle: "yui" }, hasPassword: true }),
    } as never,
  });
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 320, height: 640 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={testQueryClient()}>
        <MoveScreen />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
}

const press = (id: string) => act(async () => void fireEvent.press(screen.getByTestId(id)));

describe("moving the account", () => {
  it("only leads to federation while that is off", async () => {
    await open({ getMoveSettings: jest.fn(async () => settings({ enabled: false })) });
    expect(await screen.findByTestId("move-open-federation")).toBeOnTheScreen();
    expect(screen.queryByTestId("move-target")).toBeNull();
    expect(screen.queryByTestId("move-alias")).toBeNull();
  });

  it("says why the new account is refused, asks for the password, then shows where it went", async () => {
    const checkMoveTarget = jest.fn();
    const moveAccount = jest.fn();
    await open({ getMoveSettings: jest.fn(async () => settings()), checkMoveTarget, moveAccount });
    await fireEvent.changeText(await screen.findByTestId("move-target"), "yui@new.example");

    checkMoveTarget.mockRejectedValueOnce(refused("MOVE_TARGET_NOT_LINKED"));
    await press("move-check");
    expect(await screen.findByText(reasonText("MOVE_TARGET_NOT_LINKED") ?? "")).toBeOnTheScreen();
    expect(screen.queryByTestId("move-submit")).toBeNull();

    checkMoveTarget.mockResolvedValueOnce({ target: { ...NEW, displayName: "ゆい" } });
    await press("move-check");
    expect(checkMoveTarget).toHaveBeenLastCalledWith({ account: NEW.address });
    await fireEvent.changeText(await screen.findByTestId("move-password"), "wrong");
    moveAccount.mockRejectedValueOnce(refused("INVALID_CREDENTIALS"));
    await press("move-submit");
    await waitFor(() => expect(moveAccount).toHaveBeenCalledTimes(1));
    expect(await screen.findByText("いまのパスワードがちがうよ")).toBeOnTheScreen();
    expect(screen.queryByTestId("move-moved")).toBeNull();

    moveAccount.mockResolvedValueOnce(settings({ movedTo: NEW }));
    await fireEvent.changeText(screen.getByTestId("move-password"), "right");
    await press("move-submit");
    expect(await screen.findByTestId("move-moved")).toBeOnTheScreen();
    expect(moveAccount).toHaveBeenLastCalledWith({
      account: NEW.actorUrl,
      currentPassword: "right",
    });
    expect(screen.queryByTestId("move-target")).toBeNull();
  });

  it("asks for the password before a move is undone", async () => {
    const undoAccountMove = jest.fn();
    await open({
      getMoveSettings: jest.fn(async () => settings({ movedTo: NEW })),
      undoAccountMove,
    });
    await screen.findByTestId("move-moved");
    await press("move-undo");
    await fireEvent.changeText(await screen.findByTestId("move-password"), "wrong");
    undoAccountMove.mockRejectedValueOnce(refused("INVALID_CREDENTIALS"));
    await press("move-submit");
    expect(await screen.findByText("いまのパスワードがちがうよ")).toBeOnTheScreen();
    expect(screen.getByTestId("move-moved")).toBeOnTheScreen();

    undoAccountMove.mockResolvedValueOnce(settings());
    await fireEvent.changeText(screen.getByTestId("move-password"), "right");
    await press("move-submit");
    await waitFor(() => expect(screen.queryByTestId("move-moved")).toBeNull());
    expect(undoAccountMove).toHaveBeenLastCalledWith({ currentPassword: "right" });
  });

  it("waits for the time of the next move", async () => {
    const nextMoveAt = { seconds: 1_900_000_000n, nanos: 0 };
    await open({ getMoveSettings: jest.fn(async () => settings({ nextMoveAt })) });
    expect(await screen.findByTestId("move-wait")).toBeOnTheScreen();
    expect(screen.queryByTestId("move-check")).toBeNull();
    expect(screen.getByTestId("move-alias-add")).toBeOnTheScreen();
  });

  it("names another account and takes it back", async () => {
    const addAccountAlias = jest.fn(async () => settings({ aliases: [NEW] }));
    const removeAccountAlias = jest.fn(async () => settings());
    await open({
      getMoveSettings: jest.fn(async () => settings()),
      addAccountAlias,
      removeAccountAlias,
    });
    await fireEvent.changeText(await screen.findByTestId("move-alias"), "@yui@new.example");
    await press("move-alias-add");
    expect(await screen.findByTestId("account-alias")).toHaveTextContent(/@yui@new\.example/);
    await press("move-alias-remove");
    await waitFor(() => expect(screen.queryByTestId("account-alias")).toBeNull());
    expect(removeAccountAlias).toHaveBeenCalledWith({ actorUrl: NEW.actorUrl });
  });

  it.each(["move-target", "move-alias"])(
    "asks before what was typed is lost: %s",
    async (field) => {
      const holds = () => jest.mocked(usePreventRemove).mock.lastCall?.[0];
      await open({ getMoveSettings: jest.fn(async () => settings()) });
      const typed = await screen.findByTestId(field);
      expect(holds()).toBe(false);
      await fireEvent.changeText(typed, "@yui@new.example");
      expect(holds()).toBe(true);
      await fireEvent.changeText(typed, "");
      expect(holds()).toBe(false);
    },
  );
});
