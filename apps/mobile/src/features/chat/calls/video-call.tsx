import { useQueryClient } from "@tanstack/react-query";
import type { chat } from "@tokuly/api";
import type { Slot } from "@tokuly/core/actions";
import { Video } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import type { SheetAction } from "#/components/action-sheet";
import { useReason } from "#/features/engagement/action-tiles";
import { explain } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { useLive } from "../live";
import { joinCall, startCall } from "./session";

/**
 * The first entry of a conversation's menu, as the bar beside it starts a voice call. It is there from
 * the start wherever there may be calls: a dimmed `call` says why not yet, and in a call that runs it
 * joins with the camera on.
 */
export function useVideoCall(conversation: chat.Conversation): (call: Slot) => SheetAction {
  const { t } = useTranslation("chat");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const reasonOf = useReason();
  const running = useLive((state) =>
    conversation.activeCallId ? state.calls[conversation.activeCallId] : undefined,
  );
  return (call) => {
    const refused = reasonOf(call);
    return {
      key: "call-video",
      label: t("call.startVideo"),
      icon: <Video size={20} color={colors.ink} />,
      refused,
      onPress: () => {
        if (refused) explain(refused);
        else if (running) void joinCall(queryClient, { ...running, video: true });
        else void startCall(queryClient, conversation.id, true);
      },
    };
  };
}
