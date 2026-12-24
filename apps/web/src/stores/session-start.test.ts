import { beforeEach, describe, expect, it, vi } from "vitest";

/** The API's session: how it was told to settle. */
const fake = vi.hoisted(() => ({
  restore: vi.fn(async () => true),
  assumeSignedOut: vi.fn(),
}));
vi.mock("#/lib/api", () => ({
  api: () => ({
    session: {
      subscribe: () => () => {},
      onAccountChange: () => () => {},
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
const stored = new Map<string, string>();
vi.stubGlobal("window", {
  addEventListener: () => {},
  localStorage: {
    getItem: (key: string) => stored.get(key) ?? null,
    setItem: (key: string, value: string) => void stored.set(key, value),
    removeItem: (key: string) => void stored.delete(key),
  },
});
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
    // The server is asked at once; what was kept is read meanwhile.
    expect(fake.restore).toHaveBeenCalledOnce();
    const [remembered] = fake.restore.mock.calls[0] as unknown as [Promise<unknown>];
    expect(await remembered).toEqual({ sessionId: "s1" });
  });
});
