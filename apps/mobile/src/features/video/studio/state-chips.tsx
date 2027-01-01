import { toMillis, video } from "@tokuly/api";
import { audienceOf, PUBLISHED_FOR } from "@tokuly/core/audience";
import { formatDate } from "@tokuly/core/format";
import { publishesWhenReady } from "@tokuly/core/video";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { AUDIENCE_ICONS } from "#/components/audience-field";
import { Chip } from "#/components/card";
import { useTheme } from "#/lib/theme";

const { ProcessingState, VideoStatus } = video;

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
  const { colors } = useTheme();
  const audience = audienceOf(PUBLISHED_FOR, summary.visibility);
  const AudienceIcon = AUDIENCE_ICONS[audience];
  return (
    <View testID="video-state" className="flex-row flex-wrap items-center gap-1.5">
      {summary.processing === ProcessingState.PROCESSING && (
        <Chip tone="brandSoft" others={[t("studio.state.processing"), t("media:check.short")]}>
          {t(checking ? "media:check.short" : "studio.state.processing")}
        </Chip>
      )}
      {summary.processing === ProcessingState.FAILED && (
        <Chip tone="danger">{t("studio.state.failed")}</Chip>
      )}
      {summary.status === VideoStatus.DRAFT && <Chip>{t("studio.state.draft")}</Chip>}
      {summary.status === VideoStatus.SCHEDULED && (
        <Chip tone="sun">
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
        <Chip icon={<AudienceIcon size={14} color={colors["ink-soft"]} />}>
          {t(`audience:who.${audience}.label`)}
        </Chip>
      )}
    </View>
  );
}
