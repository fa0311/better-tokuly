import { useQueryClient } from "@tanstack/react-query";
import { chat } from "@tokuly/api";
import { type Offers, offers, type Slot, type Surface } from "@tokuly/core/actions";
import { canWrite, isAnonymous, isGroup, isSecret, memberLimitOf } from "@tokuly/core/chat";
import { Phone, Video } from "lucide-react-native";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import type { ActionRuns } from "#/features/engagement/action-tiles";
import { useTheme } from "#/lib/theme";
import { startCall } from "./calls/session";
import { useCapabilities, useFeature } from "./data";
import { useGroupInvites } from "./invites";

const NOTHING: Offers = { front: [], more: [], own: [] };

/**
 * What a conversation offers when it is a group (`group` of `@tokuly/core/actions`), nothing when
 * it is not. Render `sheet` once.
 */
export function useGroupActions(conversation: chat.Conversation): {
  /** For its info page. */
  tiles: Offers;
  /** For the header's menu: a call has buttons of its own in the bar. */
  menu: Slot[];
  /** Calling here, dimmed while it cannot be done yet; none where there are no calls. */
  call: Slot | undefined;
  runs: ActionRuns;
  sheet: ReactNode;
} {
  const { t } = useTranslation("chat");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const capabilities = useCapabilities();
  const { has: calls } = useFeature("callsEnabled");
  const inviting = useGroupInvites(conversation);
  const accepted = conversation.viewer?.requestState === chat.RequestState.ACCEPTED;
  const call = (video: boolean) => () => void startCall(queryClient, conversation.id, video);
  const offersOn = (surface: Surface) =>
    // Nothing here is made with personas: a call shows who is in it, a plan whose it is.
    isGroup(conversation) && !isAnonymous(conversation)
      ? offers(
          "group",
          { conversationId: conversation.id },
          {
            open: canWrite(conversation) && accepted,
            // Calls are not end-to-end encrypted.
            calls: !isSecret(conversation) && calls,
            full: conversation.memberCount >= memberLimitOf(conversation, capabilities),
          },
          { surface, client: "app" },
        )
      : NOTHING;
  const header = offersOn("chatHeader");
  return {
    tiles: offersOn("page"),
    call: header.front.find(({ id }) => id === "call"),
    menu: [...header.front, ...header.more].filter(({ id }) => id !== "call"),
    runs: {
      call: [
        {
          key: "call-voice",
          label: t("call.startVoice"),
          icon: <Phone size={20} color={colors.ink} />,
          onPress: call(false),
        },
        {
          key: "call-video",
          label: t("call.startVideo"),
          icon: <Video size={20} color={colors.ink} />,
          onPress: call(true),
        },
      ],
      invite: () => inviting.open("invite"),
    },
    sheet: inviting.sheet,
  };
}
