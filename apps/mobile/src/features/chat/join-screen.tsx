import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { errorReason, groupInvites } from "@tokuly/api";
import { chatKeys, groupInviteQueries } from "@tokuly/core/chat";
import { JOIN_MESSAGE_MAX } from "@tokuly/core/chat/rules";
import { Image } from "expo-image";
import { router } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Button } from "#/components/button";
import { EmptyState, NotRead, notRead, Page } from "#/components/page";
import { TextField } from "#/components/text-field";
import { toast } from "#/components/toast";
import { useEmojiText } from "#/features/emoji/emoji-text";
import { errorMessage } from "#/lib/errors";
import { AnonymousNotice } from "./anonymous";
import { inviteClient } from "./data";

const Standing = groupInvites.GroupInviteStanding;

/** Why an invite lets nobody in, or not this person: said in place of the group. */
const REFUSALS = ["TOO_MANY_MEMBERS", "TOO_MANY_JOIN_REQUESTS", "REMOVED_FROM_GROUP"];

/**
 * `/join/group/<code>`: what an invite to a group opens, as on the web: the group's name, picture
 * and size, and one button that joins, or asks its managers where the group approves who joins.
 */
export function GroupInviteScreen({ code }: { code: string }) {
  const { t } = useTranslation("chat");
  const queryClient = useQueryClient();
  const emoji = useEmojiText();
  const preview = useQuery({
    ...groupInviteQueries.preview(inviteClient, code),
    retry: false,
  });
  const refresh = () => queryClient.invalidateQueries({ queryKey: chatKeys.invitePreview(code) });
  const failed = (error: unknown) => {
    toast.error(errorMessage(error, { namespace: "chat" }));
    void refresh();
  };
  const open = (id: string) => router.replace({ pathname: "/chat/[id]", params: { id } });
  const [message, setMessage] = useState("");
  const join = useMutation({
    mutationFn: () => inviteClient().joinGroupByInvite({ code, message: message.trim() }),
    onSuccess: ({ standing, conversation }) => {
      if (standing === Standing.MEMBER && conversation) {
        void queryClient.invalidateQueries({ queryKey: chatKeys.lists });
        toast.success(t("invite.welcome"));
        open(conversation.id);
      } else void refresh();
    },
    onError: failed,
  });
  const cancel = useMutation({
    mutationFn: () => inviteClient().cancelGroupJoinRequest({ code }),
    onSuccess: () => {
      toast(t("invite.cancelled"));
      void refresh();
    },
    onError: failed,
  });

  const refusal = preview.isError ? errorReason(preview.error) : undefined;
  if (refusal === "INVITE_INVALID" || (refusal && REFUSALS.includes(refusal)))
    return (
      <View className="flex-1 bg-bg" testID="group-invite-invalid">
        <EmptyState
          emoji="💔"
          title={
            refusal === "INVITE_INVALID"
              ? t("invite.invalid")
              : errorMessage(preview.error, { namespace: "chat" })
          }
          body={t("invite.invalidBody")}
        />
      </View>
    );
  if (notRead(preview)) return <NotRead query={preview} namespace="chat" />;
  const group = preview.data;
  if (!group) return null;

  return (
    <Page testID="group-invite">
      <View className="items-center gap-3 rounded-card bg-surface px-5 py-8">
        {group.icon?.url ? (
          <Image
            source={{ uri: group.icon.url }}
            style={{ width: 96, height: 96, borderRadius: 48 }}
            contentFit="cover"
          />
        ) : (
          <View className="size-24 items-center justify-center rounded-full bg-brand-soft">
            <Text className="text-4xl leading-[52px]">👥</Text>
          </View>
        )}
        <Text className="text-center text-2xl font-black text-ink">{emoji(group.name, 26)}</Text>
        <Text className="text-sm font-bold text-ink-soft">
          {t("invite.members", { count: group.memberCount })}
        </Text>
        {group.anonymous && group.standing !== Standing.MEMBER && (
          <View className="w-full">
            <AnonymousNotice />
          </View>
        )}
        <View className="mt-3 w-full gap-3">
          {group.standing === Standing.MEMBER ? (
            <Button
              testID="group-invite-open"
              size="lg"
              block
              variant="lime"
              onPress={() => open(group.conversationId)}
            >
              {t("invite.open")}
            </Button>
          ) : group.standing === Standing.REQUESTED ? (
            <>
              <Text
                testID="group-invite-requested"
                className="text-center text-sm font-bold text-ink"
              >
                {t("invite.requested")}
              </Text>
              <Button
                testID="group-invite-cancel"
                block
                variant="ghost"
                loading={cancel.isPending}
                onPress={() => cancel.mutate()}
              >
                {t("invite.cancel")}
              </Button>
            </>
          ) : (
            <>
              <Text className="text-center text-sm text-ink-soft">
                {group.joinApproval ? t("invite.needsApproval") : t("invite.history")}
              </Text>
              {group.anonymous && group.joinApproval && (
                <TextField
                  testID="group-invite-message"
                  label={t("anonymous.message")}
                  hint={t("anonymous.messageHint")}
                  value={message}
                  onChangeText={setMessage}
                  maxLength={JOIN_MESSAGE_MAX}
                  multiline
                />
              )}
              <Button
                testID="group-invite-join"
                size="lg"
                block
                loading={join.isPending}
                onPress={() => join.mutate()}
              >
                {group.joinApproval ? t("invite.request") : t("invite.join")}
              </Button>
            </>
          )}
        </View>
      </View>
    </Page>
  );
}
