import { Code, ConnectError } from "@connectrpc/connect";
import { chat, common, community, create, live } from "@tokuly/api";
import { describe, expect, it, vi } from "vitest";
import { pollOfMessage, voteInMessage } from "../chat";
import { pollOfThread, voteInThread } from "../community";
import { pollOfStream, voteInStream } from "../live";
import { isOver } from "./view";

const over = new ConnectError("no", Code.FailedPrecondition, { "x-tokuly-error": "POLL_CLOSED" });
const refused = () => vi.fn().mockRejectedValue(over);
const offline = () => vi.fn().mockRejectedValue(new Error("offline"));
const inAnHour = { seconds: BigInt(Math.floor(Date.now() / 1000) + 3600) };

/** Each place's vote, refused because the poll is over: what is read again, and the card it leaves. */
const places = {
  message: async (read = offline()) => {
    const poll = create(common.PollSchema, { choices: [{ text: "a" }], endsAt: inAnHour });
    const client = { votePoll: refused(), getMessage: read };
    const answer = await voteInMessage(client, "m1", poll, [0]);
    return { ...answer, read, view: answer.poll && pollOfMessage(answer.poll, "") };
  },
  thread: async (read = offline()) => {
    const poll = create(community.PollSchema, {
      options: [{ id: "o1", text: "a" }],
      closesAt: inAnHour,
    });
    const client = { votePoll: refused(), getThread: read };
    const answer = await voteInThread(client, "t1", poll, [0]);
    return { ...answer, read, view: answer.poll && pollOfThread(answer.poll) };
  },
  stream: async (read = offline()) => {
    const poll = create(live.PollSchema, { id: "p1", streamId: "s1", endsAt: inAnHour });
    const client = { votePoll: refused(), listPolls: read };
    const answer = await voteInStream(client, poll, 0);
    return { ...answer, read, view: answer.poll && pollOfStream(answer.poll, true) };
  },
};

describe("a vote refused because the poll is over", () => {
  it.each(Object.entries(places))(
    "closes the card of a %s, also when it cannot be read",
    async (_, vote) => {
      const { refused, view, read } = await vote();
      expect(refused).toBe(over);
      expect(read).toHaveBeenCalledTimes(1);
      expect(view && isOver(view, Date.now())).toBe(true);
    },
  );

  it("shows the poll as it ended", async () => {
    const poll = create(common.PollSchema, { closed: true, voterCount: 4n });
    const message = create(chat.MessageSchema, { poll });
    expect((await places.message(vi.fn().mockResolvedValue({ message }))).poll).toEqual(poll);

    const ended = create(community.PollSchema, { closed: true, voterCount: 4 });
    const thread = create(community.ThreadSchema, { poll: ended });
    expect((await places.thread(vi.fn().mockResolvedValue({ thread }))).poll).toEqual(ended);

    const polls = [
      create(live.PollSchema, { id: "p2" }),
      create(live.PollSchema, { id: "p1", endedAt: inAnHour, totalVotes: 4n }),
    ];
    expect((await places.stream(vi.fn().mockResolvedValue({ polls }))).poll).toEqual(polls[1]);
  });
});
