import { toMillis, video } from "@tokuly/api";
import { audienceOf, PUBLISHED_FOR } from "@tokuly/core/audience";
import { publishesWhenReady } from "@tokuly/core/video";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { SteadyText } from "#/components/steady-text";

const { ProcessingState, VideoStatus } = video;

const TONES = {
  good: { box: "bg-lime", text: "text-[#17122b]" },
  warn: { box: "bg-sun", text: "text-[#17122b]" },
  bad: { box: "bg-danger", text: "text-white" },
  plain: { box: "bg-surface-2", text: "text-ink-soft" },
  busy: { box: "bg-brand-soft", text: "text-brand-strong" },
} as const;

function Pill({
  tone,
  others = [],
  children,
}: {
  tone: keyof typeof TONES;
  /** What it may say next (`SteadyText`). */
  others?: string[];
  children: string;
}) {
  return (
    <View className={`h-6 justify-center rounded-full px-2.5 ${TONES[tone].box}`}>
      <SteadyText single others={others} className={`text-xs font-black ${TONES[tone].text}`}>
        {children}
      </SteadyText>
    </View>
  );
}

/**
 * Where a video stands, as the studio says it: still processing or failed,
 * then draft / scheduled / published, and — once it is not a draft — who can
 * see it. Every state is spelled out; the colour only backs it up.
 */
export function VideoStateChips({
  summary,
  checking = false,
}: {
  summary: video.VideoSummary;
  /** Its file is made and only being checked. */
  checking?: boolean;
}) {
  const { t, i18n } = useTranslation(["video", "media"]);
  return (
    <View testID="video-state" className="flex-row flex-wrap items-center gap-1.5">
      {summary.processing === ProcessingState.PROCESSING && (
        <Pill tone="busy" others={[t("studio.state.processing"), t("media:check.short")]}>
          {t(checking ? "media:check.short" : "studio.state.processing")}
        </Pill>
      )}
      {summary.processing === ProcessingState.FAILED && (
        <Pill tone="bad">{t("studio.state.failed")}</Pill>
      )}
      {summary.status === VideoStatus.DRAFT && <Pill tone="plain">{t("studio.state.draft")}</Pill>}
      {summary.status === VideoStatus.SCHEDULED && (
        <Pill tone="warn">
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
        <Pill tone="plain">
          {t(`audience:who.${audienceOf(PUBLISHED_FOR, summary.visibility)}.label`)}
        </Pill>
      )}
    </View>
  );
}
