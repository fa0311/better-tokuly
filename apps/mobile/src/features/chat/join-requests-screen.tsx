import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { type groupInvites, toMillis } from "@tokuly/api";
import { chatKeys, groupInviteQueries, mentionNameOf, personId } from "@tokuly/core/chat";
import { CHAT_ANSWERS } from "@tokuly/core/chat/answers";
import { Check, X } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { DecisionPlace, useDecided } from "#/components/decided";
import { IconButton } from "#/components/icon-button";
import { UserRow, useNameOf } from "#/components/identity";
import { EmptyState, NotRead, notRead, Page, Section } from "#/components/page";
import { toast } from "#/components/toast";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { inviteClient, useWho } from "./data";
import { dateTime } from "./text";

/** Who asked to join by an invite and waits: let them in, or turn them away without a word. */
export function JoinRequestsScreen({ conversationId }: { conversationId: string }) {
  const nameOf = useNameOf();
  const { t } = useTranslation("chat");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const who = useWho(conversationId);
  const requests = useQuery(groupInviteQueries.requests(inviteClient, conversationId));
  const asking = useDecided(
    requests.data ?? [],
    ({ user, createdAt }) => `${personId(user)}:${toMillis(createdAt)}`,
  );
  const respond = useMutation({
    mutationFn: ({
      request,
      approve,
    }: {
      request: groupInvites.GroupJoinRequest;
      approve: boolean;
    }) =>
      asking.hold(
        inviteClient().respondToGroupJoinRequest({
          conversationId,
          userId: personId(request.user) ?? "",
          approve,
        }),
        request,
      ),
    onSuccess: (_answer, { request, approve }) => {
      asking.decide(request, t(approve ? "invite.letIn" : "invite.turnedAway"));
      say(CHAT_ANSWERS, approve ? "invite.approved" : "invite.declined", {
        name: nameOf({ user: who(request.user) }),
      });
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "chat" })),
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: chatKeys.joinRequests(conversationId) }),
        queryClient.invalidateQueries({ queryKey: chatKeys.members(conversationId) }),
      ]),
  });
  if (notRead(requests)) return <NotRead query={requests} namespace="chat" />;
  return (
    <Page testID="join-requests" refresh={() => requests.refetch()}>
      <Text className="px-1 text-sm leading-5 text-ink-soft">{t("invite.requestsLead")}</Text>
      {asking.rows.length ? (
        <Section>
          {asking.rows.map((request) => {
            const user = who(request.user);
            const name = nameOf({ user });
            const id = user && mentionNameOf(user);
            return (
              <UserRow
                key={personId(request.user)}
                testID={`request-${id}`}
                user={user}
                detail={request.message ? dateTime(toMillis(request.createdAt)) : undefined}
                note={
                  request.message ? (
                    <Text className="text-sm text-ink">{request.message}</Text>
                  ) : (
                    dateTime(toMillis(request.createdAt))
                  )
                }
              >
                <DecisionPlace said={asking.saidOf(request)}>
                  <View className="flex-row gap-3">
                    <IconButton
                      testID={`approve-${id}`}
                      label={t("invite.approve", { name })}
                      icon={<Check size={22} color={colors["word-success"]} />}
                      disabled={asking.sendingOf(request)}
                      onPress={() => respond.mutate({ request, approve: true })}
                    />
                    <IconButton
                      testID={`decline-${id}`}
                      label={t("invite.decline", { name })}
                      icon={<X size={22} color={colors["ink-soft"]} />}
                      disabled={asking.sendingOf(request)}
                      onPress={() => respond.mutate({ request, approve: false })}
                    />
                  </View>
                </DecisionPlace>
              </UserRow>
            );
          })}
        </Section>
      ) : (
        <EmptyState emoji="🚪" title={t("invite.requestsNone")} />
      )}
    </Page>
  );
}
