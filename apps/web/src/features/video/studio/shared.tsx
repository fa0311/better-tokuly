import { toMillis, video } from "@tokuly/api";
import { audienceOf, PUBLISHED_FOR } from "@tokuly/core/audience";
import { publishesWhenReady } from "@tokuly/core/video";
import { CircleAlert, Clock3, Loader } from "lucide-react";
import type { ReactNode } from "react";
import { AUDIENCE_ICONS } from "#/components/audience-icons";
import { SteadyText } from "#/components/ui/steady-text";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";
import { useTakesLong } from "#/lib/withheld";

const { ProcessingState, VideoStatus } = video;

function Pill({
  tone,
  icon,
  children,
}: {
  tone: "good" | "warn" | "bad" | "plain" | "busy";
  icon?: ReactNode;
  children: ReactNode;
}) {
  const tones = {
    good: "bg-lime text-[#17122b]",
    warn: "bg-sun text-[#17122b]",
    bad: "bg-danger text-white",
    plain: "bg-surface-2 text-ink-soft",
    busy: "bg-brand-soft text-brand-strong",
  } as const;
  return (
    <span
      className={cn(
        "inline-flex h-6 shrink-0 items-center gap-1 rounded-full px-2.5 text-xs font-black [&>svg]:size-3.5",
        tones[tone],
      )}
    >
      {icon}
      {children}
    </span>
  );
}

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
        <Pill tone="busy" icon={<Loader className="animate-spin" />}>
          <SteadyText others={[t("studio.state.processing"), t("media:check.short")]}>
            {checking ? t("media:check.short") : t("studio.state.processing")}
          </SteadyText>
        </Pill>
      )}
      {summary.processing === ProcessingState.FAILED && (
        <Pill tone="bad" icon={<CircleAlert />}>
          {t("studio.state.failed")}
        </Pill>
      )}
      {summary.status === VideoStatus.DRAFT && <Pill tone="plain">{t("studio.state.draft")}</Pill>}
      {summary.status === VideoStatus.SCHEDULED && (
        <Pill tone="warn" icon={<Clock3 />}>
          {publishesWhenReady(summary)
            ? t("studio.state.whenReady")
            : summary.scheduledAt
              ? t("studio.state.scheduledAt", {
                  date: new Date(toMillis(summary.scheduledAt)).toLocaleString(i18n.language, {
                    month: "numeric",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  }),
                })
              : t("studio.state.scheduled")}
        </Pill>
      )}
      {summary.status === VideoStatus.PUBLISHED && (
        <Pill tone="good">{t("studio.state.published")}</Pill>
      )}
      {summary.status !== VideoStatus.DRAFT && (
        <Pill tone="plain" icon={<VisibilityIcon />}>
          {t(`audience:who.${audience}.label`)}
        </Pill>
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
      <ProgressBar value={checking ? undefined : progress} label={title} />
    </>
  );
}

/** A bar of 0..100; without a value it breathes: something goes on, and nobody knows how long. */
export function ProgressBar({ value, label }: { value: number | undefined; label: string }) {
  return (
    <div
      className="mt-3 h-3 overflow-hidden rounded-full border-2 border-ink bg-surface-3"
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value === undefined ? undefined : Math.round(value)}
    >
      <div
        className={cn(
          "h-full bg-lime transition-[width] duration-300",
          value === undefined && "animate-pulse",
        )}
        style={{ width: `${Math.max(4, value ?? 100)}%` }}
      />
    </div>
  );
}

/** A titled block of a studio form. */
export function FormSection({
  title,
  lead,
  children,
  className,
}: {
  title: string;
  lead?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("sticker rounded-card bg-surface p-4 sm:p-5", className)}>
      <h2 className="text-lg font-black">{title}</h2>
      {lead && <p className="mt-0.5 text-sm leading-relaxed text-ink-soft">{lead}</p>}
      <div className="mt-4 flex flex-col gap-4">{children}</div>
    </section>
  );
}
