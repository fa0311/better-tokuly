import { Code, ConnectError, chat, create, media } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { account } from "../testing/person";
import {
  bigEmojiCount,
  type OutgoingMessage,
  SendQueue,
  sendMayPass,
  sendRetryDelay,
  unsentIn,
} from "./outgoing";
import { previewMessage } from "./pending";
import { personId } from "./person";
import { rowKey } from "./timeline";

const me = account("me");
const outgoing = (extra: Partial<OutgoingMessage>): OutgoingMessage => ({
  clientId: "client-1",
  conversationId: "c1",
  createdAt: Date.now(),
  text: "",
  status: "sending",
  progress: 0,
  ...extra,
});

describe("what a talk's row says of its unsent messages", () => {
  it("says nothing of one on its first way", () => {
    expect(unsentIn([])).toBeUndefined();
    expect(unsentIn([outgoing({})])).toBeUndefined();
  });

  it("says that one waits, also while it is tried again", () => {
    expect(unsentIn([outgoing({}), outgoing({ waiting: true })])).toBe("waiting");
    expect(unsentIn([outgoing({ waiting: false, tries: 2 })])).toBe("waiting");
  });

  it("says first that one needs the person", () => {
    expect(unsentIn([outgoing({ waiting: true }), outgoing({ status: "failed" })])).toBe("failed");
  });
});

describe("big emoji", () => {
  it("counts one to three emoji standing alone", () => {
    expect(bigEmojiCount("🥰")).toBe(1);
    expect(bigEmojiCount(" 🎉 🎉 ")).toBe(2);
    expect(bigEmojiCount("👍🏽👨‍👩‍👧🇯🇵")).toBe(3);
  });

  it("is zero for text, mixed content and more than three", () => {
    expect(bigEmojiCount("やった🎉")).toBe(0);
    expect(bigEmojiCount("😀😀😀😀")).toBe(0);
    expect(bigEmojiCount("")).toBe(0);
    expect(bigEmojiCount("123")).toBe(0);
  });
});

describe("messages on their way", () => {
  it("do not show what will open once", () => {
    const photo = create(media.AttachmentSchema, { kind: media.AssetKind.IMAGE, url: "blob:x" });
    const sending = previewMessage(outgoing({ viewOnce: true, progress: 0.5 }), [photo], me);
    expect(sending.message.kind).toBe(chat.MessageKind.VIEW_ONCE);
    expect(sending.message.attachments).toEqual([]);
    expect(sending.message.viewOnce).toMatchObject({
      video: false,
      state: chat.ViewOnceState.PROCESSING,
    });
    expect(sending.state.progress).toBe(0.5);
    const failed = previewMessage(outgoing({ viewOnce: true, status: "failed" }), [photo], me);
    expect(failed.message.viewOnce?.state).toBe(chat.ViewOnceState.FAILED);
  });

  it("are drawn as the message they will become", () => {
    const { message, state } = previewMessage(outgoing({ text: "🥰" }), [], me);
    expect(message).toMatchObject({
      kind: chat.MessageKind.TEXT,
      text: "🥰",
      bigEmojiCount: 1,
      clientId: "client-1",
    });
    expect(personId(message.sender)).toBe("me");
    expect(state).toEqual({ status: "sending", progress: undefined, error: undefined });
  });

  it("share their row with the stored message that replaces them", () => {
    const { message } = previewMessage(outgoing({ text: "hi" }), [], me);
    expect(rowKey(message)).toBe(rowKey({ ...message, id: "01a2", seq: 12n }));
  });

  it("carry the quote of the message they answer", () => {
    const answered = previewMessage(outgoing({ text: "a long question ".repeat(20) }), [], me);
    const { message } = previewMessage(
      outgoing({ text: "yes", replyTo: { ...answered.message, id: "m1" } }),
      [],
      me,
    );
    expect(message.replyTo?.messageId).toBe("m1");
    expect(message.replyTo?.text).toHaveLength(120);
  });

  it("report why they failed", () => {
    expect(
      previewMessage(outgoing({ status: "failed", error: "通信できなかったよ" }), [], me).state,
    ).toMatchObject({ status: "failed", error: "通信できなかったよ" });
  });
});

describe("the send queue", () => {
  it("sends a conversation's messages in the order written, past a failure", async () => {
    const queue = new SendQueue();
    const sent: string[] = [];
    const slow = () => new Promise<void>((resolve) => setTimeout(resolve, 5));
    const first = queue.run("c1", async () => {
      await slow();
      sent.push("photo");
      throw new Error("refused");
    });
    const second = queue.run("c1", async () => {
      sent.push("text");
    });
    await Promise.allSettled([first, second]);
    expect(sent).toEqual(["photo", "text"]);
  });
});

describe("a send that failed", () => {
  it("may pass later when nothing answered, or the server could not", () => {
    expect(sendMayPass(new TypeError("Network request failed"))).toBe(true);
    expect(sendMayPass(new ConnectError("down", Code.Unavailable))).toBe(true);
    expect(sendMayPass(new ConnectError("fetch failed", Code.Unknown))).toBe(true);
    expect(sendMayPass(new ConnectError("late", Code.DeadlineExceeded))).toBe(true);
    const away = new Error("network request failed");
    away.name = "NetworkError";
    expect(sendMayPass(away)).toBe(true);
  });

  it("waits for the person when the server refused the message", () => {
    expect(sendMayPass(new ConnectError("blocked", Code.PermissionDenied))).toBe(false);
    expect(sendMayPass(new ConnectError("too long", Code.InvalidArgument))).toBe(false);
    expect(sendMayPass(new ConnectError("slow down", Code.ResourceExhausted))).toBe(false);
    expect(sendMayPass(new ConnectError("gone", Code.NotFound))).toBe(false);
    expect(sendMayPass(new Error("the file is gone"))).toBe(false);
  });

  it("is tried again after two seconds, then ever later, a minute at most", () => {
    expect([1, 2, 3, 9].map(sendRetryDelay)).toEqual([2000, 4000, 8000, 60_000]);
  });
});

it("sends a message again that was refused for the version of the API", () => {
  const refused = (reason: string) =>
    new ConnectError("no", Code.FailedPrecondition, { "x-tokuly-error": reason });
  expect(sendMayPass(refused("CLIENT_OUTDATED"))).toBe(true);
  expect(sendMayPass(refused("SERVER_OUTDATED"))).toBe(true);
  expect(sendMayPass(refused("BLOCKED"))).toBe(false);
});
