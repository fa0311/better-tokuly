import { create } from "@bufbuild/protobuf";
import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { Code, ConnectError, common, geo, notes } from "@tokuly/api";
import { router } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { clearDrafts, loadDraft } from "#/features/session/drafts";
import { useSessionStore } from "#/features/session/store";
import { positionSoon } from "#/platform/location";
import { answerNextConfirm, pendingConfirms, said } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import { hereHref, hereOf } from "../here-href";
import { HereScreen } from "../screen";

let mockLeaveGuard: unknown;
jest.mock("expo-router", () => ({
  router: { push: jest.fn(), back: jest.fn() },
  usePreventRemove: (prevent: boolean, ask: unknown) => {
    mockLeaveGuard = prevent ? ask : undefined;
  },
}));
jest.mock("#/platform/location", () => ({
  ...jest.requireActual<object>("#/platform/location"),
  positionSoon: jest.fn(),
  readLocationAccess: async () => ({ foreground: "granted", servicesEnabled: true }),
}));
let mockSwitched = false;
jest.mock("#/features/session/as-account", () => ({
  asAccount: async (run: (account: unknown) => Promise<unknown>) => {
    const answer = await run({
      api: jest.requireMock<typeof import("#/lib/api")>("#/lib/api").api(),
    });
    return mockSwitched ? undefined : answer;
  },
}));
const mockAnswers: Record<string, jest.Mock> = {};
jest.mock("#/lib/api", () => ({
  api: () => ({
    service: () =>
      new Proxy({}, { get: (_, name: string) => mockAnswers[name] ?? (async () => ({})) }),
  }),
}));

const HERE = { lat: 35.1, lng: 139.2 };
const CAFE = { ...HERE, placeId: "p1", name: "みんなのカフェ" };
const MIO = { id: "u2", handle: "mio", displayName: "みお" };
const WORDS = "ベンチの裏を見てね";
const refused = (reason: string) =>
  new ConnectError(reason, Code.FailedPrecondition, { "x-tokuly-error": reason });
const nearby = create(geo.PlaceSchema, {
  id: "p1",
  ownerId: "someone",
  name: CAFE.name,
  center: { lat: 35.1, lng: 139.2001 },
  visibility: common.Visibility.PUBLIC,
});

beforeEach(() => {
  jest.clearAllMocks();
  clearDrafts();
  mockSwitched = false;
  for (const name of Object.keys(mockAnswers)) delete mockAnswers[name];
  jest
    .mocked(positionSoon)
    .mockImplementation(
      async () => ({ ...HERE, accuracyMeters: 10, recordedAt: Date.now() }) as never,
    );
  Object.assign(mockAnswers, {
    checkIn: jest.fn(async () => create(geo.CheckInResponseSchema, { visit: { center: HERE } })),
    createNote: jest.fn(async () => ({ note: create(notes.NoteSchema, { id: "n1" }) })),
    createDrop: jest.fn(async () => ({
      drop: create(geo.DropSchema, { id: "d1", mine: true, where: { id: "w", point: HERE } }),
    })),
    getNoteRules: jest.fn(async () => ({ version: 1, agreed: true, agreedVersion: 1, rules: [] })),
    searchPlaces: jest.fn(async () => ({ results: [{ place: nearby, name: nearby.name }] })),
    reverseGeocode: jest.fn(async () => ({ result: { name: "渋谷" } })),
    listFriends: jest.fn(async () => ({ friends: [{ user: MIO }] })),
    getBalance: jest.fn(async () => ({ balance: { coins: 400n, revision: 1n } })),
    getDropGiftTerms: jest.fn(async () =>
      create(geo.GetDropGiftTermsResponseSchema, {
        minCoins: 10n,
        maxCoins: 1000n,
        shares: [1, 3, 5, 10],
        platformFeePercent: 30,
      }),
    ),
  });
  useSessionStore.setState({
    state: { status: "signedIn", sessionId: "s", me: { user: { id: "me" } } } as never,
  });
});

const show = (context: Parameters<typeof HereScreen>[0]["context"]) =>
  render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 390, height: 844 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={testQueryClient()}>
        <HereScreen context={context} />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
const write = (words: string) => fireEvent.changeText(screen.getByTestId("here-text"), words);
const submit = async () => {
  await waitFor(() => expect(screen.getByTestId("here-submit")).toBeEnabled());
  await fireEvent.press(screen.getByTestId("here-submit"));
};
const requestOf = (call: string) => mockAnswers[call]?.mock.calls.at(-1)?.[0];

it("keeps where it was opened in its address", () => {
  for (const context of [
    { kind: "note" as const, spot: { ...CAFE, named: true } },
    { kind: "checkIn" as const, spot: { ...CAFE, named: false } },
    { kind: "checkIn" as const, spot: undefined },
  ]) {
    const { searchParams } = new URL(hereHref(context), "https://example.test");
    expect(hereOf(Object.fromEntries(searchParams))).toEqual(context);
  }
});

describe("several at once", () => {
  it("makes each from what was given once", async () => {
    await show({ kind: "checkIn", spot: CAFE });
    await write(WORDS);
    await fireEvent.press(screen.getByTestId("here-with-open"));
    await fireEvent.press(await screen.findByTestId("here-with-mio"));
    await fireEvent.press(screen.getByTestId("here-with-confirm"));
    await fireEvent.press(screen.getByTestId("here-kind-note"));
    await fireEvent.press(screen.getByTestId("here-kind-drop"));
    await submit();
    await waitFor(() => expect(router.back).toHaveBeenCalledTimes(1));
    expect(requestOf("checkIn")).toEqual({
      where: { case: "placeId", value: "p1" },
      message: WORDS,
      withUserIds: ["u2"],
    });
    expect(requestOf("createNote")).toMatchObject({
      text: WORDS,
      place: { placeId: "p1", name: CAFE.name, location: HERE },
    });
    expect(requestOf("createDrop")).toMatchObject({
      text: WORDS,
      audience: geo.DropAudience.FRIENDS,
    });
    expect(said).toHaveBeenCalledTimes(1);
    expect(loadDraft("note:here")).toBe("");
  });

  it("says which was not made, keeps the others and offers only that one again", async () => {
    mockAnswers.createNote = jest
      .fn(async () => ({ note: create(notes.NoteSchema, { id: "n1" }) }))
      .mockRejectedValueOnce(refused("NOTE_TOO_LONG"));
    await show({ kind: "checkIn", spot: CAFE });
    await write(WORDS);
    await fireEvent.press(screen.getByTestId("here-kind-note"));
    await submit();
    expect(await screen.findByTestId("here-checkIn-made")).toBeOnTheScreen();
    expect(screen.queryByTestId("here-note-made")).toBeNull();
    expect(screen.getByTestId("here-kind-checkIn")).toBeDisabled();
    expect(router.back).not.toHaveBeenCalled();
    expect(screen.getByTestId("here-submit")).toHaveTextContent("もう一度ためす");
    await submit();
    await waitFor(() => expect(router.back).toHaveBeenCalledTimes(1));
    expect(mockAnswers.checkIn).toHaveBeenCalledTimes(1);
    expect(mockAnswers.createNote).toHaveBeenCalledTimes(2);
  });

  it("says whose text it is too long for, and takes it without that one", async () => {
    await show({ kind: "note", spot: CAFE });
    await fireEvent.press(screen.getByTestId("here-kind-checkIn"));
    await write("あ".repeat(201));
    expect(screen.getByText("チェックインのひとことは200文字までだよ")).toBeOnTheScreen();
    expect(screen.getByTestId("here-submit")).toBeDisabled();
    await fireEvent.press(screen.getByTestId("here-kind-checkIn"));
    await submit();
    await waitFor(() => expect(router.back).toHaveBeenCalled());
  });
});

describe("where it is", () => {
  it("is where the phone is, or a place around it", async () => {
    await show({ kind: "checkIn" });
    expect(await screen.findByText("📍 いまここ(渋谷)")).toBeOnTheScreen();
    await fireEvent.press(await screen.findByTestId("here-where-p1"));
    await submit();
    await waitFor(() =>
      expect(requestOf("checkIn")?.where).toEqual({ case: "placeId", value: "p1" }),
    );
  });

  it("has the room of the places from the start: one line, whatever arrives", async () => {
    let arrive = (_: unknown) => {};
    mockAnswers.searchPlaces = jest.fn(() => new Promise((resolve) => (arrive = resolve)));
    await show({ kind: "checkIn" });
    const room = screen.getByTestId("here-where").props.style;
    await screen.findByText("📍 いまここ(渋谷)");
    await act(async () => arrive({ results: [{ place: nearby, name: nearby.name }] }));
    expect(await screen.findByTestId("here-where-p1")).toBeOnTheScreen();
    expect(screen.getByTestId("here-where").props.style).toEqual(room);
    expect(screen.getByTestId("here-places").props.horizontal).toBe(true);
  });

  it("is asked for again when the phone cannot tell", async () => {
    jest.mocked(positionSoon).mockResolvedValueOnce(null);
    await show({ kind: "checkIn" });
    expect(await screen.findByText(/現在地がわからないよ/)).toBeOnTheScreen();
    expect(screen.getByTestId("here-submit")).toBeDisabled();
    await fireEvent.press(screen.getByTestId("here-retry-position"));
    expect(await screen.findByText("📍 いまここ(渋谷)")).toBeOnTheScreen();
    await submit();
    await waitFor(() =>
      expect(requestOf("checkIn")?.where).toEqual({ case: "position", value: HERE }),
    );
  });

  it("is no position from longer ago than a few minutes", async () => {
    jest
      .mocked(positionSoon)
      .mockResolvedValue({ ...HERE, recordedAt: Date.now() - 10 * 60_000 } as never);
    await show({ kind: "checkIn" });
    expect(await screen.findByText(/現在地がわからないよ/)).toBeOnTheScreen();
  });

  it("can be a place that is looked for, without the phone's position", async () => {
    jest.mocked(positionSoon).mockResolvedValue(null);
    await show({ kind: "checkIn" });
    await fireEvent.press(await screen.findByTestId("here-find"));
    await fireEvent.changeText(screen.getByTestId("place-finder-search"), "カフェ");
    await fireEvent.press(await screen.findByTestId("found-p1"));
    expect(await screen.findByTestId("here-where-found")).toBeOnTheScreen();
    await submit();
    await waitFor(() =>
      expect(requestOf("checkIn")?.where).toEqual({ case: "placeId", value: "p1" }),
    );
  });

  it("takes a check-in only at someone else's place for friends", async () => {
    await show({ kind: "checkIn", spot: { ...CAFE, named: false } });
    expect(screen.getByTestId("here-kind-note")).toBeDisabled();
    expect(screen.getByTestId("here-kind-drop")).toBeDisabled();
  });
});

describe("a check-in", () => {
  it("is told once per opening", async () => {
    await show({ kind: "checkIn", spot: CAFE });
    await submit();
    await waitFor(() => expect(router.back).toHaveBeenCalledTimes(1));
    expect(screen.getByTestId("here-submit")).toBeDisabled();
    expect(mockAnswers.checkIn).toHaveBeenCalledTimes(1);
  });

  it("answered after the form was left closes nothing else", async () => {
    const answer = Promise.withResolvers<unknown>();
    mockAnswers.checkIn = jest.fn(() => answer.promise);
    const view = await show({ kind: "checkIn", spot: CAFE });
    await submit();
    await view.unmount();
    await act(async () => answer.resolve(create(geo.CheckInResponseSchema, {})));
    expect(router.back).not.toHaveBeenCalled();
  });

  it("closes and says nothing over the next account's screens", async () => {
    mockSwitched = true;
    await show({ kind: "checkIn", spot: CAFE });
    await submit();
    await waitFor(() => expect(mockAnswers.checkIn).toHaveBeenCalled());
    expect(router.back).not.toHaveBeenCalled();
    expect(said).not.toHaveBeenCalled();
  });
});

describe("a note", () => {
  it("carries the place until it is taken off", async () => {
    await show({ kind: "note", spot: CAFE });
    expect(await screen.findByTestId("note-place")).toHaveTextContent(CAFE.name);
    await fireEvent.press(screen.getByTestId("note-place-remove"));
    await write(WORDS);
    await submit();
    await waitFor(() => expect(requestOf("createNote")).toMatchObject({ text: WORDS }));
    expect(requestOf("createNote")?.place).toBeUndefined();
  });

  it("waits for the rules, which stand in its place", async () => {
    let agreed = false;
    mockAnswers.getNoteRules = jest.fn(async () => ({
      version: 1,
      agreed,
      agreedVersion: 0,
      rules: [{ title: "やさしく", body: "" }],
    }));
    mockAnswers.agreeToNoteRules = jest.fn(async () => {
      agreed = true;
      return {};
    });
    await show({ kind: "note", spot: CAFE });
    await write(WORDS);
    expect(await screen.findByTestId("note-rules")).toBeOnTheScreen();
    expect(screen.getByTestId("here-submit")).toBeDisabled();
    await fireEvent.press(screen.getByTestId("note-rules-agree"));
    await submit();
    await waitFor(() => expect(mockAnswers.createNote).toHaveBeenCalled());
  });

  it("keeps its words without a question and says so, and can be kept over a poll", async () => {
    await show({ kind: "note", spot: CAFE });
    expect(await screen.findByTestId("note-place")).toBeOnTheScreen();
    expect(mockLeaveGuard).toBeUndefined();
    await write(WORDS);
    expect(mockLeaveGuard).toBeUndefined();
    expect(loadDraft("note:here")).toBe(WORDS);
    await screen.unmount();
    expect(said).toHaveBeenCalledWith("下書きに保存したよ");

    await show({ kind: "note", spot: CAFE });
    await fireEvent.press(await screen.findByTestId("note-add-poll"));
    await act(async () => (mockLeaveGuard as (event: unknown) => void)({ repeat: jest.fn() }));
    expect(await screen.findByTestId("sheet-draft")).toBeOnTheScreen();
  });
});

describe("left before it is sent", () => {
  const rulesNotAgreed = () =>
    (mockAnswers.getNoteRules = jest.fn(async () => ({
      version: 1,
      agreed: false,
      agreedVersion: 0,
      rules: [{ title: "やさしく", body: "" }],
    })));
  const leave = async () => {
    const repeat = jest.fn();
    await act(async () => (mockLeaveGuard as (event: unknown) => void)({ repeat }));
    return repeat;
  };

  it("does not ask over words, which come back as what they were to become", async () => {
    rulesNotAgreed();
    await show({ kind: "checkIn", spot: CAFE });
    await fireEvent.press(screen.getByTestId("here-kind-note"));
    await write(WORDS);
    expect(await screen.findByTestId("note-rules")).toBeOnTheScreen();
    expect(mockLeaveGuard).toBeUndefined();
    await screen.unmount();

    await show({ kind: "checkIn", spot: CAFE });
    expect(screen.getByTestId("here-text")).toHaveDisplayValue(WORDS);
    expect(screen.getByTestId("here-kind-note")).toBeChecked();
    // Thrown away, it is the form it was opened as.
    await fireEvent.press(screen.getByTestId("here-restored-discard"));
    expect(screen.getByTestId("here-kind-note")).not.toBeChecked();
    expect(screen.getByTestId("here-kind-checkIn")).toBeChecked();
  });

  it("asks over people who were picked, with the rules not agreed to or for no note at all", async () => {
    rulesNotAgreed();
    await show({ kind: "note", spot: CAFE });
    expect(await screen.findByTestId("note-rules")).toBeOnTheScreen();
    await write(WORDS);
    await fireEvent.press(screen.getByTestId("here-with-open"));
    await fireEvent.press(await screen.findByTestId("here-with-mio"));
    await fireEvent.press(screen.getByTestId("here-with-confirm"));
    const stayed = await leave();
    expect(pendingConfirms()).toHaveLength(1);
    await answerNextConfirm(false);
    expect(stayed).not.toHaveBeenCalled();
    expect(loadDraft("note:here")).toBe(WORDS);
    const left = await leave();
    await answerNextConfirm(true);
    await waitFor(() => expect(left).toHaveBeenCalled());
    expect(loadDraft("note:here")).toBe("");
  });

  it("asks over the name of a place still being typed for the note", async () => {
    await show({ kind: "note", spot: CAFE });
    await write(WORDS);
    await fireEvent.press(await screen.findByTestId("note-add-place"));
    expect(mockLeaveGuard).toBeUndefined();
    await fireEvent.changeText(screen.getByTestId("note-place-name"), "えき");
    const left = await leave();
    await answerNextConfirm(true);
    await waitFor(() => expect(left).toHaveBeenCalled());
    expect(loadDraft("note:here")).toBe("");
  });

  it("asks over the words of what was refused, once something else was made", async () => {
    mockAnswers.createDrop = jest.fn(async () => {
      throw refused("TOO_MANY_DROPS");
    });
    await show({ kind: "checkIn", spot: CAFE });
    await fireEvent.press(screen.getByTestId("here-kind-drop"));
    await write(WORDS);
    expect(mockLeaveGuard).toBeUndefined();
    await submit();
    expect(await screen.findByTestId("here-checkIn-made")).toBeOnTheScreen();
    expect(mockLeaveGuard).toBeDefined();
  });
});

describe("a drop", () => {
  it("is sent for whom it was chosen, and opens on the map", async () => {
    await show({ kind: "drop", spot: { ...HERE, name: "神南" } });
    expect(screen.getByTestId("here-submit")).toBeDisabled();
    await write(WORDS);
    await submit();
    await waitFor(() => expect(router.push).toHaveBeenCalledWith("/map?drop=d1"));
    expect(router.back).toHaveBeenCalled();
    expect(requestOf("createDrop")).toMatchObject({
      where: { case: "position", value: HERE },
      text: WORDS,
      audience: geo.DropAudience.FRIENDS,
    });
  });

  it("stays with what was written when it is refused", async () => {
    mockAnswers.createDrop = jest.fn(async () => {
      throw refused("TOO_MANY_DROPS");
    });
    await show({ kind: "drop", spot: HERE });
    await write(WORDS);
    await submit();
    expect(await screen.findByText(/ドロップがいっぱい/)).toBeOnTheScreen();
    expect(router.back).not.toHaveBeenCalled();
    expect(screen.getByTestId("here-text")).toHaveDisplayValue(WORDS);
  });

  it("puts coins in it, and sends the same attempt again after no answer", async () => {
    mockAnswers.createDrop?.mockRejectedValueOnce(new ConnectError("gone", Code.Unavailable));
    await show({ kind: "drop", spot: HERE });
    await write(WORDS);
    await fireEvent.press(await screen.findByTestId("drop-gift-coins-300"));
    expect(screen.getByTestId("drop-gift")).toHaveTextContent(/手数料30%/);
    await fireEvent.press(screen.getByTestId("drop-gift-shares-3"));
    await waitFor(() =>
      expect(screen.getByTestId("here-submit")).toHaveTextContent("300コインを入れて置く"),
    );
    await submit();
    await waitFor(() => expect(mockAnswers.createDrop).toHaveBeenCalledTimes(1));
    await submit();
    await waitFor(() => expect(router.back).toHaveBeenCalled());
    const [first, second] = mockAnswers.createDrop?.mock.calls.map(([request]) => request) ?? [];
    expect(first.gift).toEqual({ coins: 300n, shares: 3 });
    expect(second.idempotencyKey).toBe(first.idempotencyKey);
  });

  it("does not leave more coins than one has, and leads to where they are bought", async () => {
    await show({ kind: "drop", spot: HERE });
    await write(WORDS);
    await fireEvent.press(await screen.findByTestId("drop-gift-coins-500"));
    await fireEvent.press(await screen.findByTestId("drop-gift-buy"));
    expect(screen.queryByTestId("here-submit")).toBeNull();
    expect(router.push).toHaveBeenCalledWith("/wallet/buy");
  });
});
