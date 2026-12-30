import { draftKey } from "@tokuly/core/drafts";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { forgetDraftsInMemory, loadDraft, loadDraftSet, onDraftsChange, saveDraft } from "./drafts";
import { dropDrafts } from "./drafts-over";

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

describe("a talk that is over", () => {
  it("takes its drafts along, and no other's nor another account's", () => {
    const change = (id: string, secret = false) =>
      draftKey.message({ id, conversationId: "talk" }, secret);
    const keys = [draftKey.talk("talk", false), change("m"), draftKey.talk("talk", true)];
    for (const key of [...keys, change("s", true), draftKey.talk("other", false)])
      saveDraft("aoi", key, "とちゅう");
    saveDraft("ren", draftKey.talk("talk", false), "とちゅう");
    dropDrafts("aoi", "talk", "talk");
    for (const key of [...keys, change("s", true)]) expect(loadDraft("aoi", key)).toBe("");
    expect(loadDraft("aoi", draftKey.talk("other", false))).toBe("とちゅう");
    expect(loadDraft("ren", draftKey.talk("talk", false))).toBe("とちゅう");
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

it("takes what was kept of a talk out of the storage when it turns out to be a secret one", () => {
  saveDraft("sora", "s1", "ひみつ");
  expect(loadDraft("sora", draftKey.talk("s1", true))).toBe("ひみつ");
  expect(JSON.stringify({ ...window.localStorage })).not.toContain("ひみつ");
});

it("tells who follows them of every change, and of no read", () => {
  const heard = vi.fn();
  const stop = onDraftsChange(heard);
  saveDraft("aoi", "talk", "a");
  saveDraft("aoi", draftKey.talk("talk", true), "b");
  dropDrafts("aoi", "talk", "talk");
  forgetDraftsInMemory();
  expect(heard).toHaveBeenCalledTimes(4);
  // Words of a talk that turns out to be a secret one move as they are read: a component is drawing then.
  saveDraft("aoi", "s", "c");
  heard.mockClear();
  expect(loadDraft("aoi", draftKey.talk("s", true))).toBe("c");
  expect(heard).not.toHaveBeenCalled();
  stop();
  saveDraft("aoi", "talk", "d");
  expect(heard).not.toHaveBeenCalled();
});
