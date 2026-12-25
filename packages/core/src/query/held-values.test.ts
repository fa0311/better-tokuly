import { QueryClient } from "@tanstack/query-core";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { HELD_VALUE_MS, HeldValues, heldValues, peekValues } from "./held-values";

const value = (id: string, version: bigint, name = `${id}${version}`) => ({ id, version, name });
type Value = ReturnType<typeof value>;

beforeEach(() => void vi.useFakeTimers());
afterEach(() => void vi.useRealTimers());

describe("values of the whole app held once", () => {
  it("keep the newer, in whatever order the answers come", () => {
    const [older, newer] = [value("a", 2n ** 60n), value("a", 2n ** 60n + 1n)];
    for (const order of [
      [[older], [newer]],
      [[newer], [older]],
      [[older, newer]],
      [[newer, older]],
    ]) {
      const values = new HeldValues<Value>();
      for (const answer of order) values.hold(answer);
      expect(values.get("a")).toBe(newer);
    }
  });

  it("hold nothing that has no version: it is a copy of nobody", () => {
    const values = new HeldValues<Value>();
    values.hold([value("a", 0n), value("", 4n)]);
    expect(values.size).toBe(0);
  });

  it("tell who watches a value of a newer copy, once an answer is in whole, and nobody else", () => {
    const values = new HeldValues<Value>();
    const a = vi.fn();
    const both = vi.fn(() => expect(values.get("c")).toBeDefined());
    values.watch("a", a);
    values.watch("a", both);
    values.watch("b", both);
    values.hold([value("a", 1n), value("b", 1n), value("c", 1n)]);
    expect(both).toHaveBeenCalledTimes(1);
    expect(a).toHaveBeenCalledTimes(1);
    values.hold([value("a", 1n, "again"), value("b", 2n)]);
    expect(a).toHaveBeenCalledTimes(1);
  });

  it("let go of what nobody draws and no answer named for the time a row may be kept", () => {
    const values = new HeldValues<Value>();
    values.hold([value("gone", 1n), value("named", 1n), value("drawn", 1n), value("left", 1n)]);
    values.watch("drawn", () => {});
    const leave = values.watch("left", () => {});
    vi.advanceTimersByTime(HELD_VALUE_MS - 1);
    // An older copy says as much of who is still shown.
    values.hold([value("named", 1n)]);
    leave();
    expect(values.size).toBe(4);
    vi.advanceTimersByTime(10 * 60_000);
    values.hold([value("new", 1n)]);
    expect(["gone", "named", "drawn", "left", "new"].filter((id) => values.get(id))).toEqual([
      "named",
      "drawn",
      "left",
      "new",
    ]);
    vi.advanceTimersByTime(HELD_VALUE_MS);
    values.hold([value("new", 1n)]);
    expect(["named", "drawn", "left", "new"].filter((id) => values.get(id))).toEqual([
      "drawn",
      "new",
    ]);
  });

  it("are gone with the cache, and are one entry of it", () => {
    const queryClient = new QueryClient();
    const told = vi.fn();
    heldValues<Value>(queryClient, ["held", "x"]);
    queryClient.getQueryCache().subscribe(told);
    heldValues<Value>(queryClient, ["held", "x"]).hold([value("a", 1n), value("b", 1n)]);
    expect(told).not.toHaveBeenCalled();
    vi.advanceTimersByTime(HELD_VALUE_MS * 2);
    expect(peekValues<Value>(queryClient, ["held", "x"])?.get("a")).toBeDefined();
    queryClient.clear();
    expect(peekValues(queryClient, ["held", "x"])).toBeUndefined();
  });
});
