import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { Code, ConnectError, chat, common, create, notes, social, stamp } from "@tokuly/api";
import { shouldRetry } from "@tokuly/core/query";
import { router } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { uploadFile } from "#/features/media/upload";
import { clearDrafts, loadDraft } from "#/features/session/drafts";
import { useHanded } from "#/features/share/shared";
import { api } from "#/lib/api";
import { positionSoon } from "#/platform/location";
import { said } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import { ComposeScreen } from "../compose-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
const mockNavigation = { setOptions: jest.fn(), dispatch: jest.fn() };
let mockLeaveGuard: ((options: { repeat(): void }) => void) | undefined;
jest.mock("expo-router", () => ({
  router: { back: jest.fn(), push: jest.fn() },
  useNavigation: () => mockNavigation,
  usePreventRemove: (prevent: boolean, callback: typeof mockLeaveGuard) => {
    mockLeaveGuard = prevent ? callback : undefined;
  },
}));
jest.mock("#/features/media/pick", () => ({ pickFromLibrary: jest.fn() }));
jest.mock("expo-crypto", () => ({ randomUUID: () => "idempotency-1" }));
// The photos' uploads: the account that took them, and the bytes kept while they go.
const mockSignedIn = { sessionId: "s-alice", userId: "u-alice", api: {} };
jest.mock("#/features/session/account", () => ({
  ...jest.requireActual<object>("#/features/session/account"),
  currentAccount: () => mockSignedIn,
  isActive: () => true,
}));
jest.mock("#/features/media/upload", () => ({
  uploadFile: jest.fn(async () => ({ id: "asset-cam" })),
}));
jest.mock("#/components/permission", () => ({
  ...jest.requireActual<object>("#/components/permission"),
  askPermission: jest.fn(async () => true),
}));
jest.mock("#/platform/location", () => ({ positionSoon: jest.fn() }));
jest.mock("#/platform/transfer", () => ({
  ...jest.requireActual<object>("#/platform/transfer"),
  keepFile: async (_key: string, uri: string) => ({ uri, size: 1 }),
  forgetFiles: jest.fn(),
}));

const FRIEND = create(common.UserSummarySchema, { id: "u-bob", handle: "bob", displayName: "Bob" });

const CAROL = create(common.UserSummarySchema, { id: "u-carol", handle: "carol" });

/** The API of one account: what each notes and social call was asked, answered the way a server would. */
function account(
  options: {
    agreed?: boolean;
    rulesFail?: () => boolean;
    draft?: notes.Draft;
    /** What GetStamp answers for a draft's stamp: the stamp, or "gone" (deleted). */
    stamp?: stamp.Stamp | "gone";
    /** Whether the account is on other servers too. */
    federates?: boolean;
    /** The note answered. */
    note?: notes.Note;
    createNote?: (request: Record<string, unknown>) => Promise<unknown>;
    listCircles?: () => Promise<{ circles: social.Circle[] }>;
  } = {},
) {
  const calls: { method: string; request: Record<string, unknown> }[] = [];
  let agreed = options.agreed ?? true;
  const record =
    (method: string, answer: (request: Record<string, unknown>) => unknown = () => ({})) =>
    async (request: Record<string, unknown>) => {
      calls.push({ method, request });
      return answer(request);
    };
  const services: Record<string, Record<string, unknown>> = {
    "tokuly.notes.v1.NoteService": {
      getNoteRules: async () => {
        if (options.rulesFail?.()) throw new ConnectError("down", Code.InvalidArgument);
        return {
          version: 3,
          agreed,
          agreedVersion: agreed ? 3 : 0,
          rules: [{ title: "やさしく", body: "みんなが気持ちよく使えるように" }],
        };
      },
      agreeToNoteRules: record("agreeToNoteRules", () => {
        agreed = true;
        return {};
      }),
      createNote: record(
        "createNote",
        options.createNote ??
          ((request) => ({
            note: create(notes.NoteSchema, { id: "n-new", text: request.text as string }),
          })),
      ),
      getNote: async () => ({ note: options.note }),
      searchHashtags: async () => ({ hashtags: [{ tag: "sanpo", noteCount: 12n }] }),
      listTrendingHashtags: async () => ({
        hashtags: [{ hashtag: { tag: "ima", noteCount: 3n } }],
      }),
    },
    "tokuly.notes.v1.NoteDraftService": {
      saveDraft: record("saveDraft", () => ({})),
      getDraft: async () => ({ draft: options.draft }),
      deleteDraft: record("deleteDraft"),
    },
    "tokuly.stamp.v1.StampStoreService": {
      getStamp: async (request: Record<string, unknown>) => {
        calls.push({ method: "getStamp", request });
        if (options.stamp === "gone") throw new ConnectError("stamp not found", Code.NotFound);
        return { stamp: options.stamp };
      },
    },
    "tokuly.identity.v1.AccountService": {
      getSettings: async () => ({
        settings: { privacy: { defaultNoteVisibility: common.Visibility.FRIENDS } },
      }),
    },
    "tokuly.federation.v1.FederationService": {
      getFederationSettings: async () => ({ settings: { enabled: options.federates ?? false } }),
    },
    "tokuly.identity.v1.ProfileService": {
      searchUsers: async () => ({ results: [{ user: CAROL }] }),
    },
    "tokuly.chat.v1.AssistService": {
      getAssistSettings: async () => ({
        settings: create(chat.AssistSettingsSchema, {
          bot: { id: "u-bot", handle: "tokuly_bot", displayName: "Tokuly Bot", bot: true },
        }),
      }),
    },
    "tokuly.social.v1.CircleService": {
      listCircles: options.listCircles ?? (async () => ({ circles: [] })),
    },
    "tokuly.social.v1.FriendService": {
      listFriends: async () => ({ friends: [{ user: FRIEND }] }),
    },
  };
  const object = {
    service: (descriptor: { typeName: string }) => services[descriptor.typeName] ?? {},
  };
  return {
    object,
    calls,
    /** The rules changed: they are to be agreed to again. */
    disagree: () => {
      agreed = false;
    },
  };
}

/** With the app's retry policy: a stamp that is gone is not asked for again. */
const newCache = () => testQueryClient({ defaultOptions: { queries: { retry: shouldRetry } } });

async function takePhoto() {
  await fireEvent.press(await screen.findByTestId("note-add-photo"));
  await fireEvent.press(screen.getByTestId("sheet-take"));
  await fireEvent(await screen.findByTestId("camera-shutter"), "accessibilityAction", {
    nativeEvent: { actionName: "activate" },
  });
  await fireEvent.press(await screen.findByTestId("media-editor-skip"));
}

async function open(element: React.ReactElement) {
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 320, height: 640 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={newCache()}>{element}</QueryClientProvider>
    </SafeAreaProvider>,
  );
}

beforeEach(() => {
  clearDrafts();
  mockLeaveGuard = undefined;
  jest.mocked(router.back).mockClear();
});

describe("ComposeScreen", () => {
  it("brings back the words left unsent, until they are posted or thrown away", async () => {
    const alice = account();
    jest.mocked(api).mockReturnValue(alice.object as never);
    await open(<ComposeScreen />);
    expect(screen.queryByTestId("note-restored")).toBeNull();
    await fireEvent.changeText(await screen.findByTestId("note-text"), "書きかけ");
    await screen.unmount();
    expect(loadDraft("note:new")).toBe("書きかけ");

    // Opened again: the words are back and it says so; throwing them away empties the field.
    await open(<ComposeScreen />);
    expect(await screen.findByTestId("note-restored")).toBeOnTheScreen();
    expect(screen.getByTestId("note-text")).toHaveDisplayValue("書きかけ");
    await fireEvent.press(screen.getByTestId("note-restored-discard"));
    expect(screen.getByTestId("note-text")).toHaveDisplayValue("");
    expect(loadDraft("note:new")).toBe("");
    await screen.unmount();

    // Posted: nothing waits the next time.
    await open(<ComposeScreen />);
    await fireEvent.changeText(await screen.findByTestId("note-text"), "こんどは送る");
    expect(loadDraft("note:new")).toBe("こんどは送る");
    await fireEvent.press(screen.getByTestId("note-post"));
    await waitFor(() => expect(router.back).toHaveBeenCalled());
    expect(loadDraft("note:new")).toBe("");
  });

  it("opened with words of its own, or for a reply, does not bring back the new note's", async () => {
    const alice = account();
    jest.mocked(api).mockReturnValue(alice.object as never);
    await open(<ComposeScreen />);
    await fireEvent.changeText(await screen.findByTestId("note-text"), "書きかけ");
    await screen.unmount();
    await open(<ComposeScreen text="シェアされた" />);
    expect(await screen.findByTestId("note-text")).toHaveDisplayValue("シェアされた");
    expect(screen.queryByTestId("note-restored")).toBeNull();
  });

  it("tells the writer that Tokuly Bot will not answer them, once they mention it", async () => {
    jest.mocked(api).mockReturnValue(account().object as never);
    await open(<ComposeScreen />);
    await fireEvent.changeText(await screen.findByTestId("note-text"), "おすすめは？");
    expect(screen.queryByTestId("bot-mention-hint")).toBeNull();
    await fireEvent.changeText(screen.getByTestId("note-text"), "@tokuly_bot おすすめは？");
    expect(await screen.findByTestId("bot-mention-hint")).toBeOnTheScreen();
  });

  it("asks for the rules first, then lets the account write", async () => {
    const alice = account({ agreed: false });
    jest.mocked(api).mockReturnValue(alice.object as never);
    await open(<ComposeScreen />);
    await fireEvent.press(await screen.findByTestId("note-rules-agree"));
    expect(await screen.findByTestId("note-text")).toBeOnTheScreen();
    expect(alice.calls).toContainEqual({ method: "agreeToNoteRules", request: { version: 3 } });
  });

  it("lets the words be written while the rules cannot be read", async () => {
    const alice = account({ rulesFail: () => true });
    jest.mocked(api).mockReturnValue(alice.object as never);
    await open(<ComposeScreen />);
    await fireEvent.changeText(await screen.findByTestId("note-text"), "電車の中で");
    expect(loadDraft("note:new")).toBe("電車の中で");
  });

  it("keeps what was written while rules that changed are agreed to again", async () => {
    let agreed = false;
    const alice = account({
      createNote: async (request) => {
        if (agreed) return { note: create(notes.NoteSchema, { id: "n-new" }) };
        void request;
        throw new ConnectError(
          "agree first",
          Code.FailedPrecondition,
          new Headers({ "x-tokuly-error": "RULES_NOT_ACCEPTED" }),
        );
      },
    });
    jest.mocked(api).mockReturnValue(alice.object as never);
    await open(<ComposeScreen />);
    await fireEvent.changeText(await screen.findByTestId("note-text"), "やあ");
    await fireEvent.press(screen.getByTestId("note-add-poll"));
    await fireEvent.press(screen.getByTestId("note-add-schedule"));
    await fireEvent.press(screen.getByTestId("note-schedule-remove"));
    await fireEvent.press(screen.getByTestId("note-add-poll"));
    await fireEvent.press(screen.getByTestId("note-warning"));
    alice.disagree();
    await fireEvent.press(screen.getByTestId("note-post"));
    await fireEvent.press(await screen.findByTestId("note-rules-agree"));
    expect(await screen.findByTestId("note-text")).toHaveDisplayValue("やあ");
    expect(screen.getByTestId("note-warning-text")).toBeOnTheScreen();
    agreed = true;
    await fireEvent.press(screen.getByTestId("note-post"));
    await waitFor(() => expect(router.back).toHaveBeenCalled());
  });

  it.each([
    { federates: true, visibility: common.Visibility.PUBLIC, says: true },
    { federates: true, visibility: common.Visibility.FOLLOWERS, says: false },
    { federates: false, visibility: common.Visibility.PUBLIC, says: false },
  ])(
    "says when other servers show the results of a poll: $says ($federates, $visibility)",
    async ({ federates, visibility, says }) => {
      const line = "ほかのサーバーの人には、終わるまで結果は見えないよ";
      const draft = create(notes.DraftSchema, {
        id: "d-1",
        content: { text: "どっち？", visibility },
      });
      jest.mocked(api).mockReturnValue(account({ federates, draft }).object as never);
      await open(<ComposeScreen draft="d-1" />);
      await fireEvent.press(await screen.findByTestId("note-add-poll"));
      expect(screen.queryByText(line)).toBeNull();
      await fireEvent.press(screen.getByText("投票したあと"));
      if (says) {
        expect(await screen.findByText(line)).toBeOnTheScreen();
      } else {
        await act(async () => {});
        expect(screen.queryByText(line)).toBeNull();
      }
    },
  );

  it("offers tags and people for what is being typed, and writes the one tapped in", async () => {
    const alice = account();
    jest.mocked(api).mockReturnValue(alice.object as never);
    await open(<ComposeScreen />);
    const type = async (text: string) => {
      await fireEvent.changeText(screen.getByTestId("note-text"), text);
      await fireEvent(screen.getByTestId("note-text"), "selectionChange", {
        nativeEvent: { selection: { start: text.length, end: text.length } },
      });
    };
    await screen.findByTestId("note-text");
    // Before anything is typed: the tags in use now, and friends.
    await type("#");
    await fireEvent.press(await screen.findByTestId("note-suggestion-ima"));
    expect(screen.getByTestId("note-text")).toHaveDisplayValue("#ima ");
    await type("#san");
    expect(await screen.findByTestId("note-suggestion-sanpo")).toHaveTextContent(/12件/);
    await type("@");
    expect(await screen.findByTestId("note-suggestion-u-bob")).toBeOnTheScreen();
    await type("@ca");
    await fireEvent.press(await screen.findByTestId("note-suggestion-u-carol"));
    expect(screen.getByTestId("note-text")).toHaveDisplayValue("@carol ");
  });

  it("schedules a new note, and brings its audience and warning back with unsent words", async () => {
    const alice = account();
    jest.mocked(api).mockReturnValue(alice.object as never);
    await open(<ComposeScreen />);
    await fireEvent.changeText(await screen.findByTestId("note-text"), "あとで");
    await fireEvent.press(screen.getByTestId("note-warning"));
    await fireEvent.changeText(screen.getByTestId("note-warning-text"), "ネタバレ");
    await fireEvent.press(screen.getByTestId("note-audience"));
    await fireEvent.press(await screen.findByTestId("audience-chosen"));
    await fireEvent.press(await screen.findByTestId("audience-person-bob"));
    await fireEvent.press(screen.getByTestId("audience-done"));
    await screen.unmount();

    await open(<ComposeScreen />);
    expect(await screen.findByTestId("note-warning-text")).toHaveDisplayValue("ネタバレ");
    await fireEvent.press(screen.getByTestId("note-add-schedule"));
    await fireEvent.press(screen.getByTestId("note-post"));
    await waitFor(() => expect(router.back).toHaveBeenCalled());
    const saved = alice.calls.find((call) => call.method === "saveDraft")!.request;
    expect(saved).toMatchObject({
      content: { text: "あとで", contentWarningText: "ネタバレ", directUserIds: ["u-bob"] },
    });
    const at = Number((saved.scheduledAt as { seconds: bigint }).seconds) * 1000;
    expect(at).toBeGreaterThan(Date.now() + 5 * 60_000);
    expect(alice.calls.some((call) => call.method === "createNote")).toBe(false);
  });

  it("posts a photo taken with the camera, uploaded as the account that took it", async () => {
    const alice = account();
    jest.mocked(api).mockReturnValue(alice.object as never);
    await open(<ComposeScreen />);
    await fireEvent.changeText(await screen.findByTestId("note-text"), "いまの空");
    await takePhoto();
    await waitFor(() => expect(uploadFile).toHaveBeenCalled());
    expect(jest.mocked(uploadFile).mock.calls[0]?.[0]).toBe(mockSignedIn);
    await waitFor(() => expect(screen.getByTestId("note-post")).not.toBeDisabled());
    await fireEvent.press(screen.getByTestId("note-post"));
    await waitFor(() =>
      expect(alice.calls.find((call) => call.method === "createNote")?.request).toMatchObject({
        text: "いまの空",
        assetIds: ["asset-cam"],
      }),
    );
  });

  it("sends each photo's alt text and sensitivity with the note", async () => {
    const alice = account();
    jest.mocked(api).mockReturnValue(alice.object as never);
    await open(<ComposeScreen />);
    await takePhoto();
    await fireEvent.changeText(await screen.findByTestId("note-photo-alt-0"), " 夕焼けの川 ");
    await fireEvent.press(screen.getByTestId("note-photo-sensitive-0"));
    await waitFor(() => expect(screen.getByTestId("note-post")).not.toBeDisabled());
    await fireEvent.press(screen.getByTestId("note-post"));
    await waitFor(() =>
      expect(alice.calls.find((call) => call.method === "createNote")?.request).toMatchObject({
        assetIds: ["asset-cam"],
        attachmentDetails: [{ assetId: "asset-cam", altText: "夕焼けの川", sensitive: true }],
      }),
    );
  });

  it("posts to the people picked, once, with the client of the account that tapped", async () => {
    const alice = account();
    const bob = account();
    jest.mocked(api).mockReturnValue(alice.object as never);
    await open(<ComposeScreen />);
    await fireEvent.changeText(await screen.findByTestId("note-text"), "ないしょの話 #himitsu");
    await fireEvent.press(screen.getByTestId("note-audience"));
    await fireEvent.press(await screen.findByTestId("audience-chosen"));
    await fireEvent.press(await screen.findByTestId("audience-person-bob"));
    await fireEvent.press(screen.getByTestId("audience-done"));
    // Another account takes over while the note is on its way: it still goes out as the first.
    await fireEvent.press(screen.getByTestId("note-post"));
    jest.mocked(api).mockReturnValue(bob.object as never);
    await waitFor(() =>
      expect(alice.calls.some((call) => call.method === "createNote")).toBe(true),
    );
    const sent = alice.calls.find((call) => call.method === "createNote")!.request;
    expect(sent).toMatchObject({
      text: "ないしょの話 #himitsu",
      visibility: common.Visibility.PRIVATE,
      directUserIds: ["u-bob"],
    });
    expect(sent.idempotencyKey).toBe("idempotency-1");
    expect(bob.calls).toEqual([]);
  });

  it("posts to a circle with the circle it was offered for, which is read once", async () => {
    const club = create(social.CircleSchema, {
      id: "c-club",
      kind: social.CircleKind.CUSTOM,
      name: "部活",
    });
    const listCircles = jest
      .fn<Promise<{ circles: social.Circle[] }>, []>()
      .mockResolvedValueOnce({ circles: [club] })
      // Another read would not be there yet when the note goes.
      .mockReturnValue(new Promise(() => {}));
    const alice = account({ listCircles });
    jest.mocked(api).mockReturnValue(alice.object as never);
    await open(<ComposeScreen />);
    await fireEvent.changeText(await screen.findByTestId("note-text"), "部活のみんなへ");
    await fireEvent.press(screen.getByTestId("note-audience"));
    await fireEvent.press(await screen.findByTestId("audience-circle"));
    await fireEvent.press(screen.getByTestId("audience-done"));
    await fireEvent.press(screen.getByTestId("note-post"));
    await waitFor(() =>
      expect(alice.calls.some((call) => call.method === "createNote")).toBe(true),
    );
    expect(alice.calls.find((call) => call.method === "createNote")!.request).toMatchObject({
      visibility: common.Visibility.CIRCLE,
      circleId: "c-club",
    });
    expect(listCircles).toHaveBeenCalledTimes(1);
  });

  it("does not post to a circle before it is known which", async () => {
    const alice = account({
      listCircles: () => new Promise(() => {}),
      draft: create(notes.DraftSchema, {
        id: "d-circle",
        content: { text: "部活のみんなへ", visibility: common.Visibility.CIRCLE },
      }),
    });
    jest.mocked(api).mockReturnValue(alice.object as never);
    await open(<ComposeScreen draft="d-circle" />);
    expect(await screen.findByDisplayValue("部活のみんなへ")).toBeOnTheScreen();
    expect(screen.getByTestId("note-post")).toBeDisabled();
    await fireEvent.press(screen.getByTestId("note-audience"));
    expect(await screen.findByTestId("audience-done")).toBeDisabled();
    // Nothing else is held back.
    await fireEvent.press(screen.getByTestId("audience-friends"));
    expect(screen.getByTestId("audience-done")).toBeEnabled();
    expect(screen.getByTestId("note-post")).toBeEnabled();
  });

  it("leaves after a successful post without re-enabling the unsaved guard", async () => {
    let finishPost!: (result: unknown) => void;
    const pendingPost = new Promise<unknown>((resolve) => {
      finishPost = resolve;
    });
    const alice = account({ createNote: () => pendingPost });
    jest.mocked(api).mockReturnValue(alice.object as never);
    await open(<ComposeScreen />);
    await fireEvent.changeText(await screen.findByTestId("note-text"), "投稿したよ");
    await takePhoto();
    await waitFor(() => expect(screen.getByTestId("note-post")).not.toBeDisabled());
    expect(mockLeaveGuard).toBeDefined();

    await fireEvent.press(screen.getByTestId("note-post"));
    await waitFor(() =>
      expect(alice.calls.some((call) => call.method === "createNote")).toBe(true),
    );
    await waitFor(() => expect(mockLeaveGuard).toBeUndefined());
    expect(router.back).not.toHaveBeenCalled();

    await act(async () => {
      finishPost({ note: create(notes.NoteSchema, { id: "n-new", text: "投稿したよ" }) });
    });
    expect(router.back).toHaveBeenCalledTimes(1);
    expect(mockLeaveGuard).toBeUndefined();
  });

  it("keeps words alone without a question, says so, and brings them back", async () => {
    jest.mocked(api).mockReturnValue(account().object as never);
    await open(<ComposeScreen />);
    await fireEvent.changeText(await screen.findByTestId("note-text"), "あとで書く");
    await fireEvent.press(screen.getByTestId("note-warning"));
    await fireEvent.changeText(screen.getByTestId("note-warning-text"), "ネタバレ");
    expect(mockLeaveGuard).toBeUndefined();
    await screen.unmount();
    expect(said).toHaveBeenCalledWith("下書きに保存したよ");
    await open(<ComposeScreen />);
    expect(await screen.findByTestId("note-text")).toHaveDisplayValue("あとで書く");
    expect(screen.getByTestId("note-warning-text")).toHaveDisplayValue("ネタバレ");
    // The words over nothing are kept nowhere.
    await fireEvent.changeText(screen.getByTestId("note-text"), "");
    expect(mockLeaveGuard).toBeDefined();
  });

  it("offers to keep what was written as a draft when leaving with a poll", async () => {
    const alice = account();
    jest.mocked(api).mockReturnValue(alice.object as never);
    await open(<ComposeScreen />);
    await fireEvent.changeText(await screen.findByTestId("note-text"), "あとで書く");
    await fireEvent.press(screen.getByTestId("note-add-poll"));
    expect(mockLeaveGuard).toBeDefined();
    await act(async () => mockLeaveGuard?.({ repeat: jest.fn() }));
    await fireEvent.press(await screen.findByTestId("sheet-draft"));
    await waitFor(() =>
      expect(alice.calls).toContainEqual({
        method: "saveDraft",
        request: expect.objectContaining({
          draftId: "",
          content: expect.objectContaining({ text: "あとで書く" }),
        }),
      }),
    );
    expect(router.back).toHaveBeenCalledTimes(1);
    expect(mockLeaveGuard).toBeUndefined();
  });

  it("leaves when what was written is thrown away", async () => {
    jest.mocked(api).mockReturnValue(account().object as never);
    await open(<ComposeScreen />);
    await fireEvent.changeText(await screen.findByTestId("note-text"), "やっぱりやめる");
    await fireEvent.press(screen.getByTestId("note-add-poll"));
    const repeat = jest.fn();
    await act(async () => mockLeaveGuard?.({ repeat }));
    expect(repeat).not.toHaveBeenCalled();
    await fireEvent.press(await screen.findByTestId("sheet-discard"));
    expect(repeat).toHaveBeenCalledTimes(1);
    expect(mockLeaveGuard).toBeUndefined();
    await screen.unmount();
    expect(said).not.toHaveBeenCalled();
    expect(loadDraft("note:new")).toBe("");
  });

  it("asks over the name of a place still being typed, which no draft can hold", async () => {
    jest.mocked(api).mockReturnValue(account().object as never);
    await open(<ComposeScreen />);
    await fireEvent.changeText(await screen.findByTestId("note-text"), "ついた");
    await fireEvent.press(screen.getByTestId("note-add-place"));
    expect(mockLeaveGuard).toBeUndefined();
    await fireEvent.changeText(screen.getByTestId("note-place-name"), "えき");
    expect(mockLeaveGuard).toBeDefined();
    // Put away, the name is given up with its form.
    await fireEvent.press(screen.getByTestId("note-place-cancel"));
    expect(mockLeaveGuard).toBeUndefined();
    await fireEvent.press(screen.getByTestId("note-add-place"));
    expect(screen.getByTestId("note-place-name")).toHaveDisplayValue("");

    await fireEvent.changeText(screen.getByTestId("note-place-name"), "えき");
    const repeat = jest.fn();
    await act(async () => mockLeaveGuard?.({ repeat }));
    expect(await screen.findByTestId("sheet-discard")).toBeOnTheScreen();
    expect(screen.queryByTestId("sheet-draft")).toBeNull();
    expect(repeat).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByTestId("sheet-discard"));
    expect(repeat).toHaveBeenCalledTimes(1);
    await screen.unmount();
    expect(loadDraft("note:new")).toBe("");
  });

  it("asks over a shared picture while the rules are still shown", async () => {
    jest.mocked(api).mockReturnValue(account({ agreed: false }).object as never);
    useHanded.getState().hand("note", {
      text: "",
      files: [
        { kind: "image", uri: "file:///sora.jpg", name: "sora.jpg", contentType: "image/jpeg" },
      ],
    });
    await open(<ComposeScreen />);
    expect(await screen.findByTestId("note-rules")).toBeOnTheScreen();
    await waitFor(() => expect(mockLeaveGuard).toBeDefined());
    const repeat = jest.fn();
    await act(async () => mockLeaveGuard?.({ repeat }));
    await fireEvent.press(await screen.findByTestId("sheet-discard"));
    expect(repeat).toHaveBeenCalledTimes(1);
  });

  it("says who the note goes to when nothing is picked: the account's usual audience", async () => {
    const alice = account();
    jest.mocked(api).mockReturnValue(alice.object as never);
    await open(<ComposeScreen />);
    expect(await screen.findByText("ともだち ▾")).toBeOnTheScreen();
    await fireEvent.changeText(screen.getByTestId("note-text"), "いつもどおり");
    await fireEvent.press(screen.getByTestId("note-post"));
    await waitFor(() =>
      expect(alice.calls.some((call) => call.method === "createNote")).toBe(true),
    );
    // The choice stays the server's: it knows the setting as it is now.
    expect(alice.calls.find((call) => call.method === "createNote")!.request).toMatchObject({
      visibility: common.Visibility.UNSPECIFIED,
    });
  });

  it("keeps the time a scheduled draft goes out when it is saved again", async () => {
    // In three days.
    const seconds = BigInt(Math.floor(Date.now() / 1000) + 3 * 86_400);
    const scheduledAt = { seconds, nanos: 0 };
    const alice = account({
      draft: create(notes.DraftSchema, {
        id: "d-1",
        content: { text: "あしたの朝に" },
        scheduledAt,
      }),
    });
    jest.mocked(api).mockReturnValue(alice.object as never);
    await open(<ComposeScreen draft="d-1" />);
    await fireEvent.changeText(await screen.findByTestId("note-text"), "あしたの朝に！");
    // The time is shown, and the only way on is to keep it.
    expect(screen.getByTestId("note-schedule")).toBeOnTheScreen();
    expect(screen.queryByTestId("note-save-draft")).toBeNull();
    await fireEvent.press(screen.getByTestId("note-post"));
    await waitFor(() =>
      expect(alice.calls).toContainEqual({
        method: "saveDraft",
        request: expect.objectContaining({
          draftId: "d-1",
          scheduledAt: expect.objectContaining({ seconds }),
        }),
      }),
    );
  });

  it.each([
    [
      "can no longer be used",
      create(stamp.StampSchema, {
        stampRef: { id: "s-gone", packId: "p1", name: "にゃー", imageUrl: "/media/s-gone.webp" },
        usable: false,
      }),
    ],
    ["was deleted", "gone" as const],
  ])("leaves out a draft's stamp that %s, instead of posting it unseen", async (_case, answer) => {
    const alice = account({
      draft: create(notes.DraftSchema, {
        id: "d-1",
        content: { text: "これ見て", stampId: "s-gone" },
      }),
      stamp: answer,
    });
    jest.mocked(api).mockReturnValue(alice.object as never);
    await open(<ComposeScreen draft="d-1" />);
    await screen.findByTestId("note-text");
    await waitFor(() => expect(alice.calls.some((call) => call.method === "getStamp")).toBe(true));
    await act(async () => {});
    expect(screen.queryByTestId("note-remove-stamp")).toBeNull();
    await fireEvent.press(screen.getByTestId("note-post"));
    await waitFor(() =>
      expect(alice.calls.some((call) => call.method === "createNote")).toBe(true),
    );
    expect(alice.calls.find((call) => call.method === "createNote")!.request).toMatchObject({
      text: "これ見て",
      stampId: "",
    });
  });
});

describe("a note's place", () => {
  const everyone = async () => {
    await fireEvent.press(screen.getByTestId("note-audience"));
    await fireEvent.press(await screen.findByTestId("audience-public"));
    await fireEvent.press(screen.getByTestId("audience-done"));
  };
  const tag = async (name: string) => {
    await fireEvent.press(await screen.findByTestId("note-add-place"));
    await fireEvent.changeText(screen.getByTestId("note-place-name"), name);
    await fireEvent.press(screen.getByTestId("note-place-save"));
  };
  const posted = (alice: ReturnType<typeof account>) =>
    alice.calls.find((call) => call.method === "createNote")?.request;

  beforeEach(() => {
    jest.mocked(positionSoon).mockReset();
    jest.mocked(positionSoon).mockResolvedValue({ lat: 35.6, lng: 139.7 } as never);
  });

  it("is where the phone is, under the name it is given", async () => {
    const alice = account();
    jest.mocked(api).mockReturnValue(alice.object as never);
    await open(<ComposeScreen text="ついた" />);
    await tag(" えき ");
    expect(await screen.findByTestId("note-place")).toHaveTextContent("えき");
    await everyone();
    await fireEvent.press(screen.getByTestId("note-post"));
    await waitFor(() => expect(posted(alice)).toBeDefined());
    expect(posted(alice)?.place).toEqual({
      name: "えき",
      location: { lat: 35.6, lng: 139.7 },
      placeId: "",
    });
  });

  it("is named in a sheet whose buttons stay in view while the field scrolls", async () => {
    jest.mocked(api).mockReturnValue(account().object as never);
    await open(<ComposeScreen />);
    await fireEvent.press(await screen.findByTestId("note-add-place"));
    const fields = screen.getByTestId("note-place-fields");
    expect(fields).toContainElement(screen.getByTestId("note-place-name"));
    for (const button of ["note-place-save", "note-place-pick", "note-place-cancel"])
      expect(fields).not.toContainElement(screen.getByTestId(button));
  });

  it("stays off when the phone does not know where it is", async () => {
    jest.mocked(positionSoon).mockResolvedValue(null);
    jest.mocked(api).mockReturnValue(account().object as never);
    await open(<ComposeScreen />);
    await tag("えき");
    await waitFor(() =>
      expect(said).toHaveBeenCalledWith("位置情報が取れなかった…設定を確認してね"),
    );
    expect(screen.getByTestId("note-place-name")).toHaveDisplayValue("えき");
  });

  it("stays off when the form is cancelled before the phone knows where it is", async () => {
    let found: (position: unknown) => void = () => {};
    jest.mocked(positionSoon).mockReturnValue(new Promise((resolve) => (found = resolve)) as never);
    const alice = account();
    jest.mocked(api).mockReturnValue(alice.object as never);
    await open(<ComposeScreen text="やめた" />);
    await tag("えき");
    await waitFor(() => expect(positionSoon).toHaveBeenCalled());
    await fireEvent.press(screen.getByTestId("note-place-cancel"));
    expect(screen.queryByTestId("note-place-form")).toBeNull();
    await act(async () => found({ lat: 35.6, lng: 139.7 }));
    expect(screen.queryByTestId("note-place")).toBeNull();
    await fireEvent.press(screen.getByTestId("note-post"));
    await waitFor(() => expect(posted(alice)).toBeDefined());
    expect(posted(alice)?.place).toBeUndefined();
  });
});
