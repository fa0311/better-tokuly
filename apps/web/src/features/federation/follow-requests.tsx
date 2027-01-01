import { useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { federation } from "@tokuly/api";
import { dropFollowRequest, federationQueries } from "@tokuly/core/federation";
import { FEDERATION_ANSWERS } from "@tokuly/core/federation/answers";
import { followKeys, refreshFollows } from "@tokuly/core/friends";
import { Check } from "lucide-react";
import { toast } from "sonner";
import { DecisionPlace, type useDecided } from "#/components/decided";
import { Heading } from "#/components/ui/block";
import { Button } from "#/components/ui/button";
import { LoadMore } from "#/components/ui/load-more";
import { requestAnswered } from "#/lib/announced";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { federationClient } from "./data";
import { RemoteInitial, RemoteRow } from "./remote-account";

/** Accounts on other servers that ask to follow the viewer's locked account. */
export const useRemoteFollowRequests = () =>
  useInfiniteQuery(federationQueries.followRequests(federationClient));

/** Their rows, to approve or decline; nothing when nobody there asks. */
export function RemoteFollowRequests({
  query,
  asking,
}: {
  query: ReturnType<typeof useRemoteFollowRequests>;
  asking: ReturnType<typeof useDecided<federation.RemoteFollowRequest>>;
}) {
  const { t } = useTranslation("follows");
  const queryClient = useQueryClient();
  const respond = useMutation({
    mutationFn: ({
      request,
      approve,
    }: {
      request: federation.RemoteFollowRequest;
      approve: boolean;
    }) =>
      asking.hold(
        federationClient().respondRemoteFollowRequest({ requestId: request.id, approve }),
        request,
      ),
    onSuccess: (_, { request, approve }) => {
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
    <div data-testid="remote-follow-requests">
      <Heading level={4} className="px-3 pt-3 pb-1">
        {t("requests.elsewhere")}
      </Heading>
      {asking.rows.map(
        (request) =>
          request.account && (
            <div
              key={request.id}
              data-testid="remote-follow-request"
              className="flex items-center gap-3 rounded-2xl px-3 py-2.5"
            >
              <RemoteInitial account={request.account} />
              <RemoteRow account={request.account} suspended={false} bot={request.account.bot} link>
                <DecisionPlace
                  said={asking.saidOf(request)}
                  sending={asking.sendingOf(request)}
                  className="text-sm"
                >
                  <span className="flex gap-1.5">
                    <Button
                      size="sm"
                      variant="lime"
                      icon={<Check className="size-4" />}
                      onClick={() => respond.mutate({ request, approve: true })}
                    >
                      {t("requests.approve")}
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => respond.mutate({ request, approve: false })}
                    >
                      {t("requests.decline")}
                    </Button>
                  </span>
                </DecisionPlace>
              </RemoteRow>
            </div>
          ),
      )}
      <LoadMore query={query} />
      <p className="px-3 pt-1 text-xs text-ink-faint">{t("requests.told")}</p>
    </div>
  );
}
