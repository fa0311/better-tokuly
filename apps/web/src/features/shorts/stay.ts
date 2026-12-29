import { toJsonString } from "@bufbuild/protobuf";
import { create, shorts } from "@tokuly/api";
import { StayReports } from "@tokuly/core/shorts";
import { callOnLeave } from "#/lib/leaving-call";

/** The stays on their way to the server (`StayReports` of `@tokuly/core/shorts`). */
export const stays = new StayReports();

/**
 * Sends a stay that ends because the page is going away (closed, reloaded, left for another site): an
 * ordinary request would be dropped with the page, so this one is marked to outlive it.
 */
export function reportOnLeave(report: shorts.PlaybackReport | undefined): void {
  if (!report) return;
  callOnLeave(
    "tokuly.shorts.v1.ShortFeedService/ReportPlayback",
    toJsonString(
      shorts.ReportPlaybackRequestSchema,
      create(shorts.ReportPlaybackRequestSchema, { reports: [report] }),
    ),
  );
}
