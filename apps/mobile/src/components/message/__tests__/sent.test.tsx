import { act, renderHook } from "@testing-library/react-native";
import { Platform } from "react-native";
import { clearDrafts, loadDraft } from "#/features/session/drafts";
import { useComposerField } from "../field";

const draft = "talk:c1";

/** A field somebody types in, on a phone that takes what is put into it unless a key came before (Android). */
async function typing(os: typeof Platform.OS = "android") {
  jest.replaceProperty(Platform, "OS", os);
  const { result } = await renderHook(() => useComposerField({ draft }));
  result.current.input.current = { isFocused: () => true } as never;
  /** A key: the field tells its words, then where its caret is. */
  const key = (inField: string, caret = inField.length) =>
    act(() => {
      result.current.typed(inField);
      result.current.moved(caret);
    });
  return { field: () => result.current, key };
}

beforeEach(() => clearDrafts());
afterEach(() => jest.restoreAllMocks());

it("does not bring back what was sent with a key typed before the field was empty", async () => {
  const { field, key } = await typing();
  await key("こんにちは");
  await act(() => field().sent());
  await key("こんにちはな");
  expect(field().text).toBe("な");
  expect(loadDraft(draft)).toBe("な");
  // The next key too was faster than what was put in.
  await key("こんにちはなに");
  expect(field().text).toBe("なに");
  // Now the field has it: what is typed is the field's own again.
  await act(() => field().moved(2));
  await key("なにしてる");
  expect(field().text).toBe("なにしてる");
});

it("empties the field before the rest, for a keyboard that still converts what was sent", async () => {
  const { field, key } = await typing();
  await key("こんにちは");
  const { sent } = field();
  // Heard while the message is on its way.
  await key("こんにちはな");
  await act(() => sent());
  expect(field()).toMatchObject({ text: "な", cuts: 1 });
  await act(() => field().moved(0));
  await act(() => field().moved(1));
  await key("なに");
  expect(field()).toMatchObject({ text: "なに", cuts: 1 });
});

it("takes a word that begins as the one that was sent, once the field was empty", async () => {
  const { field, key } = await typing();
  await key("は");
  await act(() => field().sent());
  await act(() => field().moved(0));
  await key("はい");
  expect(field().text).toBe("はい");
});

it("keeps the letter of a key when the next one finds the field empty", async () => {
  const { field, key } = await typing();
  await key("やあ");
  await act(() => field().sent());
  await key("やあな");
  expect(field().cuts).toBe(1);
  // Emptied, and typed in before the letter was put there.
  await act(() => field().moved(0));
  await key("に");
  expect(field().text).toBe("なに");
});

it("shows nothing of what was sent when the next key takes a letter away", async () => {
  const { field, key } = await typing();
  await key("こんにちは");
  await act(() => field().sent());
  await key("こんにち");
  expect(field().text).toBe("");
  expect(loadDraft(draft)).toBe("");
  await key("こんに");
  await key("こんにな");
  expect(field().text).toBe("な");
});

it("takes a letter away that was typed since, and then none of what was sent", async () => {
  const { field, key } = await typing();
  await key("ああ");
  await act(() => field().sent());
  await key("ああな");
  await key("ああなに");
  await key("ああな");
  expect(field().text).toBe("な");
  await key("ああ");
  expect(field().text).toBe("");
  await key("あ");
  expect(field().text).toBe("");
});

it("knows what was sent also once the keyboard has converted it", async () => {
  const { field, key } = await typing();
  await key("きょう");
  await act(() => field().sent());
  await key("今日");
  expect(field().text).toBe("");
  await key("今日な");
  expect(field().text).toBe("な");
});

it("takes away what is left of a message that was shortened on its way", async () => {
  const { field, key } = await typing();
  await key("やあ");
  const { sent } = field();
  await key("や");
  await act(() => sent());
  expect(field().text).toBe("");
});

it("sends the second of two in a row alone", async () => {
  const { field, key } = await typing();
  await key("a");
  await act(() => field().sent());
  await key("ab");
  await act(() => field().sent());
  await key("abc");
  expect(field().text).toBe("c");
});

it("keeps what was typed while the message was on its way", async () => {
  const { field, key } = await typing();
  await key("やあ");
  const { sent } = field();
  await key("やあ！げんき");
  await act(() => sent());
  expect(field().text).toBe("！げんき");
  await key("やあ！げんき？");
  expect(field().text).toBe("！げんき？");
});

it("leaves another text that was begun meanwhile, and one that is not sent goes whole", async () => {
  const { field, key } = await typing();
  await key("やあ");
  const { sent } = field();
  await key("げんき");
  await act(() => sent());
  expect(field().text).toBe("げんき");
  await act(() => field().put(""));
  expect(field().text).toBe("");
});

it("takes the field at its word on iOS, which does not say when it is empty", async () => {
  const { field, key } = await typing("ios");
  await key("Yes");
  await act(() => field().sent());
  await key("Yes ");
  expect(field().text).toBe("Yes ");
});

it("keeps all the words of a change that was typed on while it was being saved", async () => {
  const { field, key } = await typing();
  await key("なおした");
  const { saved } = field();
  await key("なおした、もっと");
  let whole: boolean | undefined;
  await act(() => {
    whole = saved();
  });
  expect(whole).toBe(false);
  expect(field()).toMatchObject({ text: "なおした、もっと", cuts: 0 });
  expect(loadDraft(draft)).toBe("なおした、もっと");
  await act(() => {
    whole = field().saved();
  });
  expect(whole).toBe(true);
  expect(loadDraft(draft)).toBe("");
});

it("keeps the words that were there before when they are typed back while others are being saved", async () => {
  const { result } = await renderHook(() => useComposerField({ draft, initial: "まえ" }));
  await act(() => result.current.typed("あと"));
  const { saved } = result.current;
  await act(() => result.current.typed("まえ"));
  expect(loadDraft(draft)).toBe("");
  await act(() => void saved());
  expect(loadDraft(draft)).toBe("まえ");
});
