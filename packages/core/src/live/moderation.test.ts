import { Code, ConnectError } from "@connectrpc/connect";
import { describe, expect, it, vi } from "vitest";
import { appointModerator, changeBannedWords } from "./moderation";

describe("changeBannedWords", () => {
  const chat = (stored: string[]) => ({
    getBannedWords: vi.fn(async () => ({ words: stored })),
    setBannedWords: vi.fn(async ({ words }: { words: string[] }) => ({ words })),
  });

  it("keeps the words the server has, whatever the screen showed", async () => {
    const client = chat(["spam", "scam"]);
    expect(await changeBannedWords(() => client as never, "c1", { add: "bet" })).toEqual([
      "spam",
      "scam",
      "bet",
    ]);
    expect(await changeBannedWords(() => client as never, "c1", { remove: "spam" })).toEqual([
      "scam",
    ]);
  });

  it("keeps a word once however often it is added", async () => {
    const client = chat(["spam", "scam"]);
    await changeBannedWords(() => client as never, "c1", { add: "scam" });
    expect(client.setBannedWords).toHaveBeenCalledWith({
      channelId: "c1",
      words: ["spam", "scam"],
    });
  });

  it("does not write when the words cannot be read", async () => {
    const client = chat([]);
    client.getBannedWords.mockRejectedValue(new ConnectError("", Code.Unavailable));
    await expect(
      changeBannedWords(() => client as never, "c1", { add: "bet" }),
    ).rejects.toBeInstanceOf(ConnectError);
    expect(client.setBannedWords).not.toHaveBeenCalled();
  });
});

describe("appointModerator", () => {
  const add = vi.fn(async (request: unknown) => request);
  const appoint = (getProfile: () => Promise<unknown>, handle: string) =>
    appointModerator(
      () => ({ getProfile }) as never,
      () => ({ addModerator: add }) as never,
      "c1",
      handle,
    );

  it("finds the person by handle", async () => {
    const getProfile = vi.fn(async () => ({ profile: { user: { id: "u2" } } }));
    await appoint(getProfile, " @mina ");
    expect(getProfile).toHaveBeenCalledWith({ by: { case: "handle", value: "mina" } });
    expect(add).toHaveBeenCalledWith({ channelId: "c1", userId: "u2" });
  });

  it("answers nothing when nobody has the handle, and fails when it could not ask", async () => {
    add.mockClear();
    const gone = new ConnectError("", Code.NotFound, { "x-tokuly-error": "USER_NOT_FOUND" });
    expect(await appoint(() => Promise.reject(gone), "nobody")).toBeNull();
    const down = new ConnectError("", Code.Unavailable);
    await expect(appoint(() => Promise.reject(down), "mina")).rejects.toBe(down);
    expect(add).not.toHaveBeenCalled();
  });
});
