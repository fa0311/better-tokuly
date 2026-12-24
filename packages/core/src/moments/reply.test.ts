import { describe, expect, it } from "vitest";
import { momentReply } from "./reply";

describe("a reply to a moment", () => {
  it("says which one it answers, by its caption where it has one", () => {
    expect(momentReply({ caption: "" }, "いいね")).toEqual({
      key: "moments:card.replyTo",
      values: { text: "いいね" },
    });
    expect(momentReply({ caption: "海" }, "いいね")).toEqual({
      key: "moments:card.replyToCaptioned",
      values: { caption: "海", text: "いいね" },
    });
  });
});
