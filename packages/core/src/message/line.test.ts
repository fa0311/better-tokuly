import { describe, expect, it } from "vitest";
import { inMenuOrder, isGrave, LINE_ACTIONS } from "./line";

describe("a message's menu", () => {
  it("lists what a room offers in the one order, whatever order the room says it in", () => {
    const said = [{ key: "delete" }, { key: "report" }, { key: "copy" }, { key: "reply" }] as const;
    expect(inMenuOrder(said).map(({ key }) => key)).toEqual(["reply", "copy", "report", "delete"]);
  });

  it("keeps several of one kind as they were said", () => {
    const said = [
      { key: "share", to: "chat" },
      { key: "copy", to: "" },
      { key: "share", to: "link" },
    ] as const;
    expect(inMenuOrder(said).map(({ to }) => to)).toEqual(["", "chat", "link"]);
  });

  it("ends with what weighs", () => {
    const first = LINE_ACTIONS.findIndex(isGrave);
    expect(LINE_ACTIONS.slice(first).every(isGrave)).toBe(true);
  });
});
