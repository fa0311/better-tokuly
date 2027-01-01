import { describe, expect, it } from "vitest";
import { askToJoin, joinAnswered, pageOpens } from "./joining";

describe("a press on 入る", () => {
  it("lets the person in at the place it was pressed on, once", () => {
    askToJoin("a", "/spaces/a");
    pageOpens("/spaces/a");
    expect(joinAnswered("b", true)).toBe(false);
    expect(joinAnswered("a", true)).toBe(true);
    expect(joinAnswered("a", true)).toBe(false);
  });

  it("is held through an address that leads on to the page", () => {
    askToJoin("a", "/spaces/hangouts/a", "/chat/a");
    pageOpens("/spaces/hangouts/a");
    pageOpens("/chat/a");
    expect(joinAnswered("a", true)).toBe(true);
  });

  it("is over once another page opens, and the way back does not bring it back", () => {
    askToJoin("a", "/spaces/a");
    pageOpens("/spaces/a");
    pageOpens("/spaces");
    pageOpens("/spaces/a");
    expect(joinAnswered("a", true)).toBe(false);
  });

  it("is over once it is pressed elsewhere", () => {
    askToJoin("a", "/spaces/a");
    askToJoin("b", "/spaces/b");
    expect(joinAnswered("a", true)).toBe(false);
    expect(joinAnswered("b", true)).toBe(true);
  });

  it("is over once the place says no: what opens there later lets nobody in", () => {
    askToJoin("a", "/spaces/a");
    expect(joinAnswered("a", false)).toBe(false);
    expect(joinAnswered("a", true)).toBe(false);
  });
});
