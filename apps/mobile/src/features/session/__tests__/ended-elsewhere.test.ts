import { writeJson } from "#/platform/secure-storage";
import { forgetEnded, parkedTokens, VAULT } from "../vault";

it("forgets the set-aside accounts the server no longer knows, and no other", async () => {
  const asked = { "s-a": "rt-a", "s-b": "rt-b", "s-c": "rt-c" };
  // Meanwhile a switch gave `s-c` another token, and `s-d` was set aside: the answer is not about them.
  await writeJson(VAULT.parked, { ...asked, "s-c": "rt-c-1", "s-d": "rt-d" });
  expect(await forgetEnded(asked, new Set(["s-a"]))).toBe(true);
  expect(await parkedTokens()).toEqual({ "s-a": "rt-a", "s-c": "rt-c-1", "s-d": "rt-d" });
  expect(await forgetEnded({ "s-a": "rt-a" }, new Set(["s-a"]))).toBe(false);
});
