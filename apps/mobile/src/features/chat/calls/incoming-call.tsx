import { useQueryClient } from "@tanstack/react-query";
import { type chat, toMillis } from "@tokuly/api";
import { isGroup } from "@tokuly/core/chat";
import { Phone, PhoneOff, Video } from "lucide-react-native";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { StyleSheet, Text, Vibration, View } from "react-native";
import { Pressable } from "react-native-gesture-handler";
import { UserFace, UserName, useNameOf } from "#/components/identity";
import { UrgentCard } from "#/components/urgent";
import { useTheme } from "#/lib/theme";
import { useConversation } from "../data";
import { useTitleOf } from "../text";
import { declineCall, joinCall } from "./session";

/** Vibrate, pause, again: while a call rings. */
const RING = [0, 800, 800];

/** The card that rings for an incoming call, over everything: who calls, decline, accept. */
export function IncomingCall({ call, myId }: { call: chat.Call; myId: string }) {
  const titleOf = useTitleOf();
  const nameOf = useNameOf();
  const { t } = useTranslation("chat");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const conversation = useConversation(call.conversationId).data;
  const [answered, setAnswered] = useState(false);
  // Should the "stopped ringing" event get lost, the ringing still ends on time.
  const [expired, setExpired] = useState(false);
  const ringUntil = toMillis(call.ringExpiresAt);
  useEffect(() => {
    if (!ringUntil) return;
    const timer = setTimeout(() => setExpired(true), Math.max(0, ringUntil - Date.now()));
    return () => clearTimeout(timer);
  }, [ringUntil]);

  const showing = !answered && !expired;
  useEffect(() => {
    if (!showing) return;
    Vibration.vibrate(RING, true);
    return () => Vibration.cancel();
  }, [showing]);
  if (!showing) return null;

  const caller = call.startedBy;
  const group = conversation && isGroup(conversation);
  return (
    <UrgentCard
      testID="incoming-call"
      accessibilityRole="alert"
      accessibilityLabel={t("call.incoming.label", { name: nameOf({ user: caller }) })}
      className="flex-row items-center gap-3"
    >
      <UserFace link={false} user={caller} size="md" outlined />
      <View className="flex-1">
        <UserName link={false} user={caller} numberOfLines={2} />
        <Text numberOfLines={2} className="text-sm font-bold text-ink-soft">
          {group
            ? t(call.video ? "call.incoming.groupVideo" : "call.incoming.groupVoice", {
                group: titleOf(conversation, myId),
              })
            : t(call.video ? "call.incoming.video" : "call.incoming.voice")}
        </Text>
      </View>
      <Pressable
        testID="call-decline"
        accessibilityRole="button"
        accessibilityLabel={t("call.decline")}
        onPress={() => {
          setAnswered(true);
          void declineCall(call.id);
        }}
        style={[styles.answer, { backgroundColor: colors.danger }]}
      >
        <PhoneOff size={22} color={colors["on-brand"]} />
      </Pressable>
      <Pressable
        testID="call-accept"
        accessibilityRole="button"
        accessibilityLabel={t("call.accept")}
        onPress={() => {
          // Rings on, for the caller too, while the microphone is being asked for.
          void joinCall(queryClient, call, () => setAnswered(true));
        }}
        style={[styles.answer, { backgroundColor: colors.success }]}
      >
        {call.video ? (
          <Video size={22} color={colors["on-brand"]} />
        ) : (
          <Phone size={22} color={colors["on-brand"]} />
        )}
      </Pressable>
    </UrgentCard>
  );
}

const styles = StyleSheet.create({
  answer: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 24,
  },
});
