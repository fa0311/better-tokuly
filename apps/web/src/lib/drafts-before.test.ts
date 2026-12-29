import { draftKey } from "@tokuly/core/drafts";
import { IdbStore } from "@tokuly/secret-talk/idb";
import { IDBFactory } from "fake-indexeddb";
import "fake-indexeddb/auto";
import { beforeEach, expect, it, vi } from "vitest";
import { forgetDraftsInMemory, loadDraft, loadDraftSet } from "./drafts";
import { takeOverDrafts } from "./drafts-before";

/** What 0.3.0-rc.11 left: `localStorage` as a browser has it, its entries as the object's own keys. */
let stored: Record<string, string>;

beforeEach(() => {
  forgetDraftsInMemory();
  vi.stubGlobal("indexedDB", new IDBFactory());
  stored = {};
  const methods = {
    getItem: (key: string) => stored[key] ?? null,
    setItem: (key: string, value: string) => void Object.assign(stored, { [key]: value }),
    removeItem: (key: string) => void delete stored[key],
  };
  for (const [name, value] of Object.entries(methods))
    Object.defineProperty(stored, name, { value, enumerable: false });
  vi.stubGlobal("window", { localStorage: stored });
});

/** The account opened a secret talk in this browser. */
async function talkedInSecret(userId: string): Promise<void> {
  const store = new IdbStore(userId);
  await store.write([["device", {}]]);
  await store.close();
}

it("leaves nothing of a secret talk in the storage, of any account, without a talk being opened", async () => {
  await talkedInSecret("mio");
  await talkedInSecret("yui");
  stored["tokuly.chat.draft.mio.s1"] = "ひみつ1";
  stored["tokuly.chat.draft.mio.s2"] = "ひみつ2";
  // Set aside, or signed out while this browser was away: nobody asks for its drafts.
  stored["tokuly.chat.draft.yui.s3"] = "ひみつ3";
  await takeOverDrafts();
  expect(stored).toEqual({});
});

it("puts the words back as the talk is opened, in the storage only of an ordinary one", async () => {
  await talkedInSecret("mio");
  stored["tokuly.chat.draft.mio.s1"] = "ひみつ";
  stored["tokuly.chat.draft.mio.c1"] = "あとで";
  await takeOverDrafts();
  expect(loadDraft("mio", draftKey.talk("s1", true))).toBe("ひみつ");
  expect(JSON.stringify(stored)).toBe("{}");
  expect(loadDraft("mio", draftKey.talk("c1", false))).toBe("あとで");
  expect(JSON.stringify(stored)).toContain("あとで");
  expect(JSON.stringify(stored)).not.toContain("ひみつ");
});

it("moves the drafts of an account without secret talks, and makes it no database", async () => {
  stored["tokuly.chat.draft.mio.c1"] = "あとで";
  stored["tokuly.chat.draft.yui.c1"] = "べつの人";
  stored["tokuly.notes.drafts.mio"] = JSON.stringify({
    "reply:n1": { text: "へんじ", contentWarning: true, savedAt: 5 },
  });
  await takeOverDrafts();
  expect(Object.keys(stored).sort()).toEqual(["tokuly.drafts.mio", "tokuly.drafts.yui"]);
  expect(loadDraft("mio", "c1")).toBe("あとで");
  expect(loadDraft("yui", "c1")).toBe("べつの人");
  expect(loadDraft("mio", "note:reply:n1")).toBe("へんじ");
  expect(loadDraftSet("mio", "note:reply:n1")).toEqual({ contentWarning: true });
  expect(await indexedDB.databases()).toEqual([]);
  expect(takeOverDrafts()).toBeUndefined();
});

it("keeps no talk's words where the browser does not say whether there are secret ones", async () => {
  vi.stubGlobal("indexedDB", undefined);
  stored["tokuly.chat.draft.mio.c1"] = "どっち？";
  await takeOverDrafts();
  expect(stored).toEqual({});
});
