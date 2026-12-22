import { Code, ConnectError } from "@connectrpc/connect";
import { QueryClient, QueryObserver } from "@tanstack/query-core";
import { common, create } from "@tokuly/api";
import { describe, expect, it, vi } from "vitest";
import { liveQueries } from "./cache";
import { liveKeys } from "./keys";
import { appointModerator, changeBannedWords, moderationPage } from "./moderation";

describe("changeBannedWords", () => {
  it("names the one word to the server and answers what is stored", async () => {
    const client = {
      addBannedWord: vi.fn(async () => ({ words: ["spam", "bet"] })),
      removeBannedWord: vi.fn(async () => ({ words: ["bet"] })),
    };
    const change = (what: { add: string } | { remove: string }) =>
      changeBannedWords(() => client as never, "c1", what);
    expect(await change({ add: "bet" })).toEqual(["spam", "bet"]);
    expect(client.addBannedWord).toHaveBeenCalledWith({ channelId: "c1", word: "bet" });
    expect(await change({ remove: "spam" })).toEqual(["bet"]);
    expect(client.removeBannedWord).toHaveBeenCalledWith({ channelId: "c1", word: "spam" });
  });
});

describe("the channels one moderates", () => {
  it("takes what was read of a channel along when the role ends, and asks again after a refusal", async () => {
    const queryClient = new QueryClient();
    const lists = [["a", "b"], ["b"]];
    const chat = {
      listModeratedChannels: vi.fn(async () => ({
        channels: (lists.shift() ?? ["b"]).map((id) => create(common.ChannelSummarySchema, { id })),
      })),
      getBannedWords: vi.fn(async () => ({ words: ["spam"] })),
    };
    const client = () => chat as never;
    await queryClient.fetchQuery(liveQueries.moderatedChannels(client));
    for (const id of ["a", "b", "own"])
      await queryClient.fetchQuery(liveQueries.bannedWords(client, id));
    const page = new QueryObserver(queryClient, liveQueries.moderatedChannels(client));
    const leave = page.subscribe(() => {});
    await vi.waitFor(() => expect(page.getCurrentResult().data).toHaveLength(1));
    expect(queryClient.getQueryData(liveKeys.bannedWords("a"))).toBeUndefined();
    expect(queryClient.getQueryData(liveKeys.bannedWords("b"))).toEqual(["spam"]);
    expect(queryClient.getQueryData(liveKeys.bannedWords("own"))).toEqual(["spam"]);

    chat.getBannedWords.mockRejectedValue(
      new ConnectError("", Code.PermissionDenied, { "x-tokuly-error": "NOT_A_MODERATOR" }),
    );
    const asked = chat.listModeratedChannels.mock.calls.length;
    await expect(
      queryClient.fetchQuery({ ...liveQueries.bannedWords(client, "b"), retry: false }),
    ).rejects.toBeInstanceOf(ConnectError);
    await vi.waitFor(() =>
      expect(chat.listModeratedChannels.mock.calls.length).toBeGreaterThan(asked),
    );
    leave();
  });
});

describe("moderationPage", () => {
  const read = { isPending: false, isFetching: false, isLoadingError: false };
  const failed = { ...read, isLoadingError: true };
  const channel = (id: string) => create(common.ChannelSummarySchema, { id });
  const page = (over: Partial<Parameters<typeof moderationPage>[0]> = {}) =>
    moderationPage({
      own: read,
      ownChannels: [{ summary: channel("a") }, { summary: channel("b") }],
      moderated: read,
      moderatedChannels: [channel("m")],
      asked: undefined,
      studioChannelId: undefined,
      ...over,
    });
  const shown = (answer: ReturnType<typeof page>) =>
    answer.state === "channel" ? [answer.channel.summary.id, answer.channel.own] : answer.state;

  it("shows the channel asked for, then the studio's, then the first", () => {
    expect(shown(page({ asked: "m", studioChannelId: "b" }))).toEqual(["m", false]);
    expect(shown(page({ studioChannelId: "b" }))).toEqual(["b", true]);
    expect(shown(page())).toEqual(["a", true]);
    expect(shown(page({ ownChannels: [] }))).toEqual(["m", false]);
    expect(shown(page({ ownChannels: [], moderatedChannels: [] }))).toBe("none");
  });

  it("never shows another channel while the one asked for may still come", () => {
    const fetching = { ...read, isFetching: true };
    expect(shown(page({ asked: "new", moderated: fetching }))).toBe("pending");
    expect(shown(page({ asked: "new", moderated: failed, moderatedChannels: [] }))).toBe("failed");
    expect(shown(page({ asked: "a", moderated: fetching }))).toEqual(["a", true]);
    // No longer theirs to moderate.
    expect(shown(page({ asked: "gone" }))).toEqual(["a", true]);
  });

  it("keeps the streamer's page when only the other list could not be read, and says so", () => {
    expect(page({ moderated: failed, moderatedChannels: [] })).toMatchObject({
      state: "channel",
      incomplete: true,
    });
    expect(shown(page({ own: failed, ownChannels: [] }))).toBe("failed");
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
