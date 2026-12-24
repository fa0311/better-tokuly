import { describe, expect, it } from "vitest";
import {
  loadPasswordScore,
  type PasswordOwner,
  passwordStrength,
  passwordWords,
} from "./password-strength";
import shared from "./passwords.json";

// The server's test reads the same file (identity's `password.rs`).
describe("the shared passwords", () => {
  it("lean on the same words as on the server", () => {
    for (const { owner, words } of shared.words) expect(passwordWords(owner)).toEqual(words);
  });

  it("score as on the server", async () => {
    const score = await loadPasswordScore();
    const cases: { password: string; owner?: PasswordOwner; score: number }[] = shared.scores;
    for (const each of cases)
      expect([each.password, score(each.password, each.owner ?? {})]).toEqual([
        each.password,
        each.score,
      ]);
  });
});

it("is weak below the server's least score, and unsaid until the server gave one", () => {
  expect(passwordStrength(1, 2)).toBe("weak");
  expect(passwordStrength(2, 2)).toBe("strong");
  expect(passwordStrength(4, 0)).toBeUndefined();
});
