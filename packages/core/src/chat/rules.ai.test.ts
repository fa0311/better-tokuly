import * as v from "valibot";
import { describe, expect, it } from "vitest";
import { aiBaseUrlRule, aiModelRule, newApiKeyRule } from "./rules";

const refusal = (rule: v.GenericSchema, value: unknown) =>
  v.safeParse(rule, value).issues?.[0]?.message;

describe("an AI provider of the server", () => {
  it("has a model once it is on", () => {
    expect(refusal(aiModelRule(false), "")).toBeUndefined();
    expect(refusal(aiModelRule(true), " ")).toBe("MODEL_INVALID");
    expect(refusal(aiModelRule(true), "a".repeat(201))).toBe("MODEL_INVALID");
  });

  it("has an address of only scheme, host, port and path", () => {
    expect(refusal(aiBaseUrlRule(false), "")).toBeUndefined();
    expect(refusal(aiBaseUrlRule(true), "")).toBe("BASE_URL_INVALID");
    expect(refusal(aiBaseUrlRule(true), " http://lmstudio.local:1234/v1 ")).toBeUndefined();
    for (const bad of [
      "ftp://lmstudio.local/v1",
      "http://user:pw@lmstudio.local/v1",
      "http://lmstudio.local/v1?x=1",
      "http://lmstudio.local/v1#a",
      "lmstudio",
    ])
      expect(refusal(aiBaseUrlRule(false), bad), bad).toBe("BASE_URL_INVALID");
  });

  it("keeps its key when none is typed", () => {
    expect(refusal(newApiKeyRule, " ")).toBeUndefined();
    expect(refusal(newApiKeyRule, "sk-12345678")).toBeUndefined();
    expect(refusal(newApiKeyRule, "short")).toBe("API_KEY_INVALID");
    expect(refusal(newApiKeyRule, "with a space")).toBe("API_KEY_INVALID");
  });
});
