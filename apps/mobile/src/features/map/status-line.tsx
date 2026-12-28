import { useIsFocused } from "expo-router";
import { Ghost } from "lucide-react-native";
import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, Text, useWindowDimensions, View } from "react-native";
import type { geo } from "@tokuly/api";
import type { MePart } from "@tokuly/core/map";
import { Urgent } from "#/components/toast";
import { useLayout } from "#/lib/layout";
import { sticker, useTheme } from "#/lib/theme";
import { useActiveSos } from "./data";
import { useSharing, useSharingState, useUndeliveredBody } from "./sharing";
import { FriendSos, MySos } from "./sos";
import { StatusPill } from "./status-pill";
import { TripStatus } from "./trips";

/** The room the line has whatever is in it: three lines of text and what is around them. */
export function useStatusRoom(): number {
  const { fontScale } = useWindowDimensions();
  return 8 + Math.ceil(52 * fontScale);
}

/**
 * What is going on right now, as the web's, in one line that scrolls sideways: an SOS first, always,
 * mine and then friends' in the order they started, then that friends still see where this device
 * was, ghost mode, the trips that concern me, and why my own pin is missing. The line has its room
 * whether or not anything is in it, so an SOS moves nothing and nothing moves it.
 */
export function StatusLine({
  now,
  ghost,
  inRoom,
  onFriend,
  onPart,
  onTop,
}: {
  now: number;
  /** What ghost mode hides, and from whom; `null` while it is off. */
  ghost: string | null;
  /** A card's pin comes to be right under the line: what is higher than its room waits. */
  inRoom: boolean;
  onFriend(sos: geo.Sos): void;
  onPart(part: MePart): void;
  /** Where the line begins: what the map shows beside a sheet stays below its room. */
  onTop(y: number): void;
}) {
  const { colors } = useTheme();
  const { data: sos } = useActiveSos();
  const focused = useIsFocused();
  const stopOwed = useSharing((state) => state.stopOwed);
  const undelivered = useSharingState() === "undelivered";
  const height = useStatusRoom();
  const { width: screen } = useLayout();
  // Beside the round buttons, with the next one peeking in.
  const box = { width: Math.min(screen - 104, 420), height };
  const line = useRef<ScrollView>(null);
  // One that starts is seen, wherever the line was scrolled to.
  const running = [sos?.mine, ...(sos?.friends ?? [])].map((each) => each?.id ?? "").join("");
  useEffect(() => {
    if (running) line.current?.scrollTo({ x: 0, animated: false });
  }, [running]);
  const sharing = (!inRoom || (undelivered && !stopOwed)) && (
    <SharingStatus width={box.width} onPress={() => onPart("sharing")} />
  );
  return (
    <View
      testID="map-status"
      pointerEvents="box-none"
      onLayout={({ nativeEvent: { layout } }) => onTop(layout.y)}
      style={{ minHeight: height + 4 }}
    >
      {/* What has to be pressed now is under no toast. */}
      <Urgent on={focused && (running !== "" || stopOwed)} pointerEvents="box-none">
        <ScrollView
          ref={line}
          horizontal
          showsHorizontalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          pointerEvents="box-none"
          className="grow-0"
          contentContainerClassName="items-start gap-2 pb-1"
        >
          {sos?.mine && (
            <View style={box}>
              <MySos sos={sos.mine} />
            </View>
          )}
          {sos?.friends.map((each) => (
            <View key={each.id} style={box}>
              <FriendSos sos={each} now={now} onPress={() => onFriend(each)} />
            </View>
          ))}
          {stopOwed && sharing}
          {ghost && (
            <StatusPill
              testID="ghost-status"
              strong
              icon={<Ghost size={16} color={colors.surface} />}
              label={ghost}
              onPress={() => onPart("ghost")}
            />
          )}
          <TripStatus now={now} onPress={() => onPart("trips")} />
          {!stopOwed && sharing}
        </ScrollView>
      </Urgent>
    </View>
  );
}

/**
 * The Web map's sharing notice, with native consent and permissions behind its action. That
 * positions do not get through comes and goes with the connection: it is as high as the room of the
 * line, so that nothing on the map's top moves for it, and my own sheet has the rest of its words.
 */
function SharingStatus({ width, onPress }: { width: number; onPress(): void }) {
  const { t } = useTranslation("map");
  const { t: mobile } = useTranslation("mobile");
  const { colors } = useTheme();
  const state = useSharingState();
  const stopOwed = useSharing((s) => s.stopOwed);
  const undelivered = useUndeliveredBody();
  const room = useStatusRoom();
  if (state === "loading" || (!stopOwed && (state === "sharing" || state === "starting")))
    return null;
  const key = stopOwed ? "stopFailed" : state;
  const notice = {
    stopFailed: {
      icon: "⚠️",
      title: t("sharing.stopFailed.title"),
      body: t("sharing.stopFailed.body"),
      action: t("sharing.tellAgain"),
    },
    needsConsent: {
      icon: "📍",
      title: t("sharing.needsPermission.title"),
      body: t("sharing.needsPermission.body"),
      action: t("sharing.turnOn"),
    },
    stopped: {
      icon: "⏸️",
      title: mobile("sharing.stopped.title"),
      body: mobile("sharing.stopped.body"),
      action: t("sharing.resume"),
    },
    blocked: {
      icon: "🚫",
      title: mobile("sharing.blocked.title"),
      body: mobile("sharing.blocked.body"),
      action: mobile("map.sharingTitle"),
    },
    servicesOff: {
      icon: "🚫",
      title: mobile("sharing.servicesOff.title"),
      body: mobile("sharing.servicesOff.body"),
      action: null,
    },
    undelivered: {
      icon: "📡",
      title: t("sharing.undelivered.title"),
      body: undelivered,
      action: null,
    },
    sharing: null,
    starting: null,
  }[key];
  if (!notice) return null;
  const short = key === "undelivered";
  return (
      <Pressable
        testID={`sharing-status-${key}`}
        accessibilityRole="button"
        onPress={onPress}
        className={`flex-row flex-wrap items-center gap-x-2 gap-y-1.5 rounded-control px-3 py-2 ${stopOwed ? "bg-danger" : "bg-surface/90"}`}
        style={[sticker(colors, "sm"), { width }, short && { height: room }]}
      >
        <Text className="text-lg">{notice.icon}</Text>
        <View className="min-w-[130px] flex-1">
          <Text className={`text-sm font-black ${stopOwed ? "text-white" : "text-ink"}`}>
            {notice.title}
          </Text>
          <Text
            numberOfLines={short ? 2 : undefined}
            className={`text-xs font-bold ${stopOwed ? "text-white" : "text-ink-soft"}`}
          >
            {notice.body}
          </Text>
        </View>
        {notice.action && (
          <View
            className="ml-auto min-h-9 justify-center rounded-full bg-lime px-3"
            style={sticker(colors, "sm")}
          >
            <Text className="text-xs font-black text-[#17122b]">{notice.action}</Text>
          </View>
        )}
      </Pressable>
  );
}
