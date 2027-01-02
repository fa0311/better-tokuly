import type { DescMethod, DescService } from "@bufbuild/protobuf";
import { describe, expect, it } from "vitest";
import * as api from "./index.js";
import { ANSWER_LIMIT_MS, answerLimitMs, SLOW_CALLS } from "./limits.js";

const methods = Object.values(api)
  .flatMap((domain) => (typeof domain === "object" ? Object.values(domain) : []))
  .filter((value): value is DescService => value?.kind === "service")
  .flatMap(({ methods }) => methods);
const nameOf = ({ parent, name }: DescMethod) => `${parent.typeName}/${name}`;

describe("the calls that may take longer", () => {
  it("are calls the API has, each answered at once and not a stream", () => {
    const unary = methods.filter(({ methodKind }) => methodKind === "unary").map(nameOf);
    expect(Object.keys(SLOW_CALLS).filter((name) => !unary.includes(name))).toEqual([]);
  });

  it("get more than any other, and no more than the server takes", () => {
    for (const method of methods.filter((each) => nameOf(each) in SLOW_CALLS)) {
      expect(answerLimitMs(method)).toBeGreaterThan(ANSWER_LIMIT_MS);
      expect(answerLimitMs(method)).toBeLessThanOrEqual(120_000);
    }
    expect(answerLimitMs(api.media.MediaService.method.getAsset)).toBe(ANSWER_LIMIT_MS);
  });

  it("get all the server takes where the work grows with what is stored: cut short, nothing of it is kept", () => {
    const { setInstancePolicy } = api.federation.FederationAdminService.method;
    const { reindex } = api.search.SearchAdminService.method;
    expect([setInstancePolicy, reindex].map(answerLimitMs)).toEqual([120_000, 120_000]);
  });
});
