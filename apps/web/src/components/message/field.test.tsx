// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { type ComposerField, useComposerField } from "./field";

const saved = vi.hoisted(() => new Map<string, string>());
vi.mock("#/lib/use-draft", () => ({
  useDraft: (key: string) => ({
    kept: true,
    text: saved.get(key) ?? "",
    save: (text: string) => saved.set(key, text),
  }),
}));

let field: ComposerField;
let root: Root;

function Room({ talk }: { talk: string }) {
  field = useComposerField({ draft: talk });
  return <textarea ref={field.input} value={field.text} readOnly />;
}

const open = (talk: string) => act(() => root.render(<Room talk={talk} />));
const type = (text: string, caret = text.length) => act(() => field.typed(text, caret));

beforeEach(() => {
  saved.clear();
  root = createRoot(document.body.appendChild(document.createElement("div")));
  open("a");
});
afterEach(() => act(() => root.unmount()));

it("leaves nothing of a message that was sent", () => {
  type("こんにちは");
  act(() => field.sent());
  expect(field.text).toBe("");
  expect(saved.get("a")).toBe("");
});

it("keeps what was typed while the message was on its way", () => {
  type("こんにちは");
  const { sent } = field;
  type("こんにちは、元気？");
  act(() => sent());
  expect(field.text).toBe("、元気？");
  expect(saved.get("a")).toBe("、元気？");
});

it("keeps words that took the place of the ones on their way", () => {
  type("ひとこと 3");
  const { sent } = field;
  type("");
  type("ひとこと 4");
  act(() => sent());
  expect(field.text).toBe("ひとこと 4");
});

it("leaves the caret among the words it was in", () => {
  type("はい");
  const { sent } = field;
  type("はいそうだね");
  field.input.current?.focus();
  field.input.current?.setSelectionRange(4, 4);
  act(() => sent());
  expect(field.text).toBe("そうだね");
  expect(field.input.current?.selectionStart).toBe(2);
});

it("leaves another talk alone that is written to by the time of the answer", () => {
  saved.set("b", "べつの話");
  type("こんにちは");
  const { sent } = field;
  open("b");
  act(() => sent());
  expect(field.text).toBe("べつの話");
  expect(saved.get("a")).toBe("");
  expect(saved.get("b")).toBe("べつの話");
});

it("says that a change is saved whole, and keeps no draft of it", () => {
  type("なおした");
  const { saved: answered } = field;
  type("なおした ");
  let whole: boolean | undefined;
  act(() => {
    whole = answered();
  });
  expect(whole).toBe(true);
  expect(saved.get("a")).toBe("");
});

it("keeps all the words of a change that was typed on while it was being saved", () => {
  type("なおした");
  const { saved: answered } = field;
  type("なおした、もっと");
  let whole: boolean | undefined;
  act(() => {
    whole = answered();
  });
  expect(whole).toBe(false);
  expect(field.text).toBe("なおした、もっと");
  expect(saved.get("a")).toBe("なおした、もっと");
});
