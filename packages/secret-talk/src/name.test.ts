import { expect, it } from "vitest";
import { decodeName, encodeName, NAME_BYTES } from "./name";

it("holds a name of any length in the same number of bytes, never the same ones", () => {
  for (const name of ["a", "旅のしおり", "🏝".repeat(50)]) {
    const data = encodeName(name);
    expect(data).toHaveLength(NAME_BYTES);
    expect(decodeName(data)).toBe(name);
    expect(encodeName(name)).not.toEqual(data);
  }
  expect(decodeName(encodeName("  trip "))).toBe("trip");
  expect(() => encodeName("🏝".repeat(51))).toThrow();
});

it("reads nothing an app would not have given", () => {
  const changed = (at: number, value: number) => {
    const data = encodeName("trip");
    data[at] = value;
    return decodeName(data);
  };
  expect(changed(33, 0)).toBeUndefined();
  expect(changed(32, 0xff)).toBeUndefined();
  expect(changed(34, 0xff)).toBeUndefined();
  expect(changed(35, 0x0a)).toBeUndefined();
  expect(changed(NAME_BYTES - 1, 1)).toBeUndefined();
  expect(decodeName(encodeName("trip").subarray(1))).toBeUndefined();
  expect(decodeName(new Uint8Array())).toBeUndefined();
});
