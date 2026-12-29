import { describe, expect, it } from "vitest";
import { followedMenu, inMenuOrder, isGrave, LINE_ACTIONS, type LineActionKey } from "./line";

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

describe("a menu that is open while its message changes", () => {
  const said = (...keys: LineActionKey[]) => keys.map((key) => ({ key }));
  const shown = (opened: LineActionKey[], now: LineActionKey[]) =>
    followedMenu(said(...opened), said(...now)).map(
      ({ action, over }) => `${action.key}${over ? " over" : ""}`,
    );

  it("says what an entry does now, in the place it had", () => {
    expect(shown(["reply", "pin", "report"], ["reply", "unpin", "report"])).toEqual([
      "reply",
      "unpin",
      "report",
    ]);
  });

  it("keeps the place of what can no longer be done", () => {
    expect(shown(["reply", "edit", "delete"], ["reply"])).toEqual([
      "reply",
      "edit over",
      "delete over",
    ]);
  });

  it("does not move the others for what came to be possible", () => {
    expect(shown(["reply", "delete"], ["reply", "reactions", "delete"])).toEqual([
      "reply",
      "delete",
    ]);
  });

  it("keeps several of one kind apart", () => {
    expect(shown(["share", "share"], ["share"])).toEqual(["share", "share over"]);
  });
});
