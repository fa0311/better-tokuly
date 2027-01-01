import { useQueryClient } from "@tanstack/react-query";
import type { geo } from "@tokuly/api";
import type { Cover } from "@tokuly/core/happenings";
import type { MePart } from "@tokuly/core/map";
import { useIsFocused } from "expo-router";
import { ArrowUp, Ghost } from "lucide-react-native";
import { type RefObject, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, type ScrollViewInstance, Text, useWindowDimensions, View } from "react-native";
import { ScrollView } from "#/components/scroll-view";
import { ShortText } from "#/components/short-text";
import { Urgent } from "#/components/urgent";
import { useLayout } from "#/lib/layout";
import { sticker, useTheme } from "#/lib/theme";
import { openPermissionSettings } from "#/platform/permissions";
import { useActiveSos } from "./data";
import {
  confirmStop,
  sharesHere,
  turnOn,
  useSharing,
  useSharingState,
  useUndeliveredBody,
} from "./sharing";
import { FriendSos, MySos } from "./sos";
import { StatusPill } from "./status-pill";
import { TripStatus } from "./trips";
import { UnreadStatus } from "./unread-status";

/** The room the line has whatever is in it: three lines of text and what is around them. */
export function useStatusRoom(): number {
  const { fontScale } = useWindowDimensions();
  return 8 + Math.ceil(52 * fontScale);
}

/**
 * What is going on right now, as the web's, in one line that scrolls sideways: an SOS first, always,
 * mine and then friends' in the order they started, then why my own pin is missing or that friends still
 * see where this device was, what of the map was not read, ghost mode, and the trips that concern me. The line
 * has its room whether or not anything is in it, so an SOS moves nothing and nothing moves it. The notice of
 * sharing is known here without any read, so it is there at once, and what is read comes after it: nothing but
 * an SOS pushes its button aside. Last is what comes and goes by itself and moves nothing there: that positions
 * do not get through, and what was posted today since.
 */
export function StatusLine({
  held,
  filled,
  arrived,
  onArrived,
  now,
  ghost,
  inRoom,
  onFriend,
  onPart,
  onTop,
  onCovers,
}: {
  /** What stands over it may still come in and move it: laid out, out of sight until then. */
  held: boolean;
  /** Is told whether anything is in it. */
  filled: RefObject<boolean>;
  /** How many posts of today wait to come in over it (`useDayRowOver`); a press shows them. */
  arrived: number;
  onArrived(): void;
  now: number;
  /** What ghost mode hides, and from whom; `null` while it is off. */
  ghost: string | null;
  /** A card's pin comes to be right under the line: what is higher than its room waits. */
  inRoom: boolean;
  onFriend(sos: geo.Sos): void;
  onPart(part: MePart): void;
  /** Where the line begins: what the map shows beside a sheet stays below its room. */
  onTop(y: number): void;
  /** What of the map lies under what is in it, in the column it stands in; `null` while it is empty. */
  onCovers(covers: Cover | null): void;
}) {
  const { t } = useTranslation("map");
  const { colors } = useTheme();
  // Unread is quiet: `UnreadStatus` says it in this line.
  const { data: sos } = useActiveSos();
  const focused = useIsFocused();
  const stopOwed = useSharing((state) => state.stopOwed);
  const undelivered = useSharingState() === "undelivered" && !stopOwed;
  const height = useStatusRoom();
  const { width: screen } = useLayout();
  // Beside the round buttons, with the next one peeking in.
  const box = { width: Math.min(screen - 104, 420), height };
  const line = useRef<ScrollViewInstance>(null);
  // One that starts is seen, wherever the line was scrolled to.
  const running = [sos?.mine, ...(sos?.friends ?? [])].map((each) => each?.id ?? "").join("");
  useEffect(() => {
    if (running) line.current?.scrollTo({ x: 0, animated: false });
  }, [running]);
  const [at, setAt] = useState<{ x: number; y: number; width: number } | null>(null);
  const [inside, setInside] = useState({ width: 0, height: 0 });
  useEffect(() => {
    onCovers(
      at && inside.width > 0
        ? {
            top: at.y,
            right: at.x + Math.min(at.width, inside.width),
            bottom: at.y + inside.height,
          }
        : null,
    );
  }, [at, inside, onCovers]);
  const sharing = (!inRoom || undelivered) && (
    <SharingStatus width={box.width} onDetails={() => onPart("sharing")} />
  );
  return (
    <View
      testID="map-status"
      pointerEvents={held ? "none" : "box-none"}
      accessibilityElementsHidden={held}
      importantForAccessibility={held ? "no-hide-descendants" : "auto"}
      onLayout={({ nativeEvent: { layout } }) => {
        onTop(layout.y);
        setAt(layout);
      }}
      style={{ minHeight: height + 4, opacity: held ? 0 : 1 }}
    >
      {/* What has to be pressed now is under no toast. */}
      <Urgent on={focused && (running !== "" || stopOwed)} pointerEvents="box-none">
        <ScrollView
          ref={line}
          testID="map-status-line"
          horizontal
          showsHorizontalScrollIndicator={false}
          // As wide as what is in it, so that the map beside it is free: Android does not scroll a
          // scroller whose own surface lets touches through.
          className="max-w-full grow-0 self-start"
          contentContainerClassName="items-start gap-2 pb-1"
          onContentSizeChange={(width, height) => {
            filled.current = width > 0;
            setInside({ width, height });
          }}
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
          {!undelivered && sharing}
          <UnreadStatus />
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
          {undelivered && sharing}
          {arrived > 0 && (
            <StatusPill
              testID="map-day-arrived"
              leads={false}
              icon={<ArrowUp size={16} color={colors.ink} />}
              label={t("stories.arrived", { count: arrived })}
              onPress={onArrived}
            />
          )}
        </ScrollView>
      </Urgent>
    </View>
  );
}

/**
 * Says why my own pin is missing, with the one thing to do about it, which its button does at once,
 * as on the web; a tap beside it opens my own sheet, which says more. The sheet also opens where
 * sharing, once on, ends with the app closed: it offers to go on. That positions do not get through
 * comes and goes with the connection: it is as high as the room of the line, so that nothing on the
 * map's top moves for it.
 */
function SharingStatus({ width, onDetails }: { width: number; onDetails(): void }) {
  const { t } = useTranslation(["map", "mobile"]);
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const state = useSharingState();
  const stopOwed = useSharing((s) => s.stopOwed);
  const undelivered = useUndeliveredBody();
  const room = useStatusRoom();
  if (state === "loading" || (!stopOwed && (state === "sharing" || state === "starting")))
    return null;
  const start = async () => {
    await turnOn(queryClient);
    const now = useSharing.getState();
    if (sharesHere(now) && !now.access?.background) onDetails();
  };
  const key = stopOwed ? "stopFailed" : state;
  const notice = {
    stopFailed: {
      icon: "⚠️",
      title: t("sharing.stopFailed.title"),
      body: t("sharing.stopFailed.body"),
      action: { label: t("sharing.tellAgain"), act: confirmStop },
    },
    needsConsent: {
      icon: "📍",
      title: t("sharing.needsConsent.title"),
      body: t("sharing.needsConsent.body"),
      action: { label: t("sharing.turnOn"), act: start },
    },
    stopped: {
      icon: "⏸️",
      title: t("sharing.stopped.title"),
      body: t("sharing.stopped.body"),
      action: { label: t("sharing.resume"), act: start },
    },
    blocked: {
      icon: "🚫",
      title: t("mobile:sharing.blocked.title"),
      body: t("mobile:sharing.blocked.body"),
      action: { label: t("mobile:sharing.openSettings"), act: openPermissionSettings },
    },
    servicesOff: {
      icon: "🚫",
      title: t("mobile:sharing.servicesOff.title"),
      body: t("mobile:sharing.servicesOff.body"),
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
  const { icon, title, body, action } = notice;
  const short = key === "undelivered";
  return (
    // Drawn by hand: how the sharing stands, over the map.
    <Pressable
      testID={`sharing-status-${key}`}
      // A screen reader finds the button in it, not one card that hides it.
      accessible={action === null}
      accessibilityRole="button"
      onPress={onDetails}
      className={`flex-row flex-wrap items-center gap-x-2 gap-y-1.5 rounded-control px-3 py-2 ${stopOwed ? "bg-danger" : "bg-surface/90"}`}
      style={[sticker(colors, "sm"), { width }, short && { height: room }]}
    >
      <Text className="text-lg">{icon}</Text>
      <View className="min-w-[130px] flex-1">
        <ShortText className={`text-sm font-black ${stopOwed ? "text-[#17122b]" : "text-ink"}`}>
          {title}
        </ShortText>
        <Text
          numberOfLines={short ? 2 : undefined}
          className={`text-xs font-bold ${stopOwed ? "text-[#17122b]" : "text-ink-soft"}`}
        >
          {body}
        </Text>
      </View>
      {action && (
        <Pressable
          testID="sharing-status-act"
          accessibilityRole="button"
          onPress={() => void action.act()}
          hitSlop={6}
          className="ml-auto min-h-9 justify-center rounded-full bg-lime px-3"
          style={sticker(colors, "sm")}
        >
          <Text className="text-xs font-black text-[#17122b]">{action.label}</Text>
        </Pressable>
      )}
    </Pressable>
  );
}
