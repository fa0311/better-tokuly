import { create, type MessageInitShape } from "@bufbuild/protobuf";
import { live, notify } from "@tokuly/api";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("#/lib/realtime", () => ({ realtime: { onFrame: vi.fn() } }));
vi.mock("#/lib/desktop", () => ({ storedMark: () => ({ read: () => false, write: () => {} }) }));

const { noticeOf, Restful } = await import("./notices");

const received = (kind: string, more: { silent?: boolean; read?: boolean } = {}) =>
  noticeOf({
    body: {
      case: "notify",
      value: create(notify.NotifyEventSchema, {
        event: {
          case: "received",
          value: {
            silent: more.silent ?? false,
            notification: {
              id: "n1",
              kind,
              title: "New!",
              body: "A fan",
              read: more.read ?? false,
            },
          },
        },
      }),
    },
  });

const line = (message: MessageInitShape<typeof live.ChatMessageSchema>) =>
  noticeOf({
    body: {
      case: "live",
      value: create(live.LiveEventSchema, {
        event: { case: "chatMessage", value: create(live.ChatMessageSchema, message) },
      }),
    },
  });

describe("what is told", () => {
  it("gifts, subscribers and followers, with the words of the inbox", () => {
    for (const kind of [
      "live.gift",
      "video.subscribed",
      "social.new_follower",
      "social.follow_request",
    ])
      expect(received(kind)).toEqual({ about: "n1", title: "New!", body: "A fan" });
  });

  it("nothing else of the inbox, nothing silent, nothing read elsewhere", () => {
    expect(received("chat.message")).toBeUndefined();
    expect(received("live.gift", { silent: true })).toBeUndefined();
    expect(received("live.gift", { read: true })).toBeUndefined();
  });

  it("a raid from its line in the chat, and no other line", () => {
    const { NOTICE, TEXT } = live.ChatMessageKind;
    const raid = { kind: live.ChatNoticeKind.RAID, channel: { name: "Noah" }, viewerCount: 1200n };
    expect(line({ id: "m1", kind: NOTICE, notice: raid })?.about).toBe("m1");
    expect(line({ id: "m2", kind: TEXT, text: "hi" })).toBeUndefined();
  });
});

describe("a matter that keeps changing", () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  it("is shown at once, then rests, and is shown again as it stands", () => {
    const shown: string[] = [];
    const restful = new Restful((notice) => shown.push(notice.body));
    const tell = (about: string, body: string) => restful.tell({ about, title: "", body });
    tell("gifts", "1");
    tell("gifts", "2");
    tell("gifts", "3");
    tell("raid", "raid");
    expect(shown).toEqual(["1", "raid"]);
    vi.advanceTimersByTime(10_000);
    expect(shown).toEqual(["1", "raid", "3"]);
    // It rested after the second one too, and is free again when nothing came.
    vi.advanceTimersByTime(10_000);
    tell("gifts", "4");
    expect(shown).toEqual(["1", "raid", "3", "4"]);
  });
});
