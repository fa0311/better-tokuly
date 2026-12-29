import { create, shorts } from "@tokuly/api";
import { expect, it, vi } from "vitest";
import { StayReports, stayReport } from "./stay-reports";

const { FOR_YOU } = shorts.PlaybackSource;
const short = (id: string, isOwner = false) =>
  create(shorts.ShortSchema, { id, viewer: { isOwner } });
const seen = { watchedMs: 1_200, completions: 0 };

it("sends the stays of one moment together, each with the client of who watched", async () => {
  const one = { reportPlayback: vi.fn(async () => ({}) as never) };
  const other = { reportPlayback: vi.fn(async () => ({}) as never) };
  const stays = new StayReports();
  stays.add(one, stayReport(short("a"), FOR_YOU, seen));
  stays.add(one, stayReport(short("b"), FOR_YOU, { watchedMs: 300, completions: 1 }));
  stays.add(other, stayReport(short("c"), FOR_YOU, seen));
  await Promise.resolve();
  const sent = (feed: typeof one) =>
    (feed.reportPlayback.mock.calls as unknown as [{ reports: shorts.PlaybackReport[] }][]).map(
      ([{ reports }]) => reports.map(({ shortId, watchedMs }) => [shortId, watchedMs]),
    );
  expect(sent(one)).toEqual([
    [
      ["a", 1_200n],
      ["b", 300n],
    ],
  ]);
  expect(sent(other)).toEqual([[["c", 1_200n]]]);
});

it("has nothing to say of a short nobody watched, or its maker did", () => {
  expect(stayReport(short("a"), FOR_YOU, { watchedMs: 0, completions: 0 })).toBeUndefined();
  expect(stayReport(short("a", true), FOR_YOU, seen)).toBeUndefined();
});

it("lets a lost report go, and sends at most fifty in one call", async () => {
  const reportPlayback = vi.fn(async () => {
    throw new Error("away");
  });
  const feed = { reportPlayback };
  const stays = new StayReports();
  for (let n = 0; n < 60; n++) stays.add(feed, stayReport(short(`${n}`), FOR_YOU, seen));
  await vi.waitFor(() => expect(reportPlayback).toHaveBeenCalledTimes(2));
});
