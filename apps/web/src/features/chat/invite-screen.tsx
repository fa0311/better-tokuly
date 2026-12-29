import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { groupInvites } from "@tokuly/api";
import { GROUP_INVITE_REFUSALS, groupInviteHref, groupInviteQueries } from "@tokuly/core/chat";
import { JOIN_MESSAGE_MAX } from "@tokuly/core/chat/rules";
import { INVITES_ANSWERS } from "@tokuly/core/invites";
import { useState } from "react";
import { toast } from "sonner";
import { TextArea } from "#/components/ui/field";
import { EmojiText } from "#/features/emoji";
import { InviteLanding, type InviteStanding } from "#/features/invites";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { useSessionStatus } from "#/stores/session";
import { AnonymousNotice } from "./anonymous";
import { chatKeys } from "./api";
import { errorMessage } from "./errors";
import { inviteClient } from "./invite-client";

const Standing = groupInvites.GroupInviteStanding;

/** `/join/group/<code>`: the landing page (`#/features/invites`) of an invite to a group. */
export function GroupInviteScreen({ code }: { code: string }) {
  const { t } = useTranslation("chat");
  const status = useSessionStatus();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const preview = useQuery({
    ...groupInviteQueries.preview(inviteClient, code),
    // What it answers a visitor is not what it answers the account they come back with.
    queryKey: [...chatKeys.invitePreview(code), status],
    enabled: status !== "unknown",
    retry: false,
  });
  const refresh = () => queryClient.invalidateQueries({ queryKey: chatKeys.invitePreview(code) });
  const open = (conversationId: string) =>
    void navigate({ to: "/chat/$conversationId", params: { conversationId } });
  const [message, setMessage] = useState("");
  const join = useMutation({
    mutationFn: () => inviteClient().joinGroupByInvite({ code, message: message.trim() }),
    onSuccess: ({ standing, conversation }) => {
      if (standing === Standing.MEMBER && conversation) {
        void queryClient.invalidateQueries({ queryKey: chatKeys.lists });
        say(INVITES_ANSWERS, "landing.welcome");
        open(conversation.id);
      } else {
        say(INVITES_ANSWERS, "landing.asked");
        void refresh();
      }
    },
    onError: (error) => {
      toast.error(errorMessage(error));
      void refresh();
    },
  });
  const cancel = useMutation({
    mutationFn: () => inviteClient().cancelGroupJoinRequest({ code }),
    onSuccess: () => {
      say(INVITES_ANSWERS, "landing.cancelled");
      void refresh();
    },
    onError: (error) => toast.error(errorMessage(error)),
  });

  const standing = (group: groupInvites.PreviewGroupInviteResponse): InviteStanding => {
    if (group.standing === Standing.MEMBER)
      return { is: "in", open: () => open(group.conversationId), label: t("invite.open") };
    if (group.standing === Standing.REQUESTED)
      return { is: "asked", cancel: () => cancel.mutate(), cancelling: cancel.isPending };
    return {
      is: "welcome",
      join: () => join.mutate(),
      joining: join.isPending,
      asks: group.joinApproval,
      says: group.joinApproval ? t("invite.needsApproval") : t("invite.history"),
      fields: group.anonymous && group.joinApproval && (
        <TextArea
          className="text-start"
          label={t("anonymous.message")}
          hint={t("anonymous.messageHint")}
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          maxLength={JOIN_MESSAGE_MAX}
          rows={3}
        />
      ),
    };
  };
  const group = preview.data;
  return (
    <InviteLanding
      query={preview}
      namespace="chat"
      refusals={GROUP_INVITE_REFUSALS}
      outside={{ here: groupInviteHref(code) }}
      invitation={
        group && {
          picture: group.icon?.url ? (
            <img
              src={group.icon.url}
              alt=""
              className="size-24 rounded-full border-2 border-ink object-cover"
            />
          ) : (
            <div
              aria-hidden
              className="grid size-24 place-items-center rounded-full border-2 border-ink bg-brand-soft text-4xl"
            >
              {group.emoji ? <EmojiText text={group.emoji} /> : "👥"}
            </div>
          ),
          inviter: group.inviter && { user: group.inviter },
          // Where links are for friends, a visitor is told who invites and nothing of the group.
          name: group.name || t("group.unnamed"),
          facts: group.memberCount > 0 && t("invite.members", { count: group.memberCount }),
          about: group.anonymous && group.standing !== Standing.MEMBER && <AnonymousNotice />,
          standing: standing(group),
        }
      }
    />
  );
}
