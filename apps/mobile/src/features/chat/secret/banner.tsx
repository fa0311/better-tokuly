import type { chat } from "@tokuly/api";
import { isGroup, peerOf } from "@tokuly/core/chat";
import { peopleOf } from "@tokuly/secret-talk/client";
import { Lock } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Button } from "#/components/button";
import { useNameOf } from "#/components/identity";
import { useTheme } from "#/lib/theme";
import { SecretDevicesSheet } from "./devices";
import { secretTalks, useTalkStatus } from "./talk";

/**
 * Over a secret talk, as on the web: that it is end-to-end encrypted, that this phone cannot read
 * what came before it, and how far its keys are, with the way to the devices that read it.
 */
export function SecretBanner({
  conversation,
  myId,
}: {
  conversation: chat.Conversation;
  myId: string;
}) {
  const nameOf = useNameOf();
  const { t } = useTranslation("chat");
  const { colors } = useTheme();
  const [devices, setDevices] = useState(false);
  const status = useTalkStatus(conversation.id);
  const state =
    status === "pending"
      ? t("secret.waitingAccept", { name: nameOf({ user: peerOf(conversation, myId) }) })
      : status === "waiting"
        ? t("secret.waitingKeys")
        : status === "loading"
          ? t("secret.preparing")
          : status === "failed"
            ? t("secret.failed")
            : undefined;
  return (
    // Drawn by hand: the bar that says a talk is secret.
    <View
      testID="secret-banner"
      className="flex-row items-center gap-2.5 border-b border-line bg-surface-2 px-4 py-2"
    >
      <Lock size={16} color={colors.ink} />
      <View className="min-w-0 flex-1">
        <Text className="text-xs font-bold text-ink">
          {t(isGroup(conversation) ? "secret.bannerGroup" : "secret.banner")}
        </Text>
        <Text testID={`secret-state-${status ?? "none"}`} className="text-xs text-ink-soft">
          {state ?? t("secret.newDevice")}
        </Text>
      </View>
      {status === "failed" ? (
        <Button
          testID="secret-retry"
          size="sm"
          variant="secondary"
          onPress={() => secretTalks.sync(conversation.id, peopleOf(conversation), myId)}
        >
          {t("secret.retry")}
        </Button>
      ) : (
        <Button
          testID="secret-devices-open"
          size="sm"
          variant="secondary"
          onPress={() => setDevices(true)}
        >
          {t("secret.devices.open")}
        </Button>
      )}
      <SecretDevicesSheet
        visible={devices}
        conversation={conversation}
        myId={myId}
        onClose={() => setDevices(false)}
      />
    </View>
  );
}
