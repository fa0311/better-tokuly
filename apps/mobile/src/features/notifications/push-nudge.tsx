import { personId } from "@tokuly/core/chat";
import {
  NO_NUDGE,
  type NudgeRecord,
  NudgeRecordSchema,
  nudgeLater,
  nudgeMomentFits,
  nudgeMomentUsed,
  nudgeResting,
} from "@tokuly/core/nudge";
import { usePathname } from "expo-router";
import { BellRing, X } from "lucide-react-native";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { create } from "zustand";
import { Button } from "#/components/button";
import { useMe } from "#/features/session/store";
import { realtime } from "#/lib/realtime";
import { sticker, useTheme } from "#/lib/theme";
import { readJson, writeJson } from "#/platform/secure-storage";
import { enablePush, usePush, usePushStatus } from "./push";

/**
 * The floating ask to turn push on, over the tab bar on a calm screen, the same as the web's
 * (`@tokuly/core/nudge` decides when): when the app starts while push is off and the rest after the
 * last "later" is over (3 days, then 7, 14 and 30), and early, once each, at the first friend and
 * the first message from someone. It is our explanation: the system's prompt opens only from its
 * button. Only while one tap would turn push on; the inbox's card stays all along, and shows the
 * way to the settings when the system says no. First run has a push step of its own.
 */

type PushMoment = "welcome" | "friend" | "message";

const KEY = "tokuly.nudge.push";
/** Screens where it may appear: never the map (its own cards are there) or the inbox (its own card). */
const CALM = new Set(["/chats", "/me", "/notes", "/friends"]);
/** Above the tab bar, as the mini player sits. */
const ABOVE_BOTTOM_BARS = 76;
const SETTLE_MS = 2500;

interface NudgeState {
  record: NudgeRecord | null;
  moment: PushMoment | null;
  /** Answered in this run: it waits for the next start or a moment. */
  answered: boolean;
}

const useNudge = create<NudgeState>(() => ({ record: null, moment: null, answered: false }));

function save(record: NudgeRecord): void {
  useNudge.setState({ record });
  void writeJson(KEY, record).catch(() => undefined);
}

function momentArrived(moment: PushMoment): void {
  const { record, moment: waiting } = useNudge.getState();
  if (!record || waiting || !nudgeMomentFits(record, moment, Date.now())) return;
  save(nudgeMomentUsed(record, moment));
  useNudge.setState({ moment, answered: false });
}

export function PushNudge() {
  const me = useMe();
  const myId = me?.user?.id ?? "";
  const status = usePushStatus();
  const pathname = usePathname();
  const { record, moment, answered } = useNudge();
  const [settled, setSettled] = useState(false);

  useEffect(() => {
    void readJson(KEY, NudgeRecordSchema, NO_NUDGE)
      .catch(() => NO_NUDGE)
      .then((stored) => useNudge.setState({ record: stored }));
    const timer = setTimeout(() => setSettled(true), SETTLE_MS);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!myId) return;
    const client = realtime();
    const off = client.onFrame((frame) => {
      if (frame.topic) return;
      if (frame.body.case === "notify") {
        const event = frame.body.value.event;
        if (event.case === "received" && event.value.notification?.kind === "friend.added")
          momentArrived("friend");
      } else if (frame.body.case === "chat") {
        const event = frame.body.value.event;
        const sender = event.case === "messageCreated" ? personId(event.value.message?.sender) : "";
        if (sender && sender !== myId) momentArrived("message");
      }
    });
    client.start();
    return off;
  }, [myId]);

  if (!record || !settled || status !== "off" || !CALM.has(pathname.replace(/\/+$/, "")))
    return null;
  const asking: PushMoment | null =
    moment ?? (!answered && !nudgeResting(record, Date.now()) ? "welcome" : null);
  if (!asking) return null;
  return <Card moment={asking} />;
}

function Card({ moment }: { moment: PushMoment }) {
  const { t } = useTranslation("notifications");
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const [busy, setBusy] = useState(false);
  const later = () => {
    const { record } = useNudge.getState();
    save(nudgeLater(record ?? NO_NUDGE, Date.now()));
    useNudge.setState({ moment: null, answered: true });
  };
  const turnOn = async () => {
    setBusy(true);
    await enablePush().catch(() => undefined);
    setBusy(false);
    // A "no" to the system's prompt is an answer too: rest as after "later".
    const now = usePush.getState();
    if (now.choice !== "on" || now.permission !== "granted") later();
    else useNudge.setState({ moment: null, answered: true });
  };
  return (
    <View
      pointerEvents="box-none"
      className="absolute right-0 left-0 items-center px-3"
      style={{ bottom: insets.bottom + ABOVE_BOTTOM_BARS, zIndex: 40, elevation: 8 }}
    >
      {/* Drawn by hand: an offer that floats over the page. */}
      <View
        testID="push-nudge"
        className="w-full max-w-md flex-row items-center gap-3 rounded-3xl bg-lime p-3"
        style={sticker(colors)}
      >
        <View className="size-11 items-center justify-center rounded-2xl border-2 border-ink bg-white">
          <BellRing size={22} color="#17122b" />
        </View>
        <View className="min-w-0 flex-1">
          <Text className="font-black text-[#17122b]">
            {t(`push.prompt.moment.${moment}.title`)}
          </Text>
          <Text className="text-[13px] text-[#17122b]">
            {t(`push.prompt.moment.${moment}.body`)}
          </Text>
        </View>
        <Button testID="push-nudge-enable" size="sm" loading={busy} onPress={() => void turnOn()}>
          {t("push.prompt.enable")}
        </Button>
        <Pressable
          testID="push-nudge-later"
          accessibilityRole="button"
          accessibilityLabel={t("push.prompt.dismiss")}
          onPress={later}
          hitSlop={10}
          className="absolute -top-3 -right-1 size-8 items-center justify-center rounded-full border-2 border-ink bg-surface"
        >
          <X size={16} color={colors.ink} />
        </Pressable>
      </View>
    </View>
  );
}
