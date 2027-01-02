import type { moments } from "@tokuly/api";
import { postSubject } from "@tokuly/core/engagement";
import { wherePath } from "@tokuly/core/map";
import { vlogWhen } from "@tokuly/core/moments";
import { useEvent } from "expo";
import { type Href, router, useLocalSearchParams, useNavigation } from "expo-router";
import { VideoView } from "expo-video";
import { MapPin, Play } from "lucide-react-native";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Button } from "#/components/button";
import { UserFace, UserName, useNameOf } from "#/components/identity";
import { NotRead, Page } from "#/components/page";
import { SCRIM_FADE, Scrim } from "#/components/scrim";
import { useShownFilm } from "#/components/shown-film";
import { ViewerFailed } from "#/components/viewer-failed";
import { ActionTiles } from "#/features/engagement/action-tiles";
import { usePostActions } from "#/features/engagement/post-actions";
import { ReactionBar } from "#/features/engagement/reactions";
import { useLayout, useUprightClip } from "#/lib/layout";
import { useTheme } from "#/lib/theme";
import { useVlog, vlogSource } from "./data";
import { VlogStamp } from "./stamp";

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

  const onward = (
    <Button variant="secondary" onPress={() => router.replace("/vlog")}>
      {t("vlog.title")}
    </Button>
  );
  if (!vlog)
    return (
      <Page testID="vlog-detail">
        <NotRead testID="vlog-detail-failed" query={query} namespace="moments" gone={onward} />
      </Page>
    );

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
        <Clip vlog={vlog} source={source} />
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
          <MapPin size={20} color={colors["word-brand"]} />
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

/** The clip on a loop; a tap stops it and starts it again. One that does not come says so in its place. */
function Clip({ vlog, source }: { vlog: moments.Vlog; source: string }) {
  const { t } = useTranslation(["moments", "media"]);
  const { player, ...film } = useShownFilm(source, {
    setup: (created) => {
      created.loop = true;
    },
  });
  const { isPlaying } = useEvent(player, "playingChange", { isPlaying: player.playing });
  const upright = useUprightClip();
  const across = Math.min(useLayout().width - 32, upright.maxWidth);
  return (
    <View
      style={upright}
      className="aspect-[3/4] w-full self-center overflow-hidden rounded-card bg-black"
    >
      <Pressable
        testID="vlog-clip"
        disabled={film.failed}
        accessibilityRole="button"
        accessibilityLabel={t(isPlaying ? "vlog.detail.pause" : "vlog.detail.play")}
        onPress={() => (player.playing ? player.pause() : player.play())}
        className="flex-1"
      >
        <VideoView
          player={player}
          style={{ width: "100%", height: "100%" }}
          nativeControls={false}
          contentFit="cover"
          pointerEvents="none"
        />
        <View
          pointerEvents="none"
          className="absolute inset-x-0 bottom-0 px-4 pb-3"
          style={{ paddingTop: SCRIM_FADE }}
        >
          <Scrim from="bottom" />
          <VlogStamp vlog={vlog} across={across} />
        </View>
        {!isPlaying && (
          <View className="absolute inset-0 items-center justify-center">
            <View className="rounded-full bg-black/55 p-4">
              <Play size={28} color="#ffffff" fill="#ffffff" />
            </View>
          </View>
        )}
      </Pressable>
      {film.failed && <ViewerFailed words={t("media:viewer.filmFailed")} read={film.read} />}
    </View>
  );
}
