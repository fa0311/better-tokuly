import { useQueryClient } from "@tanstack/react-query";
import { type Offers, offers, type Slot, type Surface } from "@tokuly/core/actions";
import { isAnonymous, isGroup, isSecret, memberLimitOf } from "@tokuly/core/chat";
import { Phone, Video } from "lucide-react";
import { type ReactNode, useState } from "react";
import type { ActionRuns } from "#/features/engagement";
import { InviteSheet } from "#/features/invites";
import { useTranslation } from "#/lib/use-translation";
import { useFeature } from "./api";
import { startCall } from "./calls/session";
import { useConversationContext } from "./conversation-context";
import { useGroupRoom } from "./invites";

const NOTHING: Offers = { front: [], more: [], own: [] };

/**
 * What the open conversation offers when it is a group (`group` of `@tokuly/core/actions`), nothing
 * when it is not. Render `dialogs` once.
 */
export function useGroupActions(): {
  /** For its info page. */
  tiles: Offers;
  /** For the header's menu: a call has buttons of its own in the bar. */
  menu: Slot[];
  runs: ActionRuns;
  dialogs: ReactNode;
} {
  const { t } = useTranslation("chat");
  const queryClient = useQueryClient();
  const { conversation, capabilities, writable, accepted } = useConversationContext();
  const { has: calls } = useFeature("callsEnabled");
  const [inviting, setInviting] = useState(false);
  // Nothing here is made with personas: a call shows who is in it, a plan whose it is.
  const group = isGroup(conversation) && !isAnonymous(conversation);
  const call = (video: boolean) => () => void startCall(queryClient, conversation.id, video);
  const offersOn = (surface: Surface) =>
    group
      ? offers(
          "group",
          { conversationId: conversation.id },
          {
            open: writable && accepted,
            // Calls are not end-to-end encrypted.
            calls: !isSecret(conversation) && calls,
            full: conversation.memberCount >= memberLimitOf(conversation, capabilities),
          },
          { surface, client: "web" },
        )
      : NOTHING;
  const header = offersOn("chatHeader");
  return {
    tiles: offersOn("page"),
    menu: [...header.front, ...header.more].filter(({ id }) => id !== "call"),
    runs: {
      call: [
        { label: t("call.startVoice"), icon: <Phone />, onSelect: call(false) },
        { label: t("call.startVideo"), icon: <Video />, onSelect: call(true) },
      ],
      invite: () => setInviting(true),
    },
    dialogs: group && <InviteGroup open={inviting} onOpenChange={setInviting} />,
  };
}

export function InviteGroup(props: { open: boolean; onOpenChange(open: boolean): void }) {
  return <InviteSheet room={useGroupRoom({ friends: props.open })} {...props} />;
}
