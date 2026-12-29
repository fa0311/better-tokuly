import type { live } from "@tokuly/api";
import { ARCHIVE_NOTES, archiveState } from "@tokuly/core/live";
import { Film, PlayCircle } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "#/components/button";
import { WEB_URL } from "#/lib/config";
import { openInBrowser } from "#/lib/desktop";

/**
 * An ended stream's archive (`archive_status`, `archive_video_id`): being
 * prepared (its page follows by itself), failed, none (archiving was off or
 * nothing was recorded), or ready, when it opens on the web: the stream's
 * page plays it with the chat replayed beside it, and the video page is
 * where it is shared, edited or deleted.
 */
export function ArchivePanel({ stream }: { stream: live.Stream }) {
  const { t } = useTranslation("studio");
  const state = archiveState(stream);
  return (
    <section
      className="flex flex-col gap-3 rounded-card bg-surface p-4"
      data-testid="archive"
      data-status={state}
    >
      <h2 className="flex items-center gap-2 font-black">
        <Film className="size-5 text-brand" />
        {t("archive.title")}
      </h2>
      {state === "ready" ? (
        <>
          <p className="text-sm text-ink-soft">{t("archive.readyLead")}</p>
          <div className="flex flex-wrap gap-2">
            <Button
              icon={<PlayCircle />}
              onClick={() => void openInBrowser(`${WEB_URL}/live/${stream.summary?.shortId}`)}
            >
              {t("archive.watch")}
            </Button>
            <Button
              variant="secondary"
              onClick={() => void openInBrowser(`${WEB_URL}/watch/${stream.archiveVideoId}`)}
            >
              {t("live:archive.open")}
            </Button>
          </div>
        </>
      ) : (
        <p
          className={state === "failed" ? "text-sm font-bold text-danger" : "text-sm text-ink-soft"}
        >
          {state === "none" ? t("archive.none") : t(`live:${ARCHIVE_NOTES[state]}`)}
        </p>
      )}
    </section>
  );
}
