import type { moments } from "@tokuly/api";
import { postSubject } from "@tokuly/core/engagement";
import { wherePath } from "@tokuly/core/map";
import { vlogWhen } from "@tokuly/core/moments";
import { useEvent } from "expo";
import { type Href, router, useLocalSearchParams, useNavigation } from "expo-router";
import { useVideoPlayer, VideoView } from "expo-video";
import { MapPin, Play } from "lucide-react-native";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Button } from "#/components/button";
import { UserFace, UserName, useNameOf } from "#/components/identity";
import { EmptyState, LoadFailed, Page, Spinner } from "#/components/page";
import { ActionTiles } from "#/features/engagement/action-tiles";
import { usePostActions } from "#/features/engagement/post-actions";
import { ReactionBar } from "#/features/engagement/reactions";
import { notThere } from "#/lib/errors";
import { useUprightClip } from "#/lib/layout";
import { useTheme } from "#/lib/theme";
import { useVlog, vlogSource } from "./data";

/**
 * One vlog: the clip on a loop, who filmed it and when, the word with it,
 * reacting to it, and what else can be done with it; as the web's.
 */
export function VlogDetailScreen() {
  const nameOf = useNameOf();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useTranslation("moments");
  const navigation = useNavigation();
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
          {t("vlog.title")}
        </Button>
      </Page>
    );
  }

  return (
    <Page testID="vlog-detail" refresh={() => query.refetch()}>
      <Vlog vlog={vlog} title={title} />
    </Page>
  );
}

function Vlog({ vlog, title }: { vlog: moments.Vlog; title: string }) {
  const { t, i18n } = useTranslation("moments");
  const { colors } = useTheme();
  const { id, where } = vlog;
  const { offers, runs, sheets } = usePostActions(
    {
      post: { kind: "vlog", id },
      author: vlog.author,
      title: vlog.caption,
      placeId: where?.placeId,
      whereId: where?.id,
    },
    "page",
  );
  const source = vlogSource(vlog);
  const upright = useUprightClip();

  return (
    <>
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
          <Text className="text-xs text-ink-soft">{vlogWhen(i18n, vlog)}</Text>
        </View>
      </View>

      {source ? (
        <Clip source={source} />
      ) : (
        <View
          style={upright}
          className="aspect-[3/4] w-full items-center justify-center self-center rounded-card bg-surface"
        >
          <Text className="text-sm text-ink-soft">{t("vlog.detail.unavailable")}</Text>
        </View>
      )}

      {vlog.caption ? (
        <Text testID="vlog-detail-caption" className="text-base leading-6 text-ink">
          {vlog.caption}
        </Text>
      ) : null}

      {where?.point && (
        <Pressable
          testID="vlog-detail-place"
          accessibilityRole="link"
          onPress={() =>
            router.push(wherePath({ placeId: where.placeId, location: where.point }) as Href)
          }
          className="flex-row items-center gap-3 rounded-card bg-surface p-4 active:bg-surface-2"
        >
          <MapPin size={20} color={colors.brand} />
          <Text className="flex-1 text-sm font-bold text-ink">{t("vlog.detail.place")}</Text>
        </Pressable>
      )}

      <View className="min-h-12">
        <ReactionBar subject={postSubject("vlog", id)} like={false} testID="vlog" />
      </View>
      <ActionTiles offers={offers} about={title} runs={runs} />
      {sheets}
    </>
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
      style={useUprightClip()}
      className="aspect-[3/4] w-full self-center overflow-hidden rounded-card bg-black"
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
