import { create, shorts } from "@tokuly/api";
import type { ClientSource } from "../query";
import type { Stay } from "./stay";

/** `ReportPlayback` takes at most this many reports per call. */
const REPORTS_A_CALL = 50;

/** What a stay on a short tells the server; nothing when nothing was watched, or by its own maker (it counts for nothing). */
export function stayReport(
  short: Pick<shorts.Short, "id" | "viewer">,
  source: shorts.PlaybackSource,
  { watchedMs, completions }: Stay,
): shorts.PlaybackReport | undefined {
  if (short.viewer?.isOwner || (watchedMs <= 0 && completions === 0)) return;
  return create(shorts.PlaybackReportSchema, {
    shortId: short.id,
    source,
    watchedMs: BigInt(watchedMs),
    completions,
  });
}

type Feed = Pick<ReturnType<ClientSource<typeof shorts.ShortFeedService>>, "reportPlayback">;

/**
 * Hands finished stays to the server, each with the client of whoever watched. Stays that end in the same
 * moment (a fast swipe past several shorts) travel in one request.
 */
export class StayReports {
  private readonly waiting = new Map<Feed, shorts.PlaybackReport[]>();

  add(feed: Feed, report: shorts.PlaybackReport | undefined): void {
    if (!report) return;
    const reports = this.waiting.get(feed);
    if (reports) {
      reports.push(report);
      return;
    }
    this.waiting.set(feed, [report]);
    queueMicrotask(() => void this.send(feed));
  }

  private async send(feed: Feed): Promise<void> {
    const reports = this.waiting.get(feed) ?? [];
    this.waiting.delete(feed);
    for (let from = 0; from < reports.length; from += REPORTS_A_CALL) {
      // A lost report is a lost view, not something to bother the viewer with.
      await feed
        .reportPlayback({ reports: reports.slice(from, from + REPORTS_A_CALL) })
        .catch(() => {});
    }
  }
}
