import { timestampMs } from "@bufbuild/protobuf/wkt";
import { describe, expect, it } from "vitest";
import { newPoll, THREAD_POLL } from "../polls";
import { pollInput } from "./poll";

describe("a thread's poll", () => {
  it("sends the filled options and an end counted from now", () => {
    const poll = newPoll(THREAD_POLL);
    const input = pollInput(
      { ...poll, choices: [" カレー", "", "ラーメン"], multiple: true, seconds: 86_400 },
      0,
    );
    expect(input.options).toEqual(["カレー", "ラーメン"]);
    expect(input.multipleChoice).toBe(true);
    expect(timestampMs(input.closesAt!)).toBe(86_400_000);
    expect(pollInput(poll).closesAt).toBeUndefined();
  });
});
