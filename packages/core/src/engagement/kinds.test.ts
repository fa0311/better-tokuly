import { common } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import kinds from "./kinds.json";
import { SUBJECT_TYPE_EMOJI, subjectTypeKey } from "./subjects";

// The server names links by this table (backend/crates/core/src/link_names.rs).
describe("the table of kinds the server reads", () => {
  it("has every kind with the emoji the apps show", () => {
    expect(Object.fromEntries(kinds.map(({ key, emoji }) => [key, emoji]))).toEqual(
      SUBJECT_TYPE_EMOJI,
    );
  });

  it("puts every type under the kind the apps do", () => {
    const listed = new Map(kinds.flatMap(({ key, types }) => types.map((type) => [type, key])));
    for (const [name, type] of Object.entries(common.SubjectType)) {
      if (typeof type !== "number") continue;
      expect(listed.get(`SUBJECT_TYPE_${name}`) ?? "other", name).toBe(subjectTypeKey(type));
    }
  });
});
