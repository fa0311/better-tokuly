import { act, renderHook } from "@testing-library/react-native";
import { draftKey } from "@tokuly/core/drafts";
import { useComposerField } from "#/components/message/field";
import { forgetKept, rememberSession } from "#/features/session/kept";
import { files } from "#/testing/files";
import { clearDrafts, loadDraft, saveDraft, useDrafts, useDraftsKept } from "../drafts";

let mockSession = "main";
jest.mock("expo-file-system", () => require("#/testing/files").fileSystem);
jest.mock("#/features/session/account", () => ({
  currentAccount: () => ({ sessionId: mockSession, userId: "u1" }),
  isActive: () => true,
}));

const settled = () => act(() => new Promise<void>((resolve) => setTimeout(resolve, 0)));
const keptFile = (session: string) =>
  [...files.entries()].find(([path]) => path.endsWith(`.${session}.drafts`))?.[1];
const signIn = (sessionId: string) => {
  mockSession = sessionId;
  rememberSession({ status: "signedIn", sessionId, me: { user: { id: "u1" } } } as never);
};

/** The signed-in screens come up: what the device kept of the drafts is put back. */
async function start() {
  const hook = await renderHook(() => useDraftsKept());
  await settled();
  return hook;
}

/** The account leaves the screen (a switch, or the app closing): nothing of it stays in memory. */
async function leave(running: { unmount(): unknown }) {
  await running.unmount();
  clearDrafts();
}

beforeEach(() => {
  files.clear();
  clearDrafts();
  signIn("main");
});

describe("a chat draft on the device", () => {
  it("is back when the app runs again", async () => {
    const first = await start();
    saveDraft("c1", "あとで送る");
    saveDraft("c2", "こっちも");
    await leave(first);
    expect(loadDraft("c1")).toBe("");
    expect(keptFile("main")).toContain("あとで送る");

    await start();
    expect(useDrafts.getState().ready).toBe(true);
    expect(loadDraft("c1")).toBe("あとで送る");
    expect(loadDraft("c2")).toBe("こっちも");
  });

  it("of a secret talk is there while the app runs, and never on the device", async () => {
    const running = await start();
    saveDraft(draftKey.talk("s1", true), "ひみつのつづき");
    saveDraft("c1", "あとで送る");
    expect(loadDraft(draftKey.talk("s1", true))).toBe("ひみつのつづき");
    await leave(running);
    expect(keptFile("main")).toContain("あとで送る");
    expect([...files.values()].join()).not.toContain("ひみつのつづき");
  });

  it("of a secret message's change is not on the device either, with more typed while it is being saved", async () => {
    const running = await start();
    const draft = draftKey.message({ id: "m1", conversationId: "s1" }, true);
    const { result } = await renderHook(() => useComposerField({ draft, initial: "まえ" }));
    await act(() => result.current.typed("ひみつ"));
    const sent = result.current;
    await act(() => result.current.typed("ひみつ、もっと"));
    await act(() => void expect(sent.saved()).toBe(false));
    await settled();
    expect(result.current.text).toBe("ひみつ、もっと");
    expect(loadDraft(draft)).toBe("ひみつ、もっと");
    saveDraft("c1", "あとで送る");
    await leave(running);
    expect(keptFile("main")).toContain("あとで送る");
    expect([...files.values()].join()).not.toContain("ひみつ");
  });

  it("goes from the device once it is sent or emptied", async () => {
    const first = await start();
    saveDraft("c1", "やっぱりやめた");
    saveDraft("c1", "  ");
    await leave(first);
    expect(keptFile("main")).toBeUndefined();
  });

  it("is never the next account's, and waits for its own", async () => {
    const first = await start();
    saveDraft("c1", "ひみつ");
    await leave(first);

    signIn("other");
    const second = await start();
    expect(loadDraft("c1")).toBe("");
    saveDraft("c1", "べつの人");
    await leave(second);
    expect(keptFile("main")).toContain("ひみつ");
    expect(keptFile("other")).toContain("べつの人");

    signIn("main");
    await start();
    expect(loadDraft("c1")).toBe("ひみつ");
  });

  it("leaves the device with the account that signs out", async () => {
    const first = await start();
    saveDraft("c1", "ひみつ");
    await leave(first);
    forgetKept("main");
    expect(keptFile("main")).toBeUndefined();
  });

  it("keeps the newest hundred", async () => {
    await start();
    for (let index = 0; index < 105; index++) saveDraft(`c${index}`, "x");
    expect(Object.keys(useDrafts.getState().texts)).toHaveLength(100);
    expect(loadDraft("c0")).toBe("");
    expect(loadDraft("c104")).toBe("x");
  });
});
