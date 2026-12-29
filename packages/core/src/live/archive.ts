import { live } from "@tokuly/api";

const { ArchiveStatus } = live;

/** How far the archive of an ended stream is. */
export type ArchiveState = "none" | "preparing" | "failed" | "ready";

/**
 * How far a stream's archive is, for the viewer who read it: "ready" when its video
 * (`Stream.archive_video_id`) plays for them. What moves it on is pushed as `stream_updated`, so an open
 * page follows by itself (`LiveChats.apply`).
 */
export function archiveState({ archiveStatus }: Pick<live.Stream, "archiveStatus">): ArchiveState {
  switch (archiveStatus) {
    case ArchiveStatus.PENDING:
    case ArchiveStatus.PROCESSING:
      return "preparing";
    case ArchiveStatus.FAILED:
      return "failed";
    case ArchiveStatus.READY:
      return "ready";
    default:
      return "none";
  }
}

/** What is said of an archive that does not play (namespace `live`). */
export const ARCHIVE_NOTES = {
  none: "ended.noArchive",
  preparing: "archive.processing",
  failed: "archive.failed",
} as const satisfies Record<Exclude<ArchiveState, "ready">, string>;
