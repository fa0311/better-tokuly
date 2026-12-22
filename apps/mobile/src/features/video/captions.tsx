import { useQuery } from "@tanstack/react-query";
import type { video } from "@tokuly/api";
import {
  type CueNode,
  cuePlainText,
  cuesAt,
  initialSubtitleTrack,
  parseCues,
} from "@tokuly/core/video";
import { useEventListener } from "expo";
import type { VideoPlayer } from "expo-video";
import { Captions, CaptionsOff, Check } from "lucide-react-native";
import { type ReactNode, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, type TextStyle, View } from "react-native";
import { ActionSheet } from "#/components/action-sheet";
import { IconButton } from "#/components/icon-button";
import { mediaUrl } from "#/lib/config";
import { useTheme } from "#/lib/theme";
import { readKept, writeKept } from "#/platform/kept";

/** The language chosen last on this device (`"off"`: none), as the web keeps it per browser. */
const KEPT_CHOICE = "video-captions";
/** How often the player tells the time while captions are on, in seconds: a cue lasts a second or two. */
const CAPTION_TICK = 0.25;

/** The cues of a track, read once per file. A file that does not load leaves the video without captions. */
function useCues(track: video.SubtitleTrack | undefined) {
  return useQuery({
    queryKey: ["video", "subtitle-cues", track?.url ?? ""],
    queryFn: async () => {
      const response = await fetch(mediaUrl(track?.url) ?? "");
      if (!response.ok) throw new Error(`subtitles: ${response.status}`);
      return parseCues(await response.text());
    },
    enabled: Boolean(track?.url),
    staleTime: Number.POSITIVE_INFINITY,
    retry: 1,
  });
}

/**
 * The subtitles of a video in the app's player, as the web's: the track in
 * the language chosen last on this device, else the video's default track;
 * the cue of the moment in step with the picture. `select` changes the
 * track (`null`: off) and remembers its language for the next video.
 */
export function useCaptions(player: VideoPlayer, subtitles: readonly video.SubtitleTrack[]) {
  const [trackId, setTrackId] = useState<string | null | undefined>(undefined);
  const [time, setTime] = useState(0);
  useEffect(() => {
    let alive = true;
    void readKept(KEPT_CHOICE).then((wanted) => {
      if (alive)
        setTrackId((chosen) =>
          chosen === undefined ? initialSubtitleTrack(subtitles, wanted) : chosen,
        );
    });
    return () => {
      alive = false;
    };
  }, [subtitles]);
  const track = subtitles.find((candidate) => candidate.id === trackId);
  const cues = useCues(track);

  // Finer while captions are on; the screen's own pace again once they are off.
  const on = Boolean(track);
  useEffect(() => {
    if (!on) return;
    let before: number | undefined;
    try {
      before = player.timeUpdateEventInterval;
      player.timeUpdateEventInterval = Math.min(before || CAPTION_TICK, CAPTION_TICK);
    } catch {
      // A player already released: nothing to tell.
    }
    return () => {
      try {
        if (before !== undefined) player.timeUpdateEventInterval = before;
      } catch {
        // Released meanwhile.
      }
    };
  }, [player, on]);
  useEventListener(player, "timeUpdate", ({ currentTime }) => {
    if (track) setTime(currentTime);
  });

  const select = (id: string | null) => {
    setTrackId(id);
    writeKept(
      KEPT_CHOICE,
      id ? (subtitles.find((entry) => entry.id === id)?.language ?? "") : "off",
    );
  };
  const nodes = track && cues.data ? cuesAt(cues.data, time) : [];
  return { trackId: trackId ?? null, track, select, nodes };
}

/** The cue of the moment over the bottom of the picture; nothing while no cue is on. */
export function CaptionLayer({
  nodes,
  language,
  raised = false,
}: {
  nodes: CueNode[];
  language?: string;
  /** Above the native controls' bar while they show. */
  raised?: boolean;
}) {
  if (!cuePlainText(nodes).trim()) return null;
  // A reading sits over its base inside the line: the line is tall enough to hold both.
  const lineHeight = hasRuby(nodes) ? RUBY_LINE : undefined;
  return (
    <View
      pointerEvents="none"
      className={`absolute inset-x-0 items-center px-4 ${raised ? "bottom-[72px]" : "bottom-3"}`}
    >
      <Text
        testID="player-captions"
        accessibilityLanguage={language}
        className="max-w-[90%] rounded-lg bg-black/75 px-3 py-1 text-center text-base leading-snug font-bold text-white"
        style={lineHeight ? { lineHeight } : undefined}
      >
        <CueNodes nodes={nodes} />
      </Text>
    </View>
  );
}

/** The height of a caption line with a reading over it: the reading's line and the base's. */
const RUBY_LINE = 36;

function hasRuby(nodes: CueNode[]): boolean {
  return nodes.some(
    (node) => typeof node !== "string" && (node.tag === "ruby" || hasRuby(node.children)),
  );
}

const STYLE_OF: Partial<Record<string, TextStyle>> = {
  b: { fontWeight: "900" },
  i: { fontStyle: "italic" },
  u: { textDecorationLine: "underline" },
};

/** A cue's rich text drawn: only the elements the shared parser produces, never markup of the file. */
function CueNodes({ nodes }: { nodes: CueNode[] }): ReactNode {
  return nodes.map((node, index) => {
    if (typeof node === "string") return <Text key={index}>{node}</Text>;
    if (node.tag === "ruby") {
      // The reading over its base text, as `<ruby>` draws it.
      const base = node.children.filter((child) => typeof child === "string" || child.tag !== "rt");
      const readings = node.children.flatMap((child) =>
        typeof child !== "string" && child.tag === "rt" ? child.children : [],
      );
      return (
        <View key={index} className="items-center">
          <Text className="text-[10px] leading-3 font-bold text-white">
            <CueNodes nodes={readings} />
          </Text>
          <Text className="text-base leading-snug font-bold text-white">
            <CueNodes nodes={base} />
          </Text>
        </View>
      );
    }
    return (
      <Text key={index} style={STYLE_OF[node.tag]} accessibilityLanguage={node.lang}>
        <CueNodes nodes={node.children} />
      </Text>
    );
  });
}

/**
 * The captions control over the picture, as the web player's button and
 * menu: a sheet of the video's tracks and オフ, the one on ticked. Not there
 * for a video without subtitles.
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
    on ? <Check size={18} color={colors.brand} /> : <View className="size-[18px]" />;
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
