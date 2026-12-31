import { useQueryClient } from "@tanstack/react-query";
import { chat } from "@tokuly/api";
import { joinedParticipants } from "@tokuly/core/chat";
import { Phone, Video } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Button } from "#/components/button";
import { UserFace } from "#/components/identity";
import { useLive } from "../live";
import { joinCall, useActiveCallId } from "./session";

/** A call is running here and the viewer is not in it: who is, and the way in (the web's `CallBanner`). */
export function CallBanner({ conversation }: { conversation: chat.Conversation }) {
  const { t } = useTranslation("chat");
  const queryClient = useQueryClient();
  const call = useLive((state) =>
    conversation.activeCallId ? state.calls[conversation.activeCallId] : undefined,
  );
  const mine = useActiveCallId();
  const accepted = conversation.viewer?.requestState === chat.RequestState.ACCEPTED;
  // One that runs says by itself that there are calls here.
  if (!call || !accepted || mine === call.id) return null;
  const joined = joinedParticipants(call);
  const Icon = call.video ? Video : Phone;
  return (
    <View
      testID="call-banner"
      className="flex-row items-center gap-3 border-b border-line bg-success/15 px-4 py-2"
    >
      <View className="size-8 items-center justify-center rounded-full bg-success">
        <Icon size={16} color="#ffffff" />
      </View>
      <Text numberOfLines={1} className="min-w-0 flex-1 text-sm font-black text-ink">
        {joined.length > 0
          ? t("call.banner.running", { count: joined.length })
          : t("call.banner.ringing")}
      </Text>
      <View className="flex-row">
        {joined.slice(0, 3).map((user, index) => (
          <View key={user.id} style={index > 0 && { marginLeft: -8 }}>
            <UserFace user={user} size="xs" />
          </View>
        ))}
      </View>
      <Button
        testID="call-banner-join"
        size="sm"
        variant="lime"
        onPress={() => void joinCall(queryClient, call)}
      >
        {t("call.join")}
      </Button>
    </View>
  );
}
