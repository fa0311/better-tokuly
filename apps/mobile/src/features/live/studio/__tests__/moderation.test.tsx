import { Code, ConnectError } from "@connectrpc/connect";
import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { common, create, live } from "@tokuly/api";
import type { ReactElement } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { currentAccount, isActive } from "#/features/session/account";
import { api } from "#/lib/api";
import { said } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import { MessageActions } from "../../actions";
import { RestrictSheet } from "../../restrict-sheet";
import { ModerationScreen } from "../moderation-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("#/features/session/account", () => ({ currentAccount: jest.fn(), isActive: jest.fn() }));
jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));

const person = (id: string) =>
  create(common.UserSummarySchema, { id, handle: `h_${id}`, displayName: `P ${id}` });

/** A channel with one moderator, one person banned and two banned words. */
function server(methods: Record<string, unknown> = {}) {
  let words = ["spam", "scam"];
  const service = {
    listMyChannels: async () => ({
      channels: [{ summary: { id: "c1", name: "ミナ", handle: "mina" } }],
    }),
    listModerators: jest.fn(async () => ({ moderators: [{ user: person("m1") }] })),
    listChatRestrictions: jest.fn(async () => ({
      restrictions: [{ user: person("b1"), reason: "ads" }],
    })),
    getBannedWords: jest.fn(async () => ({ words })),
    setBannedWords: jest.fn(async (request: { words: string[] }) => {
      words = request.words;
      return { words };
    }),
    getRaidSettings: async () => ({
      settings: { acceptFrom: live.RaidPolicy.EVERYONE, maxPerHour: 5 },
    }),
    setRaidSettings: jest.fn(async ({ acceptFrom }: { acceptFrom: live.RaidPolicy }) => ({
      settings: { acceptFrom, maxPerHour: 5 },
    })),
    removeModerator: jest.fn(async () => ({})),
    unrestrictChatUser: jest.fn(async () => ({})),
    restrictChatUser: jest.fn(async () => ({})),
    ...methods,
  };
  const client = { service: () => service };
  jest.mocked(api).mockReturnValue(client as never);
  jest.mocked(currentAccount).mockReturnValue({ api: client } as never);
  jest.mocked(isActive).mockReturnValue(true);
  return { service, stored: () => words, elsewhere: (next: string[]) => (words = next) };
}

const show = (element: ReactElement) =>
  render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 390, height: 800 },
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

beforeEach(() => said.mockClear());

describe("the chat moderation of a channel", () => {
  it("dismisses a moderator and lifts a restriction", async () => {
    const { service } = server();
    await show(<ModerationScreen />);
    await fireEvent.press(await screen.findByTestId("moderator-remove-h_m1"));
    await waitFor(() =>
      expect(service.removeModerator).toHaveBeenCalledWith({ channelId: "c1", userId: "m1" }),
    );
    await waitFor(() => expect(service.listModerators).toHaveBeenCalledTimes(2));
    await fireEvent.press(screen.getByTestId("restriction-lift-h_b1"));
    await waitFor(() =>
      expect(service.unrestrictChatUser).toHaveBeenCalledWith({ channelId: "c1", userId: "b1" }),
    );
  });

  it("adds a word to what the server has, not to what the screen showed", async () => {
    const { stored, elsewhere } = server();
    await show(<ModerationScreen />);
    await screen.findByText("scam");
    elsewhere(["spam", "scam", "from the web"]);
    await fireEvent.changeText(screen.getByTestId("banned-word"), " two words ");
    await fireEvent.press(screen.getByTestId("banned-word-add"));
    await screen.findByText("two words");
    expect(stored()).toEqual(["spam", "scam", "from the web", "two words"]);
    await fireEvent.press(screen.getByTestId("banned-word-remove-spam"));
    await waitFor(() => expect(screen.queryByText("spam")).toBeNull());
    expect(stored()).toEqual(["scam", "from the web", "two words"]);
  });

  it("says a list could not be read, and never that it is empty", async () => {
    const { service } = server({
      listChatRestrictions: jest.fn(async () => {
        throw new ConnectError("", Code.Unavailable);
      }),
    });
    await show(<ModerationScreen />);
    await screen.findByTestId("restrictions-error");
    expect(screen.queryByTestId("restrictions-empty")).toBeNull();
    service.listChatRestrictions.mockResolvedValue({ restrictions: [] });
    await fireEvent.press(screen.getByTestId("restrictions-error-retry"));
    await screen.findByTestId("restrictions-empty");
  });

  it("says when nobody has the handle", async () => {
    server({
      getProfile: async () => {
        throw new ConnectError("", Code.NotFound, { "x-tokuly-error": "USER_NOT_FOUND" });
      },
    });
    await show(<ModerationScreen />);
    await fireEvent.changeText(await screen.findByTestId("moderator-handle"), "@nobody");
    await fireEvent.press(screen.getByTestId("moderator-handle-add"));
    await waitFor(() => expect(said).toHaveBeenCalledTimes(1));
    expect(screen.getByTestId("moderator-handle").props.value).toBe("@nobody");
  });
});

describe("restricting someone from their chat line", () => {
  const line = create(live.ChatMessageSchema, {
    id: "l1",
    kind: live.ChatMessageKind.TEXT,
    role: live.ChatRole.VIEWER,
    text: "hi",
    author: { user: person("v1") },
  });
  const actions = (
    viewer: { isModerator?: boolean; isOwner?: boolean },
    onRestrict = jest.fn(),
  ) => (
    <MessageActions
      message={line}
      stream={create(live.StreamSchema, { viewer })}
      selfId="me"
      onClose={() => {}}
      onMention={() => {}}
      onReport={() => {}}
      onRestrict={onRestrict}
    />
  );

  it("is offered to those who moderate only", async () => {
    server();
    await show(actions({}));
    expect(screen.queryByTestId("sheet-restrict")).toBeNull();
    await screen.unmount();
    const onRestrict = jest.fn();
    await show(actions({ isModerator: true }, onRestrict));
    await fireEvent.press(screen.getByTestId("sheet-restrict"));
    expect(onRestrict).toHaveBeenCalledWith(expect.objectContaining({ id: "v1" }));
  });

  it("sends the time, the reason and whether to clear; a refusal stays in the sheet", async () => {
    const { service } = server();
    const onClose = jest.fn();
    await show(<RestrictSheet channelId="c1" user={person("v1")} onClose={onClose} />);
    await fireEvent.press(screen.getByTestId("restrict-for-0"));
    await fireEvent.changeText(screen.getByTestId("restrict-reason"), " ads ");
    await fireEvent(screen.getByTestId("restrict-delete"), "valueChange", true);
    service.restrictChatUser.mockRejectedValueOnce(new ConnectError("", Code.Unavailable));
    await fireEvent.press(screen.getByTestId("restrict-send"));
    await screen.findByTestId("restrict-error");
    expect(onClose).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByTestId("restrict-send"));
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(service.restrictChatUser).toHaveBeenLastCalledWith({
      channelId: "c1",
      userId: "v1",
      durationSeconds: 0,
      reason: "ads",
      deleteMessages: true,
    });
  });
});
