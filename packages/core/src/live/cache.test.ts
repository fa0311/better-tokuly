import { create } from "@bufbuild/protobuf";
import { Code, ConnectError } from "@connectrpc/connect";
import { QueryClient, QueryObserver } from "@tanstack/query-core";
import { common, live } from "@tokuly/api";
import { describe, expect, it, vi } from "vitest";
import {
  LiveChats,
  liveQueries,
  patchStream,
  pushedEncoder,
  pushedStream,
  raidTargetGone,
  refreshStream,
  rereadRestricted,
  storeIngest,
  storePoll,
} from "./cache";
import { liveKeys } from "./keys";

/** A chat client whose reads answer when the test says so. */
function slowChat() {
  const answers: ((messages: live.ChatMessage[]) => void)[] = [];
  const client = {
    listChatMessages: () =>
      new Promise((resolve) => answers.push((messages) => resolve({ messages }))),
  };
  return { chats: new LiveChats(() => client as never), answers };
}

const line = (id: string, offsetMs: number, userId = "u1") =>
  create(live.ChatMessageSchema, {
    id,
    streamId: "s1",
    offsetMs: BigInt(offsetMs),
    text: id,
    author: { user: { id: userId } },
  });

const ids = (messages: live.ChatMessage[] | undefined) => messages?.map((message) => message.id);

describe("reading a stream's chat again", () => {
  it("keeps what was pushed while it was read, and keeps out what was deleted meanwhile", async () => {
    const { chats, answers } = slowChat();
    const queryClient = new QueryClient();
    const key = liveKeys.chat("s1");
    queryClient.setQueryData(key, [line("old", 1), line("doomed", 2)]);
    // Read again (as after a gap), with the data held kept for the assertions.
    const reading = queryClient.fetchQuery({ ...chats.query("s1"), staleTime: 0, gcTime: 60_000 });
    await vi.waitFor(() => expect(answers).toHaveLength(1));

    // While the read is on its way: a new line, and a deletion.
    chats.apply(queryClient, "s1", { case: "chatMessage", value: line("pushed", 3) });
    chats.apply(queryClient, "s1", {
      case: "chatMessageDeleted",
      value: create(live.ChatMessageDeletedSchema, { messageId: "doomed" }),
    });
    // The answer was made before either.
    answers[0]?.([line("old", 1), line("doomed", 2)]);
    expect(ids(await reading)).toEqual(["old", "pushed"]);
    expect(ids(queryClient.getQueryData(key))).toEqual(["old", "pushed"]);
  });

  it("drops a line deleted while the app was not listening", async () => {
    const { chats, answers } = slowChat();
    const reading = new QueryClient().fetchQuery(chats.query("s2"));
    await vi.waitFor(() => expect(answers).toHaveLength(1));
    answers[0]?.([line("still-there", 2)]);
    expect(ids(await reading)).toEqual(["still-there"]);
  });
});

describe("pushed events", () => {
  const stream = (id = "s1") =>
    create(live.StreamSchema, { summary: { id, shortId: `${id}-short`, viewerCount: 1n } });

  it("keep out the lines of people the viewer blocked", () => {
    const { chats } = slowChat();
    const queryClient = new QueryClient();
    queryClient.setQueryData(liveKeys.blocked, new Set(["bad"]));
    queryClient.setQueryData(liveKeys.chat("s1"), [] as live.ChatMessage[]);
    queryClient.setQueryData(liveKeys.stream("s1-short"), stream());
    chats.apply(queryClient, "s1", { case: "chatMessage", value: line("a", 1, "bad") });
    chats.apply(queryClient, "s1", { case: "chatMessage", value: line("b", 2, "good") });
    chats.apply(queryClient, "s1", {
      case: "chatPinChanged",
      value: create(live.ChatPinChangedSchema, { message: line("a", 1, "bad") }),
    });
    expect(ids(queryClient.getQueryData(liveKeys.chat("s1")))).toEqual(["b"]);
    expect(queryClient.getQueryData<live.Stream>(liveKeys.stream("s1-short"))?.pinnedMessage).toBe(
      undefined,
    );
  });

  it("have the received gifts read again when a gift comes in, not when a line does", () => {
    const { chats } = slowChat();
    const queryClient = new QueryClient();
    const key = liveKeys.receivedGifts("c1", "s1");
    queryClient.setQueryData(key, { pages: [], pageParams: [] });
    chats.apply(queryClient, "s1", { case: "chatMessage", value: line("a", 1) });
    expect(queryClient.getQueryState(key)?.isInvalidated).toBe(false);
    const gift = { ...line("b", 2), kind: live.ChatMessageKind.GIFT };
    chats.apply(queryClient, "s1", { case: "chatMessage", value: gift });
    expect(queryClient.getQueryState(key)?.isInvalidated).toBe(true);
  });

  it("change the stream under whichever ID it was opened with", () => {
    const { chats } = slowChat();
    const queryClient = new QueryClient();
    queryClient.setQueryData(liveKeys.stream("s1-short"), stream());
    chats.apply(queryClient, "s1", {
      case: "stats",
      value: create(live.StreamStatsSchema, { viewerCount: 42n, likeCount: 7n }),
    });
    const summary = queryClient.getQueryData<live.Stream>(liveKeys.stream("s1-short"))?.summary;
    expect(summary?.viewerCount).toBe(42n);
    expect(summary?.likeCount).toBe(7n);
  });

  it("put a gift on top of the highlights and take a deleted one away", () => {
    const { chats } = slowChat();
    const queryClient = new QueryClient();
    queryClient.setQueryData(liveKeys.stream("s1"), stream());
    const gift = create(live.ChatMessageSchema, {
      id: "g",
      streamId: "s1",
      kind: live.ChatMessageKind.GIFT,
      gift: { coins: 500n, highlightedUntil: { seconds: 99n, nanos: 0 } },
    });
    chats.apply(queryClient, "s1", { case: "chatMessage", value: gift });
    const read = () => queryClient.getQueryData<live.Stream>(liveKeys.stream("s1"));
    expect(ids(read()?.highlightedGifts)).toEqual(["g"]);
    chats.apply(queryClient, "s1", {
      case: "chatMessageDeleted",
      value: create(live.ChatMessageDeletedSchema, { messageId: "g" }),
    });
    expect(ids(read()?.highlightedGifts)).toEqual([]);
  });

  it("keep the viewer's vote on a pushed poll", () => {
    const { chats } = slowChat();
    const queryClient = new QueryClient();
    queryClient.setQueryData(liveKeys.stream("s1"), stream());
    storePoll(queryClient, create(live.PollSchema, { id: "p", streamId: "s1", viewerChoice: 2 }));
    chats.apply(queryClient, "s1", {
      case: "pollUpdated",
      value: create(live.PollSchema, { id: "p", streamId: "s1", totalVotes: 3n }),
    });
    const poll = queryClient.getQueryData<live.Stream>(liveKeys.stream("s1"))?.activePoll;
    expect(poll?.viewerChoice).toBe(2);
    expect(poll?.totalVotes).toBe(3n);
  });

  it("keep the audience the owner's page has: the pushed card shows a circle as followers", () => {
    const queryClient = new QueryClient();
    const { FOLLOWERS, CIRCLE } = common.Visibility;
    const read = (id: string) => queryClient.getQueryData<live.Stream>(liveKeys.stream(id));
    for (const [id, isOwner] of [
      ["mine", true],
      ["theirs", false],
    ] as const) {
      queryClient.setQueryData(
        liveKeys.stream(id),
        create(live.StreamSchema, { summary: { id, visibility: CIRCLE }, viewer: { isOwner } }),
      );
      pushedStream(
        queryClient,
        create(live.StreamSummarySchema, { id, title: "歌枠", visibility: FOLLOWERS }),
      );
      expect(read(id)?.summary?.title).toBe("歌枠");
      expect(queryClient.getQueryState(liveKeys.stream(id))?.isInvalidated).toBe(true);
    }
    expect(read("mine")?.summary?.visibility).toBe(CIRCLE);
    expect(read("theirs")?.summary?.visibility).toBe(FOLLOWERS);
  });

  it("leave other streams alone", () => {
    const queryClient = new QueryClient();
    queryClient.setQueryData(liveKeys.stream("other"), stream("s9"));
    patchStream(queryClient, "s1", () => {
      throw new Error("patched the wrong stream");
    });
  });
});

describe("reading a stream's page again", () => {
  /** A stream client whose reads answer when the test says so. */
  function slowStream() {
    const answers: ((stream: live.Stream) => void)[] = [];
    const signals: AbortSignal[] = [];
    const client = {
      getStream: (_request: unknown, options: { signal: AbortSignal }) => {
        signals.push(options.signal);
        return new Promise((resolve) => answers.push((stream) => resolve({ stream })));
      },
    };
    return { query: liveQueries.stream(() => client as never, "s1-short"), answers, signals };
  }
  const page = (
    fields: { pinnedMessage?: live.ChatMessage; highlightedGifts?: live.ChatMessage[] } = {},
  ) => create(live.StreamSchema, { summary: { id: "s1", shortId: "s1-short" }, ...fields });
  const pinned = line("pinned", 1);
  const gift = create(live.ChatMessageSchema, {
    id: "gift",
    streamId: "s1",
    kind: live.ChatMessageKind.GIFT,
    author: { user: { id: "u2" } },
    gift: { coins: 500n, highlightedUntil: { seconds: 99n, nanos: 0 } },
  });

  it("does not bring a deleted line back as the pin or a highlight", async () => {
    const { chats } = slowChat();
    const { query, answers } = slowStream();
    const queryClient = new QueryClient();
    queryClient.setQueryData(
      query.queryKey,
      page({ pinnedMessage: pinned, highlightedGifts: [gift] }),
    );
    // Read again (`streamUpdated`, a refocus), answered before the moderator deleted both lines.
    const reading = queryClient.fetchQuery({ ...query, staleTime: 0 });
    await vi.waitFor(() => expect(answers).toHaveLength(1));
    chats.apply(queryClient, "s1", {
      case: "chatMessageDeleted",
      value: create(live.ChatMessageDeletedSchema, { messageId: "pinned" }),
    });
    chats.apply(queryClient, "s1", {
      case: "chatUserCleared",
      value: create(live.ChatUserClearedSchema, { userId: "u2" }),
    });
    answers[0]?.(page({ pinnedMessage: pinned, highlightedGifts: [gift] }));
    await reading;
    const stream = queryClient.getQueryData<live.Stream>(query.queryKey);
    expect(stream?.pinnedMessage).toBeUndefined();
    expect(stream?.highlightedGifts).toEqual([]);
  });

  it("keeps a pin pushed while the first read under the short ID was on its way", async () => {
    const { chats } = slowChat();
    const { query, answers } = slowStream();
    const queryClient = new QueryClient();
    const reading = queryClient.fetchQuery(query);
    await vi.waitFor(() => expect(answers).toHaveLength(1));
    // Nothing tells yet that "s1-short" is "s1": the pin waits for the answer.
    chats.apply(queryClient, "s1", {
      case: "chatPinChanged",
      value: create(live.ChatPinChangedSchema, { message: pinned }),
    });
    chats.apply(queryClient, "s1", {
      case: "stats",
      value: create(live.StreamStatsSchema, { viewerCount: 42n }),
    });
    answers[0]?.(page());
    const stream = await reading;
    expect(stream?.pinnedMessage?.id).toBe("pinned");
    expect(stream?.summary?.viewerCount).toBe(42n);
  });

  it("replaces a read in flight, and tells its request to stop", async () => {
    const { query, answers, signals } = slowStream();
    const queryClient = new QueryClient();
    queryClient.setQueryData(query.queryKey, page());
    // The page is on screen and reading again.
    const observer = new QueryObserver(queryClient, { ...query, staleTime: 0 });
    const unwatch = observer.subscribe(() => {});
    await vi.waitFor(() => expect(answers).toHaveLength(1));
    refreshStream(queryClient, "s1");
    await vi.waitFor(() => expect(answers).toHaveLength(2));
    expect(signals[0]?.aborted).toBe(true);
    answers[1]?.(page({ pinnedMessage: pinned }));
    await vi.waitFor(() =>
      expect(queryClient.getQueryData<live.Stream>(query.queryKey)?.pinnedMessage?.id).toBe(
        "pinned",
      ),
    );
    unwatch();
  });
});

describe("the encoder of one's own stream", () => {
  it("shows at once as connected, and the page is read again", async () => {
    const queryClient = new QueryClient();
    let reads = 0;
    const answer = (encoderConnected: boolean) =>
      create(live.StreamSchema, {
        summary: { id: "s1", shortId: "s1-short" },
        studio: { encoderConnected },
      });
    const client = {
      getStream: async () => {
        reads += 1;
        return { stream: answer(reads > 1) };
      },
    };
    const query = liveQueries.stream(() => client as never, "s1-short");
    const close = new QueryObserver(queryClient, query).subscribe(() => {});
    await vi.waitFor(() => expect(queryClient.getQueryData(query.queryKey)).toBeDefined());
    pushedEncoder(
      queryClient,
      create(live.EncoderStateSchema, {
        streamId: "s1",
        connected: true,
        protocol: "rtmp",
        refusedAt: { seconds: 7n },
      }),
    );
    expect(queryClient.getQueryData(query.queryKey)).toMatchObject({
      studio: {
        encoderConnected: true,
        encoderProtocol: "rtmp",
        encoderRefusedAt: { seconds: 7n },
      },
    });
    await vi.waitFor(() => expect(reads).toBe(2));
    close();
  });
});

describe("the ingest details", () => {
  const ingest = (streamKey: string) => create(live.IngestInfoSchema, { streamKey });

  it("are asked for again, twice at most, unless the server gave a reason", () => {
    const { retry } = liveQueries.ingest(() => ({}) as never, "s1");
    const down = new ConnectError("down", Code.Unavailable);
    expect(retry(0, down)).toBe(true);
    expect(retry(1, new TypeError("Failed to fetch"))).toBe(true);
    expect(retry(2, down)).toBe(false);
    const headers = new Headers({ "x-tokuly-error": "NOT_STREAM_OWNER" });
    expect(retry(0, new ConnectError("no", Code.PermissionDenied, headers))).toBe(false);
  });

  it("take a new key while they are shown, and leave none behind once they are closed", async () => {
    const queryClient = new QueryClient();
    const client = { getIngestInfo: async () => ({ ingest: ingest("old") }) };
    const observer = new QueryObserver(
      queryClient,
      liveQueries.ingest(() => client as never, "s1"),
    );
    const close = observer.subscribe(() => {});
    await vi.waitFor(() => expect(observer.getCurrentResult().data?.streamKey).toBe("old"));
    storeIngest(queryClient, "s1", ingest("new"));
    expect(observer.getCurrentResult().data?.streamKey).toBe("new");
    close();
    await vi.waitFor(() => expect(queryClient.getQueryCache().getAll()).toEqual([]));
    storeIngest(queryClient, "s1", ingest("newer"));
    expect(queryClient.getQueryCache().getAll()).toEqual([]);
  });
});

describe("raidTargetGone", () => {
  const refused = (reason: string) =>
    new ConnectError(reason, Code.FailedPrecondition, { "x-tokuly-error": reason });

  it("names a pick that went off air or out of reach since the list was read", () => {
    expect(raidTargetGone(refused("RAID_TARGET_NOT_LIVE"))).toBe(true);
    expect(raidTargetGone(refused("RAID_TARGET_NOT_FOUND"))).toBe(true);
  });

  it("keeps the pick for anything else (a limit, a network error)", () => {
    expect(raidTargetGone(refused("RATE_LIMITED"))).toBe(false);
    expect(raidTargetGone(new Error("offline"))).toBe(false);
  });
});

describe("raidTargets", () => {
  it("offers only streams on air the whole audience can follow, never the raiding one", async () => {
    const { PUBLIC, FRIENDS } = common.Visibility;
    const card = (id: string, visibility = PUBLIC, status = live.StreamStatus.LIVE) =>
      create(live.StreamSummarySchema, { id, visibility, status });
    const client = {
      listFriendStreams: async () => ({ streams: [card("friend"), card("closed", FRIENDS)] }),
      listLiveStreams: async () => ({
        streams: [card("s1"), card("friend"), card("over", PUBLIC, live.StreamStatus.ENDED)],
      }),
    };
    const { queryFn } = liveQueries.raidTargets(() => client as never, "s1");
    const targets = await queryFn({ signal: new AbortController().signal });
    expect(targets.map((target) => target.id)).toEqual(["friend"]);
  });
});

describe("rereadRestricted", () => {
  it("has the restrictions, the moderators and the viewer list read again", () => {
    const queryClient = new QueryClient();
    const keys = [liveKeys.restrictions("c1"), liveKeys.moderators("c1"), liveKeys.viewers("s1")];
    for (const key of [...keys, liveKeys.bannedWords("c1")]) queryClient.setQueryData(key, []);
    rereadRestricted(queryClient, "c1");
    for (const key of keys) expect(queryClient.getQueryState(key)?.isInvalidated).toBe(true);
    expect(queryClient.getQueryState(liveKeys.bannedWords("c1"))?.isInvalidated).toBe(false);
  });
});
