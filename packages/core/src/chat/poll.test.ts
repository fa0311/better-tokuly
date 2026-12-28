import { chat, common, create } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { withPoll } from "./poll";
import { mergeMessage, timelineOf } from "./timeline";

const poll = (revision: number, votes: [number, number], myChoices: number[] = []) =>
  create(common.PollSchema, {
    choices: votes.map((count, index) => ({ text: `${index}`, votes: BigInt(count) })),
    revision,
    myChoices,
  });
const message = (of: common.Poll | undefined) =>
  create(chat.MessageSchema, { id: "m", seq: 1n, kind: chat.MessageKind.POLL, poll: of });
const timeline = (of: common.Poll | undefined) =>
  timelineOf({
    messages: [message(of)],
    olderCursor: "",
    newerCursor: "",
    hasOlder: false,
    hasNewer: false,
  });

describe("a message's poll", () => {
  it("takes the counts of an event and keeps the viewer's own vote", () => {
    const after = withPoll(timeline(poll(1, [1, 0], [0])), {
      messageId: "m",
      poll: poll(2, [1, 1]),
      yours: false,
    });
    expect(after.messages[0]?.poll).toEqual(poll(2, [1, 1], [0]));
  });

  it("takes the vote where the event is of the viewer's own", () => {
    const after = withPoll(timeline(poll(1, [1, 0], [0])), {
      messageId: "m",
      poll: poll(2, [0, 0]),
      yours: true,
    });
    expect(after.messages[0]?.poll?.myChoices).toEqual([]);
  });

  it("keeps the later state when an earlier one arrives after it", () => {
    const held = poll(3, [0, 2], [1]);
    const late = { messageId: "m", poll: poll(2, [1, 1], [0]), yours: true };
    expect(withPoll(timeline(held), late).messages[0]?.poll).toEqual(held);
  });

  it("is not lost with an event about its message, nor back after it was unsent", () => {
    expect(mergeMessage(message(poll(2, [1, 0], [0])), message(poll(2, [1, 0]))).poll).toEqual(
      poll(2, [1, 0], [0]),
    );
    const unsent = timeline(undefined);
    const late = { messageId: "m", poll: poll(4, [1, 0]), yours: false };
    expect(withPoll(unsent, late).messages[0]?.poll).toBeUndefined();
  });
});
