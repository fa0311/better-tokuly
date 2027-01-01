import type { video } from "@tokuly/api";
import { initialSubtitleTrack, subtitleTrackIn } from "@tokuly/core/video";
import { useEventListener } from "expo";
import type { VideoPlayer } from "expo-video";
import { Captions, CaptionsOff, Check } from "lucide-react-native";
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { ActionSheet } from "#/components/action-sheet";
import { IconButton } from "#/components/icon-button";
import { mediaUrl } from "#/lib/config";
import { useTheme } from "#/lib/theme";
import { readKept, writeKept } from "#/platform/kept";

/** The language chosen last on this device (`"off"`: none), as the web keeps it per browser. */
const KEPT_CHOICE = "video-captions";

/**
 * The address a video plays from: its streams with the subtitles listed in
 * them when it has any, so that the platform's player shows them wherever it
 * shows the picture. It stays the same while the file does: subtitles that
 * are added or removed meanwhile do not start the video over, they are there
 * the next time it is opened.
 */
export function useStreams(item: video.Video): string | undefined {
  const file = item.playback?.hlsUrl || item.playback?.mp4Url;
  const [playing, setPlaying] = useState({ file, address: item.captionedHlsUrl || file });
  if (playing.file === file) return mediaUrl(playing.address);
  const next = { file, address: item.captionedHlsUrl || file };
  setPlaying(next);
  return mediaUrl(next.address);
}

/**
 * Which of a video's subtitles the player shows. It opens with the language
 * chosen last on this device, else as `initialSubtitleTrack` says; what the
 * viewer then picks, in the player's own menu or with `select` (`null`: off),
 * is remembered for the next video.
 */
export function useCaptions(player: VideoPlayer, subtitles: readonly video.SubtitleTrack[]) {
  const { i18n } = useTranslation();
  const [trackId, setTrackId] = useState<string | null>(null);
  /** What this hook last asked for or heard; `undefined` until the player opened with a track. */
  const current = useRef<string | null | undefined>(undefined);
  const note = (id: string | null) => {
    current.current = id;
    setTrackId(id);
  };
  const show = (id: string | null) => {
    const track = subtitles.find((entry) => entry.id === id);
    note(track?.id ?? null);
    player.subtitleTrack =
      (track && subtitleTrackIn(player.availableSubtitleTracks, track.language)) ?? null;
  };
  const remember = (id: string | null) =>
    writeKept(
      KEPT_CHOICE,
      id ? (subtitles.find((entry) => entry.id === id)?.language ?? "") : "off",
    );

  useEventListener(player, "availableSubtitleTracksChange", ({ availableSubtitleTracks }) => {
    current.current = undefined;
    if (availableSubtitleTracks.length === 0) return;
    void readKept(KEPT_CHOICE).then((chosen) => {
      if (current.current !== undefined) return;
      try {
        show(initialSubtitleTrack(subtitles, chosen, i18n.language));
      } catch {
        // The player was released meanwhile.
      }
    });
  });
  useEventListener(player, "subtitleTrackChange", ({ subtitleTrack }) => {
    // Before it opened with a track, and while it loads, "none" is nobody's choice.
    if (current.current === undefined || player.status !== "readyToPlay") return;
    const id = subtitleTrack
      ? (subtitleTrackIn(subtitles, subtitleTrack.language)?.id ?? null)
      : null;
    if (id === current.current) return;
    note(id);
    remember(id);
  });

  const select = (id: string | null) => {
    show(id);
    remember(id);
  };
  return { trackId, select };
}

/**
 * The captions control for a player without the platform's own controls,
 * whose menu it stands in for: a sheet of the video's tracks and オフ, the one
 * on ticked. Not there for a video without subtitles.
 */
export function CaptionsButton({
  subtitles,
  trackId,
  onSelect,
}: {
  subtitles: readonly video.SubtitleTrack[];
  trackId: string | null;
  onSelect(id: string | null): void;
}) {
  const { t } = useTranslation("video");
  const { colors } = useTheme();
  const [open, setOpen] = useState(false);
  if (subtitles.length === 0) return null;
  const tick = (on: boolean) =>
    on ? <Check size={18} color={colors["word-brand"]} /> : <View className="size-[18px]" />;
  return (
    <>
      <IconButton
        testID="player-captions-button"
        look="glass"
        icon={
          trackId ? (
            <Captions size={18} color="#ffffff" />
          ) : (
            <CaptionsOff size={18} color="#ffffff" />
          )
        }
        label={trackId ? t("player.captionsOff") : t("player.captionsOn")}
        onPress={() => setOpen(true)}
      />
      <ActionSheet
        visible={open}
        title={t("player.captions")}
        onClose={() => setOpen(false)}
        actions={[
          {
            key: "off",
            label: t("player.off"),
            icon: tick(trackId === null),
            onPress: () => onSelect(null),
          },
          ...subtitles.map((track) => ({
            key: track.id,
            label: track.label || track.language,
            icon: tick(track.id === trackId),
            onPress: () => onSelect(track.id),
          })),
        ]}
      />
    </>
  );
}
