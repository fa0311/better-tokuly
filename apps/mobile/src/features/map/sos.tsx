import { useMutation, useQueryClient } from "@tanstack/react-query";
import { type common, type geo, identity, type social, toMillis } from "@tokuly/api";
import { compactAge } from "@tokuly/core/format";
import { mapKeys, SOS_HOLD_MS, SOS_TIMEOUT_MS, sosEnded, sosTold } from "@tokuly/core/map";
import { MAP_ANSWERS } from "@tokuly/core/map/answers";
import { useIsFocused } from "expo-router";
import { Siren } from "lucide-react-native";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import {
  AppState,
  type LayoutChangeEvent,
  Pressable,
  ScrollView,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { Button } from "#/components/button";
import { UserFace, useNameOf } from "#/components/identity";
import { Sheet } from "#/components/sheet";
import { TextField } from "#/components/text-field";
import { toast, Urgent } from "#/components/toast";
import { ActionMain } from "#/features/engagement/action-tiles";
import { useFriendActions } from "#/features/friends/actions";
import { useHaptics } from "#/features/settings/preferences";
import { errorMessage } from "#/lib/errors";
import { useLayout } from "#/lib/layout";
import { say } from "#/lib/say";
import { sticker, useTheme } from "#/lib/theme";
import { safetyClient, useActiveSos, useFriendName } from "./data";
import { useOverSheet } from "./map-sheet";
import { countTo, endCountdown, startCountdown, useCountdown } from "./sos-store";

/**
 * The SOS button: held, it opens the countdown (`SosCountdown`), which can
 * still be taken back. A finger that trembles on it keeps holding it. A screen
 * reader's double tap opens the countdown too.
 */
function SosHold() {
  const { t } = useTranslation("map");
  const { colors } = useTheme();
  const vibrate = useHaptics();
  const held = useSharedValue(0);
  const bar = useAnimatedStyle(() => ({ width: `${held.value * 100}%` }));
  const start = () => {
    vibrate("medium");
    startCountdown();
  };
  const hold = useOverSheet(
    Gesture.LongPress()
      .withTestId("sos-hold")
      .runOnJS(true)
      .minDuration(SOS_HOLD_MS)
      .maxDistance(80)
      .onBegin(() => {
        held.value = withTiming(1, { duration: SOS_HOLD_MS, easing: Easing.linear });
      })
      .onStart(start)
      .onFinalize(() => {
        cancelAnimation(held);
        held.value = 0;
      }),
  );
  return (
    <GestureDetector gesture={hold}>
      <View
        testID="sos-hold"
        accessible
        accessibilityRole="button"
        accessibilityLabel={t("sos.hold")}
        accessibilityActions={[{ name: "activate" }]}
        onAccessibilityAction={start}
        className="flex-1 flex-row items-center justify-center gap-2 overflow-hidden rounded-2xl border-2 border-danger bg-danger/10"
      >
        <Animated.View className="absolute inset-y-0 left-0 bg-danger/30" style={bar} />
        <Siren size={20} color={colors.danger} />
        <Text className="font-black text-danger">{t("sos.hold")}</Text>
      </View>
    </GestureDetector>
  );
}

/**
 * The seconds in which an SOS can be taken back, then the SOS itself. It is
 * mounted on every screen (`background.tsx`) and not with the button: neither
 * closing the panel nor another screen stops an SOS on its way. Timers rest
 * while the app is away, so leaving it (a phone that is locked or taken) sends
 * it at once. A failed one stays on screen: nobody may think help is on the way
 * when it is not.
 */
export function SosCountdown() {
  const { t } = useTranslation("map");
  const queryClient = useQueryClient();
  const { left, message } = useCountdown();
  const { mutate, reset, isPending, isError, error } = useMutation({
    mutationFn: () =>
      safetyClient().triggerSos({ message: message.trim() }, { timeoutMs: SOS_TIMEOUT_MS }),
    onSuccess: ({ sos }) => {
      if (sos) sosTold(queryClient, sos, sos.user?.id);
      endCountdown();
    },
    // It may have gone out although no answer came back: then the map shows it running.
    onError: () => void queryClient.invalidateQueries({ queryKey: mapKeys.sos }),
  });
  const waiting = left !== null && !isPending && !isError;
  useEffect(() => {
    if (!waiting) return;
    if (left <= 0) {
      mutate();
      return;
    }
    const timer = setTimeout(() => countTo(left - 1), 1_000);
    const away = AppState.addEventListener("change", (state) => {
      if (state === "background") countTo(0);
    });
    return () => {
      clearTimeout(timer);
      away.remove();
    };
  }, [waiting, left, mutate]);

  const cancel = () => {
    endCountdown();
    reset();
  };
  return (
    <Sheet
      visible={left !== null}
      onClose={cancel}
      dismissible={!isPending}
      testID="sos-countdown-sheet"
    >
      <View className="gap-3 px-3 pt-2 pb-1">
        <Text accessibilityRole="header" className="text-center text-lg font-black text-ink">
          {isError ? t("sos.failedTitle") : t("sos.countdownTitle")}
        </Text>
        {/* The seconds and, when it failed, what went wrong: in the same room. */}
        <View className="min-h-36 justify-center">
          {isError ? (
            <View
              testID="sos-failed"
              accessibilityRole="alert"
              className="gap-1 rounded-2xl border-2 border-danger bg-danger/10 p-4"
            >
              <Text className="text-sm font-black text-danger">{t("sos.failedBody")}</Text>
              <Text className="text-sm font-bold text-danger">
                {errorMessage(error, { namespace: "map" })}
              </Text>
            </View>
          ) : (
            <>
              <Text className="text-center text-sm leading-5 text-ink-soft">
                {t("sos.countdownBody")}
              </Text>
              <Text
                testID="sos-countdown"
                accessibilityLiveRegion="assertive"
                className="text-center text-7xl font-black text-danger"
              >
                {Math.max(0, left ?? 0)}
              </Text>
            </>
          )}
        </View>
        <TextField
          testID="sos-message"
          label={t("sos.messageLabel")}
          placeholder={t("sos.messagePlaceholder")}
          value={message}
          onChangeText={(text) => useCountdown.setState({ message: text })}
          maxLength={200}
          editable={!isPending}
          // Closing takes the SOS back; the words were only for it.
          passing
        />
        <View className="mt-2 flex-row items-center gap-3">
          <View className="flex-1">
            <Button
              testID="sos-cancel"
              variant="secondary"
              block
              wrap
              disabled={isPending}
              onPress={cancel}
            >
              {t("sos.cancel")}
            </Button>
          </View>
          <View className="flex-1">
            <Button
              testID="sos-send"
              variant="danger"
              block
              wrap
              loading={isPending}
              onPress={() => (isError ? mutate() : countTo(0))}
            >
              {isError ? t("sos.retry") : t("sos.sendNow")}
            </Button>
          </View>
        </View>
      </View>
    </Sheet>
  );
}

/** My own running SOS, and the button that ends it. */
function MySos({ sos }: { sos: geo.Sos }) {
  const { t } = useTranslation("map");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const resolve = useMutation({
    mutationFn: () => safetyClient().resolveSos({ sosId: sos.id }, { timeoutMs: SOS_TIMEOUT_MS }),
    onSuccess: () => {
      sosEnded(queryClient, sos.id);
      say(MAP_ANSWERS, "sos.resolved");
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "map" })),
  });
  return (
    <View
      testID="sos-mine"
      accessibilityLiveRegion="assertive"
      className="flex-1 flex-row items-center gap-2 rounded-2xl bg-danger px-3"
      style={sticker(colors, "sm")}
    >
      <Siren size={20} color="#ffffff" />
      <View className="min-w-0 flex-1">
        <Text numberOfLines={1} className="text-sm font-black text-white">
          {t("sos.active")}
        </Text>
        <Text numberOfLines={2} className="text-xs font-bold text-white">
          {t("sos.activeBody", { count: sos.notifiedUserIds.length })}
        </Text>
      </View>
      {/* A button stands at the top of its row by itself. */}
      <View>
        <Button
          testID="sos-resolve"
          size="sm"
          variant="secondary"
          loading={resolve.isPending}
          onPress={() => resolve.mutate()}
        >
          {t("sos.resolve")}
        </Button>
      </View>
    </View>
  );
}

function FriendSos({ sos, now, onPress }: { sos: geo.Sos; now: number; onPress(): void }) {
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation("map");
  const { colors } = useTheme();
  return (
    <Pressable
      testID="sos-friend"
      accessibilityRole="button"
      accessibilityLiveRegion="assertive"
      onPress={onPress}
      className="flex-1 flex-row items-center gap-2 rounded-2xl bg-danger px-3 active:opacity-80"
      style={sticker(colors, "sm")}
    >
      <UserFace link={false} user={sos.user} size="sm" outlined />
      <View className="min-w-0 flex-1">
        <Text numberOfLines={1} className="text-sm font-black text-white">
          {t("sos.friendActive", { name: nameOf({ user: sos.user }) })}
        </Text>
        <Text numberOfLines={1} className="text-xs font-bold text-white">
          {sos.message || t("sos.since", { age: compactAge(i18n, toMillis(sos.startedAt), now) })}
        </Text>
      </View>
      <Siren size={20} color="#ffffff" />
    </Pressable>
  );
}

/**
 * The line of the map's top that belongs to SOS: mine, then friends' in the
 * order they started, side by side when several run. It has its room whether
 * or not one does, so an SOS moves nothing and nothing moves it.
 */
export function SosLine({
  now,
  onFriend,
  onLayout,
}: {
  now: number;
  onFriend(sos: geo.Sos): void;
  /** Where its room is: what the map shows beside a sheet stays below it. */
  onLayout(event: LayoutChangeEvent): void;
}) {
  const { data } = useActiveSos();
  const focused = useIsFocused();
  const { fontScale } = useWindowDimensions();
  const { width } = useLayout();
  // Three lines of text and what is around them; beside the round buttons, with the next one peeking in.
  const box = { width: Math.min(width - 104, 420), height: 8 + Math.ceil(52 * fontScale) };
  return (
    <View
      testID="sos-line"
      pointerEvents="box-none"
      onLayout={onLayout}
      style={{ height: box.height + 4 }}
    >
      {(data?.mine || Boolean(data?.friends.length)) && (
        <Urgent on={focused} pointerEvents="box-none">
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            className="grow-0"
            contentContainerClassName="gap-2"
          >
            {data?.mine && (
              <View style={box}>
                <MySos sos={data.mine} />
              </View>
            )}
            {data?.friends.map((sos) => (
              <View key={sos.id} style={box}>
                <FriendSos sos={sos} now={now} onPress={() => onFriend(sos)} />
              </View>
            ))}
          </ScrollView>
        </Urgent>
      )}
    </View>
  );
}

/** Sending an SOS, or ending the one that runs: both in the same place. */
export function SosPanel() {
  const { t } = useTranslation("map");
  const { data } = useActiveSos();
  const { fontScale } = useWindowDimensions();
  // The button and the running SOS (three lines of text) have the same room.
  const height = 12 + Math.ceil(52 * fontScale);
  return (
    <View testID="sos-panel" className="gap-2">
      <View style={{ height }}>{data?.mine ? <MySos sos={data.mine} /> : <SosHold />}</View>
      <Text className="text-xs leading-5 font-bold text-ink-soft">{t("sos.explain")}</Text>
    </View>
  );
}

/**
 * Over the card of a friend whose card was opened for their SOS: what they
 * wrote, and the ways to answer. When it is over it says so in its place, and
 * one they send after it takes that place.
 */
export function SosAnswer({
  sos: opened,
  friend,
  now,
}: {
  sos: geo.Sos;
  friend: social.Friend;
  now: number;
}) {
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation("map");
  const { data } = useActiveSos();
  const current = data?.friends.find(({ user }) => user?.id === opened.user?.id);
  const running = current !== undefined;
  const sos = current ?? opened;
  const name = nameOf({ user: sos.user });
  return (
    <View
      testID="sos-answer"
      className={`mb-3 gap-2 rounded-control border-2 px-4 py-3 ${running ? "border-danger bg-danger/10" : "border-line bg-surface-2"}`}
    >
      <Text
        numberOfLines={1}
        className={`text-sm font-black ${running ? "text-danger" : "text-ink"}`}
      >
        {running ? t("sos.friendActive", { name }) : t("sos.friendResolved", { name })}
      </Text>
      {sos.message ? <Text className="text-sm font-bold text-ink">{sos.message}</Text> : null}
      <Text className="text-xs font-bold text-ink-soft">
        {t("sos.since", { age: compactAge(i18n, toMillis(sos.startedAt), now) })}
      </Text>
      {friend.user && <SosAnswers friend={friend} user={friend.user} />}
    </View>
  );
}

/** The card's own message and way there, larger: offered, dimmed and explained as they are there. */
function SosAnswers({ friend, user }: { friend: social.Friend; user: common.UserSummary }) {
  const friendName = useFriendName();
  const { offers, runs, sheets } = useFriendActions(
    {
      user,
      name: friendName(friend),
      relationship: identity.Relationship.FRIENDS,
      reach: friend.reach,
    },
    "mapCard",
  );
  const slots = [...offers.front, ...offers.more];
  // Whether they take messages is known once the friends are read: until then its place is kept.
  const places = (["message", "wayThere"] as const).filter(
    (id) => !friend.reach || slots.some((slot) => slot.id === id),
  );
  return (
    <View className="flex-row gap-2">
      {places.map((id) => {
        const slot = slots.find((offered) => offered.id === id);
        return (
          <View key={id} className="flex-1">
            {slot && (
              <ActionMain
                slot={slot}
                runs={runs}
                variant={id === "message" ? "primary" : "secondary"}
              />
            )}
          </View>
        );
      })}
      {sheets}
    </View>
  );
}
