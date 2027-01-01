import { useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { federation } from "@tokuly/api";
import type { DecidedList } from "@tokuly/core/decided";
import { dropFollowRequest, federationQueries } from "@tokuly/core/federation";
import { FEDERATION_ANSWERS } from "@tokuly/core/federation/answers";
import { followKeys, refreshFollows } from "@tokuly/core/friends";
import { Check } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Button } from "#/components/button";
import { DecisionPlace } from "#/components/decided";
import { LoadMore } from "#/components/load-more";
import { toast } from "#/components/toast";
import { asAccount } from "#/features/session/as-account";
import { requestAnswered } from "#/lib/announced";
import { api } from "#/lib/api";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { RemoteAccountRow } from "./remote-account";

export const federationClient = () => api().service(federation.FederationService);

/** Accounts on other servers that ask to follow the viewer's locked account. */
export const useRemoteFollowRequests = () =>
  useInfiniteQuery(federationQueries.followRequests(federationClient));

/** Their rows, to approve or decline; nothing when nobody there asks. */
export function RemoteFollowRequests({
  query,
  asking,
}: {
  query: ReturnType<typeof useRemoteFollowRequests>;
  asking: DecidedList<federation.RemoteFollowRequest>;
}) {
  const { t } = useTranslation("follows");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const respond = useMutation({
    mutationFn: ({
      request,
      approve,
    }: {
      request: federation.RemoteFollowRequest;
      approve: boolean;
    }) =>
      asAccount(() =>
        asking.hold(
          federationClient().respondRemoteFollowRequest({ requestId: request.id, approve }),
          request,
        ),
      ),
    onSuccess: (result, { request, approve }) => {
      if (result === undefined) return;
      requestAnswered("follow", request.account?.id);
      asking.decide(request, t(approve ? "requests.approved" : "requests.declined"));
      queryClient.setQueryData(
        followKeys.remoteRequests,
        (data: Parameters<typeof dropFollowRequest>[0]) => dropFollowRequest(data, request.id),
      );
      say(FEDERATION_ANSWERS, approve ? "follows:requests.approved" : "follows:requests.declined");
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "follows" })),
    // One that is gone by now leaves the list too.
    onSettled: () => refreshFollows(queryClient),
  });
  if (!asking.rows.length) return null;
  return (
    <View testID="remote-follow-requests">
      <Text className="px-4 pt-3 pb-1 text-xs font-black text-ink-soft">
        {t("requests.elsewhere")}
      </Text>
      {asking.rows.map((request) => {
        const { id, account } = request;
        if (!account) return null;
        const name = account.address.replace(/^@/, "");
        return (
          // On the same ground as the requests of people here, above.
          <View key={id} className="border-b border-line bg-surface">
            <RemoteAccountRow
              testID={`remote-follow-request-${name}`}
              account={account}
              suspended={false}
            >
              <DecisionPlace said={asking.saidOf(request)}>
                <View className="flex-row gap-1.5">
                  <Button
                    size="sm"
                    testID={`remote-follow-approve-${name}`}
                    icon={<Check size={16} color={colors["on-brand"]} />}
                    disabled={asking.sendingOf(request)}
                    onPress={() => respond.mutate({ request, approve: true })}
                  >
                    {t("requests.approve")}
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    testID={`remote-follow-decline-${name}`}
                    disabled={asking.sendingOf(request)}
                    onPress={() => respond.mutate({ request, approve: false })}
                  >
                    {t("requests.decline")}
                  </Button>
                </View>
              </DecisionPlace>
            </RemoteAccountRow>
          </View>
        );
      })}
      <LoadMore query={query} button />
      <Text className="px-4 pt-1 text-xs text-ink-faint">{t("requests.told")}</Text>
    </View>
  );
}
