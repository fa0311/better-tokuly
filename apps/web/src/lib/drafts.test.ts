import { draftKey } from "@tokuly/core/drafts";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { forgetDraftsInMemory, loadDraft, loadDraftSet, saveDraft } from "./drafts";

/** A browser's storage, as far as drafts use it. */
function storage(): Storage {
  const values = new Map<string, string>();
  return {
    get length() {
      return values.size;
    },
    key: (index: number) => [...values.keys()][index] ?? null,
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => void values.set(key, value),
    removeItem: (key: string) => void values.delete(key),
    clear: () => values.clear(),
  };
}

beforeEach(() => vi.stubGlobal("window", { localStorage: storage() }));

describe("drafts", () => {
  it("belong to the person who typed them", () => {
    saveDraft("aoi", "group", "あとで送る");
    expect(loadDraft("aoi", "group")).toBe("あとで送る");
    // Someone else in the same conversation, on the same browser, starts with an empty composer.
    expect(loadDraft("ren", "group")).toBe("");
  });

  it("go away when the text does", () => {
    saveDraft("aoi", "group", "x");
    saveDraft("aoi", "group", "  ");
    expect(loadDraft("aoi", "group")).toBe("");
    expect(window.localStorage.length).toBe(0);
  });
});

describe("what is kept with them", () => {
  it("keeps what was set for the words until they go", () => {
    saveDraft("aoi", "note:new", "a", { adultsOnly: true });
    saveDraft("aoi", "note:new", "ab");
    expect(loadDraftSet("aoi", "note:new")).toEqual({ adultsOnly: true });
    saveDraft("aoi", "note:new", "");
    expect(loadDraftSet("aoi", "note:new")).toBeUndefined();
  });

  it("makes room for a new draft by the one typed longest ago", () => {
    vi.useFakeTimers();
    for (let index = 0; index < 105; index++) {
      vi.setSystemTime(index);
      saveDraft("aoi", `c${index}`, "x");
    }
    vi.useRealTimers();
    expect(loadDraft("aoi", "c4")).toBe("");
    expect(loadDraft("aoi", "c5")).toBe("x");
  });

  it("writes nothing of a secret talk to the device", () => {
    const secret = draftKey.talk("s", true);
    saveDraft("aoi", secret, "ひみつ");
    expect(loadDraft("aoi", secret)).toBe("ひみつ");
    expect(loadDraft("ren", secret)).toBe("");
    expect(window.localStorage.length).toBe(0);
    forgetDraftsInMemory();
    expect(loadDraft("aoi", secret)).toBe("");
  });

  it("keeps nothing without an account", () => {
    saveDraft(undefined, "thread:t", "x");
    expect(window.localStorage.length).toBe(0);
  });
});

it("takes what an earlier version wrote of a secret talk out of the storage as it opens", () => {
  window.localStorage.setItem("tokuly.chat.draft.sora.s1", "ひみつ");
  expect(loadDraft("sora", draftKey.talk("s1", true))).toBe("ひみつ");
  expect(JSON.stringify({ ...window.localStorage })).not.toContain("ひみつ");
});

it("takes over the drafts of an earlier version, once", () => {
  const { localStorage } = window;
  localStorage.setItem("tokuly.chat.draft.mio.c1", "あとで");
  localStorage.setItem("tokuly.chat.draft.yui.c1", "べつの人");
  localStorage.setItem(
    "tokuly.notes.drafts.mio",
    JSON.stringify({ "reply:n1": { text: "へんじ", contentWarning: true, savedAt: 5 } }),
  );
  expect(loadDraft("mio", "c1")).toBe("あとで");
  expect(loadDraft("mio", "note:reply:n1")).toBe("へんじ");
  expect(loadDraftSet("mio", "note:reply:n1")).toEqual({ contentWarning: true });
  expect(localStorage.getItem("tokuly.chat.draft.mio.c1")).toBeNull();
  expect(localStorage.getItem("tokuly.notes.drafts.mio")).toBeNull();
  expect(localStorage.getItem("tokuly.chat.draft.yui.c1")).toBe("べつの人");
});
