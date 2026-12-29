import type { moments } from "@tokuly/api";
import { vlogTime } from "@tokuly/core/moments";
import { useEventListener } from "expo";
import { useVideoPlayer, VideoView } from "expo-video";
import { X } from "lucide-react-native";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { FullScreenModal, useScreenInsets } from "#/components/full-screen-modal";
import { useNameOf } from "#/components/identity";
import { Scrim } from "#/components/scrim";
import { SystemBars } from "#/components/system-bars";
import { vlogSource } from "./data";

/** Vlogs one after the other, full screen: a tap skips to the next, the last one closes. */
export function VlogPlayer({
  vlogs,
  label,
  onClose,
}: {
  /** What plays, as it was when it was started: a vlog that comes or goes meanwhile moves nothing. */
  vlogs: moments.Vlog[];
  /** What plays, for assistive technology. */
  label: string;
  onClose(): void;
}) {
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation("moments");
  const insets = useScreenInsets();
  const playable = vlogs.filter((vlog) => vlogSource(vlog));
  const [index, setIndex] = useState(0);
  const current = playable[index];
  const source = current ? vlogSource(current) : undefined;
  // It is made with the first of them: a player with nothing in it says at once that it has ended.
  const [first] = useState(source);
  const player = useVideoPlayer(first ?? null, (created) => {
    created.loop = false;
    created.play();
  });

  useEffect(() => {
    if (!source || index === 0) return;
    void player.replaceAsync({ uri: source }).then(() => player.play());
  }, [player, source, index]);

  const next = () => (index + 1 < playable.length ? setIndex(index + 1) : onClose());
  useEventListener(player, "playToEnd", next);

  useEffect(() => {
    if (playable.length === 0) onClose();
  }, [playable.length, onClose]);

  return (
    <FullScreenModal visible animation="fade" onClose={onClose}>
      <Pressable
        testID="vlog-day-player"
        accessibilityRole="button"
        accessibilityLabel={label}
        onPress={next}
        className="flex-1 bg-black"
      >
        <SystemBars on="dark" />
        <VideoView
          player={player}
          style={{ flex: 1 }}
          nativeControls={false}
          contentFit="contain"
          pointerEvents="none"
        />
        {/* Drawn by hand: over the film, whose colours are its own. */}
        <View
          className="absolute inset-x-0 top-0 flex-row items-center gap-3 px-4 pb-8"
          style={{ paddingTop: insets.top + 8 }}
        >
          <Scrim from="top" />
          <View className="min-w-0 flex-1">
            <Text className="text-sm font-black text-white">
              {current ? vlogTime(current, i18n.language) : ""}
              {"  "}
              {t("vlog.playing", { current: index + 1, total: playable.length })}
            </Text>
            {current && !current.mine ? (
              <Text numberOfLines={1} className="text-sm font-bold text-white">
                {nameOf({ user: current.author }) || t("vlog.someone")}
              </Text>
            ) : null}
            {current?.caption ? (
              <Text numberOfLines={2} className="text-sm text-white">
                {current.caption}
              </Text>
            ) : null}
          </View>
          <Pressable
            testID="vlog-day-player-close"
            accessibilityRole="button"
            accessibilityLabel={t("vlog.close")}
            onPress={onClose}
            hitSlop={8}
            className="rounded-full bg-black/60 p-2"
          >
            <X color="#ffffff" size={22} />
          </Pressable>
        </View>
      </Pressable>
    </FullScreenModal>
  );
}
