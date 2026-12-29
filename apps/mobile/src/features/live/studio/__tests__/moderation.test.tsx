import { Code, ConnectError } from "@connectrpc/connect";
import { onlineManager, QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { common, create, live } from "@tokuly/api";
import { router } from "expo-router";
import type { ReactElement } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { LineMenus } from "#/components/message";
import { currentAccount, isActive } from "#/features/session/account";
import { api } from "#/lib/api";
import { said } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import { useChatActions } from "../../actions";
import { ChatLine } from "../../chat-line";
import { RestrictSheet } from "../../restrict-sheet";
import { ModerationScreen } from "../moderation-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("#/features/session/account", () => ({ currentAccount: jest.fn(), isActive: jest.fn() }));
jest.mock("expo-router", () => ({ router: { push: jest.fn(), setParams: jest.fn() } }));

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
    addBannedWord: jest.fn(async ({ word }: { word: string }) => {
      words = [...words, word];
      return { words };
    }),
    removeBannedWord: jest.fn(async ({ word }: { word: string }) => {
      words = words.filter((existing) => existing !== word);
      return { words };
    }),
    listModeratedChannels: jest.fn(async () => ({ channels: [] as unknown[] })),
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

/** An answer that waits until the test lets it come. */
function later<T>(answer: T) {
  let release = () => {};
  const promise = new Promise<T>((resolve) => {
    release = () => resolve(answer);
  });
  return { promise, release: () => release() };
}

beforeEach(() => said.mockClear());
afterEach(() => onlineManager.setOnline(true));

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

  it("offline a change fails at once and is not sent when the network is back", async () => {
    const down = jest.fn(async () => {
      throw new ConnectError("", Code.Unavailable);
    });
    server({ unrestrictChatUser: down });
    await show(<ModerationScreen />);
    const lift = await screen.findByTestId("restriction-lift-h_b1");
    await act(async () => onlineManager.setOnline(false));
    await fireEvent.press(lift);
    await waitFor(() => expect(said).toHaveBeenCalledTimes(1));
    await act(async () => onlineManager.setOnline(true));
    expect(down).toHaveBeenCalledTimes(1);
  });

  it("keeps the word typed while the one before it is saved", async () => {
    const { service } = server();
    await show(<ModerationScreen />);
    await screen.findByText("scam");
    const answer = later({ words: ["spam", "scam", "bet"] });
    service.addBannedWord.mockReturnValueOnce(answer.promise);
    await fireEvent.changeText(screen.getByTestId("banned-word"), "bet");
    await fireEvent.press(screen.getByTestId("banned-word-add"));
    await fireEvent.changeText(screen.getByTestId("banned-word"), "casino");
    await act(async () => answer.release());
    await screen.findByText("bet");
    expect(screen.getByTestId("banned-word").props.value).toBe("casino");
  });

  it("shows nothing of an answer that comes after another account took over", async () => {
    const answer = later({});
    const { service } = server({ removeModerator: jest.fn(() => answer.promise) });
    await show(<ModerationScreen />);
    await fireEvent.press(await screen.findByTestId("moderator-remove-h_m1"));
    await waitFor(() => expect(service.removeModerator).toHaveBeenCalled());
    jest.mocked(isActive).mockReturnValue(false);
    await act(async () => answer.release());
    expect(said).not.toHaveBeenCalled();
    expect(service.listModerators).toHaveBeenCalledTimes(1);
  });

  it("gives a moderator the restrictions of a channel that is not theirs, and nothing that is the streamer's", async () => {
    const { service } = server({
      listModeratedChannels: async () => ({
        channels: [{ id: "c2", name: "ユイ", handle: "yui" }],
      }),
    });
    await show(<ModerationScreen asked="c2" />);
    await fireEvent.press(await screen.findByTestId("restriction-lift-h_b1"));
    await waitFor(() =>
      expect(service.unrestrictChatUser).toHaveBeenCalledWith({ channelId: "c2", userId: "b1" }),
    );
    // The words are shown, not changed.
    await screen.findByText("scam");
    for (const id of ["banned-word", "banned-word-remove-spam", "moderator-handle", "raid-policy"])
      expect(screen.queryByTestId(id)).toBeNull();
    expect(service.listModerators).not.toHaveBeenCalled();
    expect(screen.getByTestId("as-moderator")).toBeOnTheScreen();
    // Their own channel is one tap away.
    await fireEvent.press(screen.getByTestId("studio-channel-mina"));
    expect(router.setParams).toHaveBeenCalledWith({ channel: "c1" });
  });

  it("takes the channel away from someone who was dismissed while its page was open", async () => {
    let moderates = true;
    server({
      listModeratedChannels: async () => ({
        channels: moderates ? [{ id: "c2", name: "ユイ", handle: "yui" }] : [],
      }),
      unrestrictChatUser: async () => {
        moderates = false;
        throw new ConnectError("", Code.PermissionDenied, { "x-tokuly-error": "NOT_A_MODERATOR" });
      },
    });
    await show(<ModerationScreen asked="c2" />);
    await fireEvent.press(await screen.findByTestId("restriction-lift-h_b1"));
    await waitFor(() => expect(screen.queryByTestId("as-moderator")).toBeNull());
  });

  it("says so when the channel asked for could not be looked up, and shows no other", async () => {
    server({
      listModeratedChannels: async () => {
        throw new ConnectError("", Code.Unavailable);
      },
    });
    const view = await show(<ModerationScreen asked="c2" />);
    await screen.findByTestId("moderation-error");
    expect(screen.queryByTestId("live-moderation")).toBeNull();
    await view.unmount();
    // The streamer's own page stays, and says what is missing.
    await show(<ModerationScreen />);
    await screen.findByTestId("moderated-error");
    expect(screen.getByTestId("moderator-handle")).toBeOnTheScreen();
  });

  it("says under the field when nobody has the handle", async () => {
    server({
      getProfile: async () => {
        throw new ConnectError("", Code.NotFound, { "x-tokuly-error": "USER_NOT_FOUND" });
      },
    });
    await show(<ModerationScreen />);
    await fireEvent.changeText(await screen.findByTestId("moderator-handle"), "@nobody");
    await fireEvent.press(screen.getByTestId("moderator-handle-add"));
    expect(await screen.findByText("そのハンドルのユーザーは見つからないよ")).toBeOnTheScreen();
    expect(screen.getByTestId("moderator-handle").props.value).toBe("@nobody");
    await fireEvent.changeText(screen.getByTestId("moderator-handle"), "@nobody2");
    expect(screen.queryByText("そのハンドルのユーザーは見つからないよ")).toBeNull();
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
  function Line({
    message = line,
    ...viewer
  }: {
    isModerator?: boolean;
    isOwner?: boolean;
    message?: live.ChatMessage;
  }) {
    const stream = create(live.StreamSchema, { viewer, summary: { channel: { id: "c1" } } });
    const { menuOf, sheets } = useChatActions({ stream, selfId: "me", onMention: () => {} });
    return (
      <LineMenus holds={() => true}>
        <ChatLine message={message} tiers={[]} menu={() => menuOf(message)} />
        {sheets}
      </LineMenus>
    );
  }
  const openMenu = () => fireEvent(screen.getByTestId("chat-line"), "longPress");

  it("is offered to those who moderate only", async () => {
    server();
    await show(<Line />);
    await openMenu();
    expect(screen.getByTestId("sheet-reply")).toBeOnTheScreen();
    expect(screen.queryByTestId("sheet-restrict")).toBeNull();
    await screen.unmount();
    await show(<Line isModerator />);
    await openMenu();
    await fireEvent.press(screen.getByTestId("sheet-restrict"));
    expect(screen.getByTestId("restrict-send")).toBeOnTheScreen();
  });

  it("is not offered to a moderator over the streamer, another moderator or themselves", async () => {
    server();
    const offered = async (role: live.ChatRole, author: string, isOwner: boolean) => {
      const view = await show(
        <Line
          isModerator
          isOwner={isOwner}
          message={{
            ...line,
            role,
            author: create(common.AuthorSchema, { user: person(author) }),
          }}
        />,
      );
      await openMenu();
      const found = screen.queryByTestId("sheet-restrict") !== null;
      await view.unmount();
      return found;
    };
    expect(await offered(live.ChatRole.OWNER, "s1", false)).toBe(false);
    expect(await offered(live.ChatRole.MODERATOR, "m2", false)).toBe(false);
    expect(await offered(live.ChatRole.MODERATOR, "me", false)).toBe(false);
    expect(await offered(live.ChatRole.MODERATOR, "m2", true)).toBe(true);
  });

  it("is sent once, and what the sheet shows is what was sent", async () => {
    const answer = later({});
    const { service } = server({ restrictChatUser: jest.fn(() => answer.promise) });
    const onClose = jest.fn();
    await show(<RestrictSheet channelId="c1" user={person("v1")} onClose={onClose} />);
    const send = screen.getByTestId("restrict-send");
    // Two taps before the first is drawn.
    const { onClick } = send.props;
    await act(async () => {
      onClick({});
      onClick({});
    });
    await waitFor(() => expect(send).toBeDisabled());
    await fireEvent.press(screen.getByTestId("restrict-for-0"));
    expect(screen.getByTestId("restrict-for-600").props.accessibilityState).toEqual({
      checked: true,
    });
    await act(async () => answer.release());
    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1));
    expect(service.restrictChatUser).toHaveBeenCalledTimes(1);
    expect(service.restrictChatUser).toHaveBeenCalledWith(
      expect.objectContaining({ durationSeconds: 600 }),
    );
  });

  it("offline fails in the sheet, which can be closed, and is not sent later", async () => {
    const { service } = server();
    service.restrictChatUser.mockRejectedValue(new ConnectError("", Code.Unavailable));
    await show(<RestrictSheet channelId="c1" user={person("v1")} onClose={() => {}} />);
    await act(async () => onlineManager.setOnline(false));
    await fireEvent.press(screen.getByTestId("restrict-send"));
    await screen.findByTestId("restrict-error");
    await act(async () => onlineManager.setOnline(true));
    expect(service.restrictChatUser).toHaveBeenCalledTimes(1);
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
