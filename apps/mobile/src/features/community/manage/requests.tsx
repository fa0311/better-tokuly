import { useQueryClient } from "@tanstack/react-query";
import { community, toMillis } from "@tokuly/api";
import { communityKeys, dropFromList } from "@tokuly/core/community";
import { COMMUNITY_ANSWERS } from "@tokuly/core/community/answers";
import { compactAge } from "@tokuly/core/format";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Button } from "#/components/button";
import { DecisionPlace, useDecided } from "#/components/decided";
import { UserRow } from "#/components/identity";
import { Notice } from "#/components/notice";
import { RowBlock } from "#/components/page";
import { useEmojiText } from "#/features/emoji/emoji-text";
import { say } from "#/lib/say";
import { itemsOf, NS, useJoinRequests } from "../data";
import { StaffList } from "./list";
import { useStaffWrite } from "./write";

/** People asking to join, oldest first, with their answers. */
export function RequestsSection({ community: c }: { community: community.Community }) {
  const { t, i18n } = useTranslation(NS);
  const emojiText = useEmojiText();
  const queryClient = useQueryClient();
  const requests = useJoinRequests(c.id);
  const asking = useDecided(itemsOf(requests.data), ({ id }) => id);
  const respond = useStaffWrite(
    `requests-${c.id}`,
    (
      account,
      {
        request,
        approve,
      }: {
        request: community.JoinRequest;
        approve: boolean;
      },
    ) =>
      asking.hold(
        account.api
          .service(community.CommunityService)
          .respondJoinRequest({ requestId: request.id, approve }),
        request,
      ),
    (_, { request, approve }) => {
      asking.decide(request, t(approve ? "manage.requests.approved" : "manage.requests.declined"));
      dropFromList<community.JoinRequest>(
        queryClient,
        communityKeys.requests(c.id),
        ({ id }) => id === request.id,
      );
      void queryClient.invalidateQueries({ queryKey: communityKeys.memberLists(c.id) });
      void queryClient.invalidateQueries({ queryKey: communityKeys.communities });
      say(COMMUNITY_ANSWERS, approve ? "manage.requests.approved" : "manage.requests.declined");
    },
    { once: true },
  );
  return (
    <>
      <Notice>{t("manage.requests.hint")}</Notice>
      <StaffList
        testID="requests"
        query={requests}
        rows={asking.rows}
        empty={{ emoji: "📭", title: t("manage.requests.empty") }}
      >
        {(request) => {
          const asked = respond.asked?.request.id === request.id ? respond.asked : undefined;
          return (
            <RowBlock card key={request.id} testID={`request-${request.user?.handle}`}>
              <UserRow
                user={request.user}
                detail={
                  request.createdAt ? compactAge(i18n, toMillis(request.createdAt)) : undefined
                }
              />
              {request.answers.map((answer, index) => (
                <View key={index} className="mx-4 mb-3 gap-0.5 rounded-2xl bg-surface-2 px-3 py-2">
                  <Text className="text-xs font-bold text-ink-soft">{answer.question}</Text>
                  <Text className="text-sm text-ink">{emojiText(answer.answer, 16)}</Text>
                </View>
              ))}
              <DecisionPlace said={asking.saidOf(request)} className="px-4 pb-4">
                <View className="flex-row justify-end gap-2">
                  <Button
                    testID="request-decline"
                    size="sm"
                    variant="ghost"
                    loading={asked?.approve === false}
                    disabled={respond.isPending}
                    onPress={() => respond.write({ request, approve: false })}
                  >
                    {t("manage.requests.decline")}
                  </Button>
                  <Button
                    testID="request-approve"
                    size="sm"
                    variant="lime"
                    loading={asked?.approve === true}
                    disabled={respond.isPending}
                    onPress={() => respond.write({ request, approve: true })}
                  >
                    {t("manage.requests.approve")}
                  </Button>
                </View>
              </DecisionPlace>
            </RowBlock>
          );
        }}
      </StaffList>
    </>
  );
}
