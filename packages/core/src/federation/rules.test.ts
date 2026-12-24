import * as v from "valibot";
import { describe, expect, it } from "vitest";
import { policyReasonRule, serverHostRule } from "./rules";

const refusal = (rule: v.GenericSchema, value: unknown) =>
  v.safeParse(rule, value).issues?.[0]?.message;

describe("a decision about a server", () => {
  it("names the server and says why", () => {
    expect(refusal(serverHostRule, " ")).toBe("INVALID_HOST");
    expect(refusal(serverHostRule, "mastodon.example")).toBeUndefined();
    expect(refusal(policyReasonRule, "")).toBe("REASON_REQUIRED");
    expect(refusal(policyReasonRule, "a".repeat(501))).toBe("REASON_REQUIRED");
  });
});
