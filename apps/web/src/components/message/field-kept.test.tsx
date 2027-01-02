// @vitest-environment jsdom
import { draftKey } from "@tokuly/core/drafts";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { forgetDraftsInMemory, loadDraft } from "#/lib/drafts";
import { type ComposerField, useComposerField } from "./field";

// The drafts themselves, and what of them reaches the browser's storage (`field.test.tsx` has the field alone).
vi.mock("#/stores/session", () => ({ useMe: () => ({ user: { id: "aoi" } }) }));

const edit = (id: string, secret: boolean) => draftKey.message({ id, conversationId: "c" }, secret);
const onDevice = () =>
  Object.keys(localStorage)
    .map((key) => localStorage.getItem(key))
    .join();

let field: ComposerField;
let root: Root;
function Room({ at }: { at: string }) {
  field = useComposerField({ draft: at, initial: "なおす前" });
  return <textarea ref={field.input} value={field.text} readOnly />;
}
const open = (at: string) => act(() => root.render(<Room at={at} />));
const type = (text: string) => act(() => field.typed(text, text.length));
/** The answer to the save that was sent with the words of `then`. */
const answer = (then: ComposerField) => {
  let whole: boolean | undefined;
  act(() => {
    whole = then.saved();
  });
  return whole;
};

beforeEach(() => {
  localStorage.clear();
  root = createRoot(document.body.appendChild(document.createElement("div")));
});
afterEach(() => {
  act(() => root.unmount());
  forgetDraftsInMemory();
});

describe("what is typed while a changed message is being saved", () => {
  it("is kept on the device like every draft", () => {
    open(edit("m1", false));
    type("なおした");
    const sent = field;
    type("なおした、もっと");
    expect(answer(sent)).toBe(false);
    expect(field.text).toBe("なおした、もっと");
    expect(onDevice()).toContain("なおした、もっと");
  });

  it("stays in memory in a secret talk, and is never written to the device", () => {
    const written = vi.spyOn(Storage.prototype, "setItem");
    open(edit("m1", true));
    type("ひみつ");
    const sent = field;
    type("ひみつ、もっと");
    expect(answer(sent)).toBe(false);
    expect(field.text).toBe("ひみつ、もっと");
    expect(loadDraft("aoi", edit("m1", true))).toBe("ひみつ、もっと");
    expect(answer(field)).toBe(true);
    expect(loadDraft("aoi", edit("m1", true))).toBe("");
    expect(JSON.stringify(written.mock.calls)).not.toContain("ひみつ");
    expect(onDevice()).not.toContain("ひみつ");
    written.mockRestore();
  });

  it("leaves another message alone that is changed by the time of the answer", () => {
    open(edit("m1", false));
    type("ひとつめ");
    const sent = field;
    open(edit("m2", false));
    type("ふたつめ");
    expect(answer(sent)).toBe(false);
    expect(field.text).toBe("ふたつめ");
    expect(loadDraft("aoi", edit("m2", false))).toBe("ふたつめ");
    // The first one says it now: nothing of it is left to send.
    expect(loadDraft("aoi", edit("m1", false))).toBe("");
  });
});
