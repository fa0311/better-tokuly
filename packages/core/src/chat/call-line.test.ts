import { chat, create, fromDate } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { callLine } from "./call-line";

const call = (state: chat.CallState, answeredAt?: number) =>
  create(chat.CallSchema, {
    state,
    answeredAt: answeredAt === undefined ? undefined : fromDate(new Date(answeredAt)),
  });
const ringing = call(chat.CallState.RINGING);
const running = call(chat.CallState.ACTIVE, 5000);

describe("the line of a call", () => {
  it("rings for whoever started it, also while their own connection opens", () => {
    for (const phase of ["starting", "connecting", "connected"] as const)
      expect(callLine({ phase, startedByMe: true, met: false }, ringing)).toEqual({
        kind: "calling",
      });
    expect(callLine({ phase: "starting", startedByMe: true, met: false }, undefined).kind).toBe(
      "calling",
    );
  });

  it("connects for whoever answers, then says how long they have talked", () => {
    expect(callLine({ phase: "connecting", startedByMe: false, met: false }, running).kind).toBe(
      "connecting",
    );
    expect(callLine({ phase: "connected", startedByMe: false, met: true }, running)).toEqual({
      kind: "talking",
      since: 5000,
    });
  });

  it("is still connecting while the other side answered and is not in the connection yet", () => {
    for (const startedByMe of [true, false])
      expect(callLine({ phase: "connected", startedByMe, met: false }, running).kind).toBe(
        "connecting",
      );
  });

  it("says when the connection is being found again", () => {
    expect(callLine({ phase: "reconnecting", startedByMe: true, met: false }, running).kind).toBe(
      "reconnecting",
    );
  });
});
