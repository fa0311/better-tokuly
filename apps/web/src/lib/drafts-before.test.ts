import { chat } from "@tokuly/api";
import { draftKey } from "@tokuly/core/drafts";
import { IdbStore } from "@tokuly/secret-talk/idb";
import { IDBFactory } from "fake-indexeddb";
import "fake-indexeddb/auto";
import { beforeEach, expect, it, vi } from "vitest";
import { create } from "zustand";
import { forgetDraftsInMemory, loadDraft, loadDraftSet, saveDraft } from "./drafts";
import { takeOverDrafts } from "./drafts-before";

const unanswered = { status: "unknown", unanswered: new Error("away") };
const { session, server } = vi.hoisted(() => ({
  session: {} as { setState(next: { state: object }): void },
  /** What the server says of the talks it was `asked` about; it fails on any other. */
  server: { kinds: {} as Record<string, number>, asked: [] as string[] },
}));
vi.mock("#/stores/session", () => {
  const useSessionStore = create(() => ({ state: { status: "unknown" } as object }));
  Object.assign(session, useSessionStore);
  return { useSessionStore };
});
vi.mock("./api", () => ({
  api: () => ({
    service: () => ({
      getConversation: async ({ conversationId }: { conversationId: string }) => {
        server.asked.push(conversationId);
        const kind = server.kinds[conversationId];
        if (kind === undefined) throw new Error("away");
        return { conversation: { kind } };
      },
    }),
  }),
}));

/** What 0.3.0-rc.11 left: `localStorage` as a browser has it, its entries as the object's own keys. */
let stored: Record<string, string>;

beforeEach(() => {
  forgetDraftsInMemory();
  session.setState({ state: { status: "unknown" } });
  server.kinds = {};
  server.asked = [];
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
async function talkedInSecret(userId: string, talk: string): Promise<void> {
  const store = new IdbStore(userId);
  await store.write([
    ["device", {}],
    [`group/${talk}`, {}],
  ]);
  await store.close();
}

/** The start finds out who is signed in. */
const signIn = (userId: string) =>
  session.setState({ state: { status: "signedIn", me: { user: { id: userId } } } });
const signedOut = () => session.setState({ state: { status: "signedOut" } });
const inStorage = () => JSON.stringify(stored);

it("has nothing of a talk in the storage before anybody is asked", async () => {
  stored["tokuly.chat.draft.mio.s1"] = "ひみつ";
  stored["tokuly.chat.draft.yui.c1"] = "べつの人";
  const { settled } = takeOverDrafts();
  expect(stored).toEqual({});
  signedOut();
  await settled;
});

it("tells the account's talks apart by what this browser knows and what the server says", async () => {
  await talkedInSecret("mio", "s1");
  server.kinds = { s2: chat.ConversationKind.SECRET_GROUP, c1: chat.ConversationKind.GROUP };
  stored["tokuly.chat.draft.mio.s1"] = "ひみつ1";
  stored["tokuly.chat.draft.mio.s2"] = "ひみつ2";
  stored["tokuly.chat.draft.mio.c1"] = "あとで";
  const { settled } = takeOverDrafts();
  signIn("mio");
  await settled;
  // The one known here is not asked about.
  expect(server.asked.sort()).toEqual(["c1", "s2"]);
  expect(inStorage()).toContain("あとで");
  expect(inStorage()).not.toContain("ひみつ");
  expect(loadDraft("mio", draftKey.talk("s1", true))).toBe("ひみつ1");
  expect(loadDraft("mio", draftKey.talk("s2", true))).toBe("ひみつ2");
  forgetDraftsInMemory();
  expect(loadDraft("mio", "c1")).toBe("あとで");
});

it("asks about a secret talk that this browser has no database of", async () => {
  server.kinds = { s1: chat.ConversationKind.SECRET, c1: chat.ConversationKind.DIRECT };
  stored["tokuly.chat.draft.mio.s1"] = "ひみつ";
  stored["tokuly.chat.draft.mio.c1"] = "あとで";
  const { settled } = takeOverDrafts();
  signIn("mio");
  await settled;
  expect(inStorage()).toContain("あとで");
  expect(inStorage()).not.toContain("ひみつ");
  expect(await indexedDB.databases()).toEqual([]);
});

it.each([
  ["the server does not answer about it", () => signIn("mio")],
  ["the session cannot be found out", () => session.setState({ state: unanswered })],
])("stores words of unknown kind only where no secret talk was opened: %s", async (_, start) => {
  await talkedInSecret("mio", "s1");
  stored["tokuly.chat.draft.mio.x1"] = "どっち？";
  stored["tokuly.chat.draft.yui.x2"] = "ふつう";
  const { settled } = takeOverDrafts();
  start();
  await settled;
  expect(inStorage()).not.toContain("どっち？");
  expect(loadDraft("yui", "x2")).toBe("ふつう");
  // Opened as an ordinary one, it is written down again.
  expect(loadDraft("mio", draftKey.talk("x1", false))).toBe("どっち？");
  expect(inStorage()).toContain("どっち？");
});

it("asks nothing about an account that is signed out here", async () => {
  await talkedInSecret("yui", "s1");
  server.kinds = { c1: chat.ConversationKind.GROUP };
  stored["tokuly.chat.draft.mio.c1"] = "あとで";
  stored["tokuly.chat.draft.yui.s1"] = "ひみつ";
  stored["tokuly.chat.draft.yui.x1"] = "どっち？";
  stored["tokuly.chat.draft.ren.x2"] = "ふつう";
  const { settled } = takeOverDrafts();
  signIn("mio");
  await settled;
  expect(server.asked).toEqual(["c1"]);
  expect(Object.keys(stored).sort()).toEqual(["tokuly.drafts.mio", "tokuly.drafts.ren"]);
});

it("leaves alone what was typed or opened before the answer came", async () => {
  server.kinds = { c1: chat.ConversationKind.GROUP, s1: chat.ConversationKind.SECRET };
  stored["tokuly.chat.draft.mio.c1"] = "まえ";
  stored["tokuly.chat.draft.mio.s1"] = "ひみつ";
  const { settled } = takeOverDrafts();
  signIn("mio");
  expect(loadDraft("mio", "c1")).toBe("まえ");
  saveDraft("mio", "c1", "まえとあと");
  expect(loadDraft("mio", draftKey.talk("s1", true))).toBe("ひみつ");
  await settled;
  expect(loadDraft("mio", "c1")).toBe("まえとあと");
  expect(inStorage()).not.toContain("ひみつ");
});

it("moves the notes' drafts at once", () => {
  stored["tokuly.notes.drafts.mio"] = JSON.stringify({
    "reply:n1": { text: "へんじ", contentWarning: true, savedAt: 5 },
  });
  takeOverDrafts();
  expect(Object.keys(stored)).toEqual(["tokuly.drafts.mio"]);
  expect(loadDraft("mio", "note:reply:n1")).toBe("へんじ");
  expect(loadDraftSet("mio", "note:reply:n1")).toEqual({ contentWarning: true });
});

it("keeps no talk's words where the browser does not say whether there are secret ones", async () => {
  vi.stubGlobal("indexedDB", undefined);
  stored["tokuly.chat.draft.mio.c1"] = "どっち？";
  const { settled } = takeOverDrafts();
  signedOut();
  await settled;
  expect(stored).toEqual({});
});
