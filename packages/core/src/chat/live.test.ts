import { chat, create } from "@tokuly/api";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  EMPTY_LIVE,
  type LiveState,
  liveActions,
  noteDetails,
  noteLive,
  othersOf,
  typingEndsIn,
  typingNow,
} from "./live";

let state: LiveState;
const live = liveActions((change) => {
  state = { ...state, ...change(state) };
});
beforeEach(() => {
  state = EMPTY_LIVE;
});

const request = (povState: chat.PovState) =>
  create(chat.PovRequestSchema, { id: "r1", conversationId: "c1", state: povState });
const call = (callState: chat.CallState) => create(chat.CallSchema, { id: "k1", state: callState });

describe("the live state", () => {
  it("does not let an answer that was under way undo a newer event", () => {
    live.setPresent("c1", ["aoi"], 200);
    live.setPresent("c1", [], 100);
    expect(state.present.c1).toEqual(["aoi"]);
    live.setOpenPov("c1", undefined, 200);
    live.setOpenPov("c1", request(chat.PovState.OPEN), 100);
    expect(state.openPov.c1).toBeUndefined();
  });

  it("holds a POV request only while it waits for an answer", () => {
    live.setOpenPov("c1", request(chat.PovState.OPEN), 1);
    expect(state.openPov.c1?.id).toBe("r1");
    live.setOpenPov("c1", request(chat.PovState.ANSWERED), 2);
    expect(state.openPov.c1).toBeUndefined();
  });

  it("never brings back a call that is over", () => {
    live.setCall(call(chat.CallState.ACTIVE));
    expect(state.calls.k1).toBeDefined();
    live.setCall(call(chat.CallState.ENDED));
    live.setCall(call(chat.CallState.ACTIVE));
    expect(state.calls).toEqual({});
  });

  it("reads a conversation for as long as a screen shows it", () => {
    live.startReading("c1");
    live.startReading("c1");
    live.startReading("c2");
    live.stopReading("c1");
    expect(state.readingIds).toEqual(["c1", "c2"]);
    live.stopReading("c1");
    live.stopReading("c3");
    expect(state.readingIds).toEqual(["c2"]);
  });

  it("is empty again when the account leaves", () => {
    live.setOnline("aoi", true);
    live.setTyping("c1", "aoi", true);
    live.reset();
    expect(state).toEqual(EMPTY_LIVE);
  });

  it("takes what a read of the conversation told, the call in progress too", () => {
    noteDetails(
      live,
      create(chat.GetConversationResponseSchema, {
        conversation: { id: "c1" },
        presentUserIds: ["aoi"],
        openPovRequest: request(chat.PovState.OPEN),
        activeCall: call(chat.CallState.ACTIVE),
        readCursors: [{ userId: "aoi", readSeq: 7n }],
      }),
      100,
    );
    expect(state.present.c1).toEqual(["aoi"]);
    expect(state.openPov.c1?.id).toBe("r1");
    expect(state.calls.k1).toBeDefined();
    expect(state.cursors.c1?.aoi?.readSeq).toBe(7n);
  });

  it("does not take a count of readers for a reader", () => {
    const receipt = (userId: string): chat.ChatEvent["event"] => ({
      case: "readReceipt",
      value: create(chat.ReadReceiptChangedSchema, { conversationId: "c1", userId, readSeq: 3n }),
    });
    noteLive(live, receipt(""));
    expect(state.cursors).toEqual({});
    noteLive(live, receipt("aoi"));
    expect(state.cursors.c1?.aoi?.readSeq).toBe(3n);
  });
});

describe("who is typing", () => {
  it("is everybody else whose indicator has not run out, until the first of them does", () => {
    const entries = { me: 900, aoi: 500, ren: 700, sora: 90 };
    expect(typingNow(entries, "me", 100)).toEqual({ userIds: ["aoi", "ren"], until: 500 });
    expect(typingNow(entries, "me", 800)).toEqual({ userIds: [], until: 0 });
    expect(typingNow(undefined, "me", 0).userIds).toBe(typingNow({}, "me", 0).userIds);
  });

  it("is over a few seconds after the last word of it", () => {
    vi.useFakeTimers({ now: 1_000 });
    live.setTyping("c1", "aoi", true);
    vi.useRealTimers();
    const typing = (at: number) => typingNow(state.typing.c1, "me", at).userIds;
    expect(typing(6_999)).toEqual(["aoi"]);
    expect(typing(7_000)).toEqual([]);
    live.setTyping("c1", "aoi", false);
    expect(typing(1_000)).toEqual([]);
  });

  it("is looked at again just after an indicator ends", () => {
    expect(typingEndsIn(600, 100)).toBe(520);
    expect(typingEndsIn(100, 100)).toBe(50);
  });
});

it("leaves the viewer out of who is here", () => {
  expect(othersOf(["me", "aoi"], "me")).toEqual(["aoi"]);
  expect(othersOf(["me"], "me")).toBe(othersOf(undefined, "me"));
});
