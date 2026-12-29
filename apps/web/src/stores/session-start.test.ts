import { beforeEach, describe, expect, it, vi } from "vitest";

/** The API's session: how it was told to settle. */
const fake = vi.hoisted(() => ({
  restore: vi.fn(async () => true),
  assumeSignedOut: vi.fn(),
  accountChanged: () => {},
}));
const reload = vi.fn();
vi.mock("#/lib/api", () => ({
  api: () => ({
    session: {
      subscribe: () => () => {},
      onAccountChange: (listener: () => void) => {
        fake.accountChanged = listener;
        return () => {};
      },
      renewalInMs: () => undefined,
      restore: fake.restore,
      assumeSignedOut: fake.assumeSignedOut,
    },
  }),
}));
/** What this browser kept of the account that was signed in. */
const kept = vi.hoisted(() => ({
  rememberedAccount: vi.fn(async () => ({ sessionId: "s1" })),
  forgetAccount: vi.fn(async () => {}),
}));
vi.mock("./kept", () => kept);
vi.mock("#/seams/sign-out", () => ({ forgetSignedOutAccount: async () => {} }));
const before = vi.hoisted(() => ({
  takeOverDrafts: vi.fn(async () => {}),
}));
vi.mock("#/lib/drafts-before", () => before);
const stored = new Map<string, string>();
const localStorage: Record<string, unknown> = {
  getItem: (key: string) => stored.get(key) ?? null,
  setItem: (key: string, value: string) => void stored.set(key, value),
  removeItem: (key: string) => void stored.delete(key),
};
vi.stubGlobal("window", { location: { reload }, addEventListener: () => {}, localStorage });
vi.stubGlobal("document", { addEventListener: () => {} });
vi.stubGlobal(
  "BroadcastChannel",
  class {
    onmessage: unknown = null;
  },
);

/** A fresh session module, as on a page load. */
const freshStart = async () => (await import("./session")).startSession;

describe("starting the session", () => {
  beforeEach(() => {
    vi.resetModules();
    fake.restore.mockClear();
    fake.assumeSignedOut.mockClear();
    stored.clear();
  });

  it("settles a first, signed-out visit at once, without waiting for any module", async () => {
    (await freshStart())();
    expect(fake.assumeSignedOut).toHaveBeenCalledOnce();
    expect(fake.restore).not.toHaveBeenCalled();
  });

  it("restores at once what the server render found the hand-off left", async () => {
    (await freshStart())({ handedOff: true });
    // As whoever the server says: the app may have handed over another account than the one kept.
    expect(fake.restore).toHaveBeenCalledExactlyOnceWith();
    expect(fake.assumeSignedOut).not.toHaveBeenCalled();
  });

  it("restores at once a session this browser had", async () => {
    stored.set("tokuly.signedIn", "1");
    (await freshStart())();
    // The server is asked at once; what was kept is read only when it does not answer.
    expect(fake.restore).toHaveBeenCalledOnce();
    expect(kept.rememberedAccount).not.toHaveBeenCalled();
    const [recall] = fake.restore.mock.calls[0] as unknown as [() => Promise<unknown>];
    expect(await recall()).toEqual({ sessionId: "s1" });
  });

  it("moves the drafts of an older version before it finds out who is signed in", async () => {
    let moved = () => {};
    before.takeOverDrafts.mockReturnValueOnce(new Promise<void>((resolve) => (moved = resolve)));
    stored.set("tokuly.signedIn", "1");
    localStorage["tokuly.chat.draft.me.c1"] = "あとで";
    (await freshStart())();
    await vi.waitFor(() => expect(before.takeOverDrafts).toHaveBeenCalledOnce());
    expect(fake.restore).not.toHaveBeenCalled();
    moved();
    await vi.waitFor(() => expect(fake.restore).toHaveBeenCalledOnce());
    delete localStorage["tokuly.chat.draft.me.c1"];
  });

  it("starts over as another account, unless this page already opens another one as it", async () => {
    const start = await freshStart();
    start();
    fake.accountChanged();
    await vi.waitFor(() => expect(reload).toHaveBeenCalledOnce());

    // Adding an account: the sign-in's answer changes the account, and `enterAccount` opens its page.
    kept.forgetAccount.mockClear();
    fake.accountChanged();
    (await import("./session")).moveOn();
    await vi.waitFor(() => expect(kept.forgetAccount).toHaveBeenCalledOnce());
    await new Promise((resolve) => setTimeout(resolve, 10));
    expect(reload).toHaveBeenCalledOnce();
  });
});
