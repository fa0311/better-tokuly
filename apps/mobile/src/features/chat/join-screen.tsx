import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { groupInvites } from "@tokuly/api";
import { chatKeys, GROUP_INVITE_REFUSALS, groupInviteQueries } from "@tokuly/core/chat";
import { JOIN_MESSAGE_MAX } from "@tokuly/core/chat/rules";
import { INVITES_ANSWERS } from "@tokuly/core/invites";
import { Image } from "expo-image";
import { router } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { TextField } from "#/components/text-field";
import { toast } from "#/components/toast";
import { InviteFact, InviteLanding, type InviteStanding } from "#/features/invites/landing";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { AnonymousNotice } from "./anonymous";
import { inviteClient } from "./data";

const Standing = groupInvites.GroupInviteStanding;

/**
 * `/join/group/<code>`: the landing page (`#/features/invites`) of an invite to a group. One where
 * its managers approve who joins asks them.
 */
export function GroupInviteScreen({ code }: { code: string }) {
  const { t } = useTranslation("chat");
  const queryClient = useQueryClient();
  const preview = useQuery({
    ...groupInviteQueries.preview(inviteClient, code),
    retry: false,
  });
  const refresh = () => queryClient.invalidateQueries({ queryKey: chatKeys.invitePreview(code) });
  const failed = (error: unknown) => {
    toast.error(errorMessage(error, { namespace: "chat" }));
    void refresh();
  };
  // Over this page, as on the web. In its place it would be in the place of the tabs too: a talk
  // covers them, so it lies in the stack above this page's (`features/navigation/page-stack.tsx`).
  const open = (id: string) => router.push({ pathname: "/chat/[id]", params: { id } });
  const [message, setMessage] = useState("");
  const join = useMutation({
    mutationFn: () => inviteClient().joinGroupByInvite({ code, message: message.trim() }),
    onSuccess: ({ standing, conversation }) => {
      if (standing === Standing.MEMBER && conversation) {
        void queryClient.invalidateQueries({ queryKey: chatKeys.lists });
        say(INVITES_ANSWERS, "landing.welcome");
        open(conversation.id);
        // Back leads here: they are in.
        void refresh();
      } else {
        say(INVITES_ANSWERS, "landing.asked");
        void refresh();
      }
    },
    onError: failed,
  });
  const cancel = useMutation({
    mutationFn: () => inviteClient().cancelGroupJoinRequest({ code }),
    onSuccess: () => {
      say(INVITES_ANSWERS, "landing.cancelled");
      void refresh();
    },
    onError: failed,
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
        <TextField
          testID="group-invite-message"
          label={t("anonymous.message")}
          hint={t("anonymous.messageHint")}
          value={message}
          onChangeText={setMessage}
          maxLength={JOIN_MESSAGE_MAX}
          multiline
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
      invitation={
        group && {
          picture: group.icon?.url ? (
            <Image
              source={{ uri: group.icon.url }}
              style={{ width: 96, height: 96, borderRadius: 48 }}
              contentFit="cover"
            />
          ) : (
            <View className="size-24 items-center justify-center rounded-full bg-brand-soft">
              <Text className="text-4xl leading-[52px]">{group.emoji || "👥"}</Text>
            </View>
          ),
          inviter: group.inviter && { user: group.inviter },
          // Where links are for friends, a visitor is told who invites and nothing of the group.
          name: group.name || t("group.unnamed"),
          facts: group.memberCount > 0 && (
            <InviteFact>{t("invite.members", { count: group.memberCount })}</InviteFact>
          ),
          about: group.anonymous && group.standing !== Standing.MEMBER && <AnonymousNotice />,
          standing: standing(group),
        }
      }
    />
  );
}
