import type { moments } from "@tokuly/api";
import { expect, test } from "vitest";
import { cleanVlogCaption, VLOG_CAPTION_MAX, vlogHours } from "./vlog";

const vlog = (id: string, date: string, hour: number) => ({ id, date, hour }) as moments.Vlog;

test("vlogs are grouped by the hour they were posted in, in the order given", () => {
  const hours = vlogHours([
    vlog("a", "2026-12-10", 8),
    vlog("b", "2026-12-10", 8),
    vlog("c", "2026-12-10", 13),
    vlog("d", "2026-12-09", 13),
  ]);
  expect(hours.map((hour) => [hour.date, hour.hour, hour.vlogs.map((v) => v.id)])).toEqual([
    ["2026-12-10", 8, ["a", "b"]],
    ["2026-12-10", 13, ["c"]],
    ["2026-12-09", 13, ["d"]],
  ]);
  expect(vlogHours([])).toEqual([]);
});

test("a comment is one trimmed line of at most the server's length", () => {
  expect(cleanVlogCaption("  おはよう\n ねむい  ")).toBe("おはよう ねむい");
  expect(Array.from(cleanVlogCaption("あ".repeat(150)))).toHaveLength(VLOG_CAPTION_MAX);
});
