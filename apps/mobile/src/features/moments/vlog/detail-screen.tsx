import { useQueryClient } from "@tanstack/react-query";
import { ConnectError, common, moments } from "@tokuly/api";
import { momentDayLabel, vlogsChanged } from "@tokuly/core/moments";
import { useEvent } from "expo";
import { router, useLocalSearchParams, useNavigation } from "expo-router";
import { useVideoPlayer, VideoView } from "expo-video";
import { Flag, MapPin, MessageCircle, Play, Trash2 } from "lucide-react-native";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Linking, Platform, Pressable, Text, View } from "react-native";
import { Button } from "#/components/button";
import { confirm } from "#/components/confirm";
import { nameOf, UserFace, UserName } from "#/components/identity";
import { EmptyState, LoadFailed, Page, Spinner } from "#/components/page";
import { toast } from "#/components/toast";
import { CommentsSheet } from "#/features/comments/sheet";
import { ReportSheet } from "#/features/engagement/report-sheet";
import { asAccount } from "#/features/session/as-account";
import { errorMessage, notThere } from "#/lib/errors";
import { useTheme } from "#/lib/theme";
import { useVlog, vlogSource, vlogTime } from "./data";

const AUDIENCE_KEYS = {
  [moments.VlogAudience.UNSPECIFIED]: undefined,
  [moments.VlogAudience.FRIENDS]: "vlog.review.audienceFriends",
  [moments.VlogAudience.CLOSE_FRIENDS]: "vlog.review.audienceCloseFriends",
  [moments.VlogAudience.CIRCLE]: "vlog.review.circle",
} as const;

/**
 * One vlog: the clip on a loop, who filmed it and when, the word with it,
 * its replies, and what the viewer may do (report a friend's, delete one's own).
 */
export function VlogDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t, i18n } = useTranslation("moments");
  const { colors } = useTheme();
  const navigation = useNavigation();
  const queryClient = useQueryClient();
  const [reporting, setReporting] = useState(false);
  const [commenting, setCommenting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const query = useVlog(id);
  const vlog = query.data;
  const name = nameOf({ user: vlog?.author });
  const title = !vlog
    ? t("vlog.title")
    : vlog.mine
      ? t("vlog.detail.mineTitle")
      : name
        ? t("vlog.detail.title", { name })
        : t("vlog.title");

  useEffect(() => {
    navigation.setOptions({ title });
  }, [navigation, title]);

  const leave = () => (router.canGoBack() ? router.back() : router.replace("/vlog"));

  if (query.isPending && !vlog)
    return (
      <Page testID="vlog-detail">
        <Spinner />
      </Page>
    );
  if (!vlog) {
    if (query.isError && !notThere(query.error))
      return (
        <Page testID="vlog-detail">
          <LoadFailed
            testID="vlog-detail-failed"
            error={query.error}
            retry={() => void query.refetch()}
          />
        </Page>
      );
    return (
      <Page testID="vlog-detail">
        <View testID="vlog-gone">
          <EmptyState emoji="🫥" title={t("vlog.detail.gone")} body={t("vlog.detail.goneBody")} />
        </View>
        <Button variant="secondary" onPress={() => router.replace("/vlog")}>
          {t("vlog.open")}
        </Button>
      </Page>
    );
  }

  const remove = () =>
    void confirm({
      title: t("vlog.detail.deleteTitle"),
      description: t("vlog.detail.deleteBody"),
      confirmLabel: t("vlog.detail.delete"),
      cancelLabel: t("vlog.detail.cancel"),
      danger: true,
      onConfirm: async () => {
        setDeleting(true);
        try {
          const done = await asAccount((account) =>
            account.api.service(moments.VlogService).deleteVlog({ vlogId: vlog.id }),
          );
          if (!done) return;
          toast.success(t("vlog.detail.deleted"));
          leave();
          vlogsChanged(queryClient, vlog.id);
        } catch (error) {
          toast.error(t("vlog.detail.deleteFailed"), { description: errorMessage(error) });
        } finally {
          setDeleting(false);
        }
      },
    });

  const source = vlogSource(vlog);
  const location = vlog.location;
  const audienceKey = AUDIENCE_KEYS[vlog.audience];

  return (
    <Page testID="vlog-detail" refresh={() => query.refetch()}>
      <View className="flex-row items-center gap-3">
        <UserFace user={vlog.author} />
        <View className="min-w-0 flex-1 gap-0.5">
          {vlog.author ? (
            <UserName user={vlog.author} />
          ) : (
            <Text numberOfLines={1} className="font-black text-ink">
              {t("vlog.someone")}
            </Text>
          )}
          <Text className="text-xs text-ink-soft">
            {momentDayLabel(vlog.date, i18n.language)} {vlogTime(vlog, i18n.language)}
            {vlog.mine && audienceKey ? ` · ${t(audienceKey)}` : ""}
          </Text>
        </View>
      </View>

      {source ? (
        <Clip source={source} />
      ) : (
        <View className="aspect-[3/4] w-full items-center justify-center rounded-card bg-surface">
          <Text className="text-sm text-ink-soft">{t("vlog.detail.unavailable")}</Text>
        </View>
      )}

      {vlog.caption ? (
        <Text testID="vlog-detail-caption" className="text-base leading-6 text-ink">
          {vlog.caption}
        </Text>
      ) : null}

      {location && (
        <Pressable
          testID="vlog-detail-place"
          accessibilityRole="button"
          onPress={() => {
            const { lat, lng } = location;
            const url =
              Platform.OS === "android"
                ? `geo:${lat},${lng}?q=${lat},${lng}`
                : `https://maps.apple.com/?ll=${lat},${lng}`;
            void Linking.openURL(url).catch(() => {});
          }}
          className="flex-row items-center gap-3 rounded-card bg-surface p-4 active:bg-surface-2"
        >
          <MapPin size={20} color={colors.brand} />
          <Text className="flex-1 text-sm font-bold text-ink">{t("vlog.detail.place")}</Text>
        </Pressable>
      )}

      <Button
        testID="vlog-comments"
        variant="secondary"
        icon={<MessageCircle size={16} color={colors.ink} />}
        onPress={() => setCommenting(true)}
      >
        {t("vlog.detail.comments")}
      </Button>

      {vlog.mine ? (
        <Button
          testID="vlog-delete"
          variant="secondary"
          loading={deleting}
          icon={<Trash2 size={16} color={colors.danger} />}
          onPress={remove}
        >
          {t("vlog.detail.delete")}
        </Button>
      ) : (
        <Button
          testID="vlog-report"
          variant="secondary"
          icon={<Flag size={16} color={colors.ink} />}
          onPress={() => setReporting(true)}
        >
          {t("vlog.detail.report")}
        </Button>
      )}
      {/* In a sheet, as over a short: its field stays above the keyboard. */}
      <CommentsSheet
        subject={{ type: common.SubjectType.VLOG, id: vlog.id }}
        visible={commenting}
        onClose={() => setCommenting(false)}
      />
      <ReportSheet
        subject={reporting && !vlog.mine ? { type: common.SubjectType.VLOG, id: vlog.id } : null}
        onClose={() => setReporting(false)}
      />
    </Page>
  );
}

/** The clip on a loop; a tap stops it and starts it again. */
function Clip({ source }: { source: string }) {
  const { t } = useTranslation("moments");
  const player = useVideoPlayer(source, (created) => {
    created.loop = true;
    created.play();
  });
  const { isPlaying } = useEvent(player, "playingChange", { isPlaying: player.playing });
  return (
    <Pressable
      testID="vlog-clip"
      accessibilityRole="button"
      accessibilityLabel={t(isPlaying ? "vlog.detail.pause" : "vlog.detail.play")}
      onPress={() => (player.playing ? player.pause() : player.play())}
      className="aspect-[3/4] w-full overflow-hidden rounded-card bg-black"
    >
      <VideoView
        player={player}
        style={{ width: "100%", height: "100%" }}
        nativeControls={false}
        contentFit="cover"
        pointerEvents="none"
      />
      {!isPlaying && (
        <View className="absolute inset-0 items-center justify-center">
          <View className="rounded-full bg-black/55 p-4">
            <Play size={28} color="#ffffff" fill="#ffffff" />
          </View>
        </View>
      )}
    </Pressable>
  );
}
