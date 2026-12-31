import { toMillis, video } from "@tokuly/api";
import { audienceOf, PUBLISHED_FOR } from "@tokuly/core/audience";
import { formatDate } from "@tokuly/core/format";
import { publishesWhenReady } from "@tokuly/core/video";
import { CircleAlert, Clock3, Loader } from "lucide-react";
import { AUDIENCE_ICONS } from "#/components/audience-icons";
import { Chip } from "#/components/ui/card";
import { ProgressBar } from "#/components/ui/progress-bar";
import { SteadyText } from "#/components/ui/steady-text";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";
import { useTakesLong } from "#/lib/withheld";

const { ProcessingState, VideoStatus } = video;

/**
 * Where a video stands, as the studio says it: still processing or failed,
 * then draft / scheduled / published, and — once published — who can see it.
 * Every state is spelled out; the colour only backs it up.
 */
export function VideoStateChips({
  summary,
  checking = false,
  className,
}: {
  summary: video.VideoSummary;
  /** Its file is made and only being checked. */
  checking?: boolean;
  className?: string;
}) {
  const { t, i18n } = useTranslation(["video", "media"]);
  const audience = audienceOf(PUBLISHED_FOR, summary.visibility);
  const VisibilityIcon = AUDIENCE_ICONS[audience];
  return (
    <span
      className={cn("flex flex-wrap items-center gap-1.5", className)}
      data-testid="video-state"
    >
      {summary.processing === ProcessingState.PROCESSING && (
        <Chip
          tone="brandSoft"
          icon={<Loader className="animate-spin" />}
          others={[t("studio.state.processing"), t("media:check.short")]}
        >
          {checking ? t("media:check.short") : t("studio.state.processing")}
        </Chip>
      )}
      {summary.processing === ProcessingState.FAILED && (
        <Chip tone="danger" icon={<CircleAlert />}>
          {t("studio.state.failed")}
        </Chip>
      )}
      {summary.status === VideoStatus.DRAFT && <Chip>{t("studio.state.draft")}</Chip>}
      {summary.status === VideoStatus.SCHEDULED && (
        <Chip tone="sun" icon={<Clock3 />}>
          {publishesWhenReady(summary)
            ? t("studio.state.whenReady")
            : summary.scheduledAt
              ? t("studio.state.scheduledAt", {
                  date: formatDate(i18n.language, toMillis(summary.scheduledAt), "dayNumericTime"),
                })
              : t("studio.state.scheduled")}
        </Chip>
      )}
      {summary.status === VideoStatus.PUBLISHED && (
        <Chip tone="lime">{t("studio.state.published")}</Chip>
      )}
      {summary.status !== VideoStatus.DRAFT && (
        <Chip icon={<VisibilityIcon />}>{t(`audience:who.${audience}.label`)}</Chip>
      )}
    </span>
  );
}

/**
 * How a file on its way is doing: what happens now in the room of all it may say, and a bar that
 * fills while the file is made and only breathes while it is being checked.
 */
export function ProcessingProgress({
  title,
  lead,
  progress,
  checking,
}: {
  /** Said while the file is made. */
  title: string;
  lead: string;
  /** 0..100 of making the file. */
  progress: number;
  /** The file is made and is being looked at before others may see it. */
  checking: boolean;
}) {
  const { t } = useTranslation("media");
  const long = useTakesLong(checking);
  const titles = [title, t("check.title")];
  const leads = [lead, t("check.hidden"), t("check.leave")];
  return (
    <>
      <p className="font-black">
        <SteadyText others={titles}>{checking ? t("check.title") : title}</SteadyText>
      </p>
      <p className="mt-0.5 text-sm leading-relaxed text-ink-soft">
        <SteadyText others={leads}>
          {long ? t("check.leave") : checking ? t("check.hidden") : lead}
        </SteadyText>
      </p>
      <ProgressBar
        value={checking ? undefined : progress / 100}
        label={title}
        tone="lime"
        className="mt-3"
      />
    </>
  );
}
