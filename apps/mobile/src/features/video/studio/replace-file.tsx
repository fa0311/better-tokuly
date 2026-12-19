import { useMutation } from "@tanstack/react-query";
import { media, toMillis, video } from "@tokuly/api";
import { waitForAsset } from "@tokuly/core/media";
import { Camera, Film, RefreshCw } from "lucide-react-native";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Button } from "#/components/button";
import { confirm } from "#/components/confirm";
import { toast } from "#/components/toast";
import { useAddMedia } from "#/features/media/add-media";
import { useRecordingLimits } from "#/features/media/limits";
import { submitPost, usePosts } from "#/features/media/posts";
import { PostsBanner } from "#/features/media/posts-banner";
import { asAccount } from "#/features/session/as-account";
import { api } from "#/lib/api";
import { errorMessage } from "#/lib/errors";
import { useTheme } from "#/lib/theme";
import { videoClient } from "../data";

const { ProcessingState } = video;

/**
 * The studio's "replace the file", as on the web: a new file from the
 * library or the camera takes the place of the one the video plays, keeping
 * its link, text, comments and counts. The upload runs in the background
 * like any post (`PostsBanner`, here for this video only); the current file
 * plays until the new one is processed, then the server switches and the
 * owner hears of it (`video_updated`), which reads this video again.
 */
export function ReplaceFile({
  item,
  onStored,
}: {
  item: video.Video;
  onStored(updated: video.Video | undefined): void;
}) {
  const { t, i18n } = useTranslation("video");
  const { colors } = useTheme();
  const summary = item.summary as video.VideoSummary;
  const replacement = item.studio?.replacement;
  const limit = useRecordingLimits((limits) => limits[media.AssetPurpose.VIDEO]);
  // A new file for this video still on its way up.
  const uploading = usePosts((state) =>
    state.posts.some(
      (post) =>
        post.kind === "videoFile" &&
        post.videoFile?.videoId === summary.id &&
        post.status !== "done" &&
        post.status !== "failed",
    ),
  );

  const adder = useAddMedia({
    rules: { kinds: ["video"], max: 1, maxVideoSeconds: limit, tools: [] },
    onAdd: ([picked]) =>
      void confirm({
        title: t("studio.replace.confirmTitle"),
        description: t("studio.replace.confirmBody"),
        confirmLabel: t("studio.replace.confirm"),
        onConfirm: () =>
          void submitPost({ kind: "videoFile", videoFile: { videoId: summary.id } }, [picked]).then(
            () => toast.success(t("studio.replace.started")),
            (error: unknown) => toast.error(errorMessage(error, { namespace: "video" })),
          ),
      }),
  });

  const drop = useMutation({
    mutationFn: async () =>
      (await asAccount(() => videoClient().cancelVideoReplacement({ videoId: summary.id })))?.video,
    onSuccess: (updated) => {
      if (!updated) return;
      onStored(updated);
      toast.success(t("studio.replace.cancelled"));
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "video" })),
  });

  const replacedAt = item.replacedAt
    ? new Date(toMillis(item.replacedAt)).toLocaleDateString(i18n.language, {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : undefined;
  const timed = item.subtitles.length > 0 || item.chapters.length > 0;
  const failed = replacement?.processing === ProcessingState.FAILED;
  const pick = (
    <View className="flex-row flex-wrap gap-3">
      <Button
        testID="replace-pick"
        size="sm"
        variant="secondary"
        icon={<Film color={colors.ink} size={18} />}
        onPress={adder.openLibrary}
      >
        {failed ? t("studio.replace.retry") : t("studio.replace.action")}
      </Button>
      <Button
        testID="replace-record"
        size="sm"
        variant="secondary"
        icon={<Camera color={colors.ink} size={18} />}
        onPress={adder.openCamera}
      >
        {t("studio.replace.record")}
      </Button>
    </View>
  );

  return (
    <View testID="replace-file-section" className="gap-3">
      {adder.node}
      {replacedAt ? (
        <View testID="replaced-at" className="flex-row gap-1.5">
          <RefreshCw color={colors.ink} size={16} />
          <View className="flex-1">
            <Text className="text-sm font-bold text-ink">
              {t("studio.replace.replacedAt", { date: replacedAt })}
            </Text>
            {timed ? (
              <Text className="text-sm text-ink-soft">{t("studio.replace.subtitlesWarning")}</Text>
            ) : null}
          </View>
        </View>
      ) : null}

      <View className="-mx-3">
        <PostsBanner kind="videoFile" match={(post) => post.videoFile?.videoId === summary.id} />
      </View>

      {replacement ? (
        failed ? (
          <View
            testID="replace-failed"
            accessibilityRole="alert"
            className="gap-1 rounded-card bg-surface-2 p-3"
          >
            <Text className="font-black text-ink">😢 {t("studio.replace.failedTitle")}</Text>
            <Text className="text-sm text-ink-soft">
              {t(`studio.processing.reasons.${replacement.error || "PROCESSING_FAILED"}`, {
                defaultValue: t("studio.processing.reasons.PROCESSING_FAILED"),
              })}{" "}
              {t("studio.replace.failedLead")}
            </Text>
            <View className="mt-2 gap-2">
              {pick}
              <Button
                testID="replace-cancel"
                size="sm"
                variant="ghost"
                loading={drop.isPending}
                onPress={() => drop.mutate()}
              >
                {t("studio.replace.cancel")}
              </Button>
            </View>
          </View>
        ) : (
          <ReplacementProgress
            assetId={replacement.assetId}
            cancelling={drop.isPending}
            onCancel={() => drop.mutate()}
          />
        )
      ) : uploading ? null : (
        pick
      )}
    </View>
  );
}

/** The new file is being processed: how far, live, and a way to stop it. */
function ReplacementProgress({
  assetId,
  cancelling,
  onCancel,
}: {
  assetId: string;
  cancelling: boolean;
  onCancel(): void;
}) {
  const { t } = useTranslation("video");
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    const abort = new AbortController();
    const client = api();
    // The switch itself is pushed to the owner (`video_updated`); this only shows how far it is.
    waitForAsset(
      () => client.service(media.MediaService),
      assetId,
      (asset) => setProgress(asset.progress),
      abort.signal,
    ).catch(() => {});
    return () => abort.abort();
  }, [assetId]);
  return (
    <View testID="replace-processing" className="gap-1">
      <Text className="font-black text-ink">⏳ {t("studio.replace.processing")}</Text>
      <Text className="text-sm text-ink-soft">{t("studio.replace.processingLead")}</Text>
      <View
        accessibilityRole="progressbar"
        accessibilityLabel={t("studio.replace.processing")}
        accessibilityValue={{ min: 0, max: 100, now: progress }}
        className="mt-2 h-3 overflow-hidden rounded-full border-2 border-ink bg-surface-3"
      >
        <View className="h-full bg-lime" style={{ width: `${Math.max(4, progress)}%` }} />
      </View>
      <View className="mt-2 flex-row">
        <Button
          testID="replace-cancel"
          size="sm"
          variant="ghost"
          loading={cancelling}
          onPress={onCancel}
        >
          {t("studio.replace.cancel")}
        </Button>
      </View>
    </View>
  );
}
