import { useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { type groupInvites, toMillis } from "@tokuly/api";
import { chatKeys, groupInviteQueries, mentionNameOf, personId } from "@tokuly/core/chat";
import { CHAT_ANSWERS } from "@tokuly/core/chat/answers";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Button } from "#/components/button";
import { UserRow, useNameOf } from "#/components/identity";
import { LoadMore } from "#/components/load-more";
import { EmptyState, NotRead, notRead, Page } from "#/components/page";
import { toast } from "#/components/toast";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { inviteClient, useWho } from "./data";
import { dateTime } from "./text";

/** Who a manager removed: no invite lets them back in until a manager says so. */
export function RemovedMembersScreen({ conversationId }: { conversationId: string }) {
  const nameOf = useNameOf();
  const { t } = useTranslation("chat");
  const queryClient = useQueryClient();
  const who = useWho(conversationId);
  const removed = useInfiniteQuery(groupInviteQueries.removed(inviteClient, conversationId));
  const allow = useMutation({
    mutationFn: (member: groupInvites.RemovedMember) =>
      inviteClient().allowRemovedMember({
        conversationId,
        userId: personId(member.user) ?? "",
      }),
    onSuccess: (_answer, member) =>
      say(CHAT_ANSWERS, "invite.allowed", { name: nameOf({ user: who(member.user) }) }),
    onError: (error) => toast.error(errorMessage(error, { namespace: "chat" })),
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: chatKeys.removedMembers(conversationId) }),
  });
  if (notRead(removed)) return <NotRead query={removed} namespace="chat" />;
  const rows = removed.data?.pages.flatMap((page) => page.members) ?? [];
  return (
    <Page testID="removed-members" refresh={() => removed.refetch()}>
      <Text className="px-1 text-sm leading-5 text-ink-soft">{t("invite.removedLead")}</Text>
      {rows.length === 0 ? (
        <EmptyState emoji="🕊️" title={t("invite.removedNone")} />
      ) : (
        <View className="overflow-hidden rounded-card bg-surface">
          {rows.map((member) => {
            const user = who(member.user);
            return (
              <View key={personId(member.user)} className="border-b border-line">
                <UserRow user={user} detail={dateTime(toMillis(member.removedAt))} />
                <View className="px-4 py-3">
                  <Button
                    testID={`allow-${user && mentionNameOf(user)}`}
                    size="sm"
                    variant="secondary"
                    disabled={allow.isPending}
                    onPress={() => allow.mutate(member)}
                  >
                    {t("invite.allow")}
                  </Button>
                </View>
              </View>
            );
          })}
        </View>
      )}
      <LoadMore query={removed} button />
    </Page>
  );
}
