import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { community } from "@tokuly/api";
import { communityKeys } from "@tokuly/core/community";
import { COMMUNITY_ANSWERS } from "@tokuly/core/community/answers";
import { toast } from "sonner";
import { DecisionPlace, useDecided } from "#/components/decided";
import { UserRow } from "#/components/identity";
import { Button } from "#/components/ui/button";
import { Fact, Facts } from "#/components/ui/facts";
import { LoadMore } from "#/components/ui/load-more";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Notice } from "#/components/ui/notice";
import { EmptyState, Skeleton } from "#/components/ui/page";
import { EmojiText } from "#/features/emoji";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { communityClient, NS, useJoinRequests } from "../api";
import { Age } from "../parts";

/** People asking to join, oldest first, with their answers. */
export function RequestsSection({ community: c }: { community: community.Community }) {
  const { t } = useTranslation(NS);
  const queryClient = useQueryClient();
  const requests = useJoinRequests(c.id);
  const asking = useDecided(requests.items ?? [], ({ id }) => id);
  const respond = useMutation({
    mutationFn: ({ request, approve }: { request: community.JoinRequest; approve: boolean }) =>
      asking.hold(
        communityClient().respondJoinRequest({ requestId: request.id, approve }),
        request,
      ),
    onSuccess: (_, { request, approve }) => {
      asking.decide(request, t(approve ? "manage.requests.approved" : "manage.requests.declined"));
      void queryClient.invalidateQueries({ queryKey: communityKeys.requests(c.id) });
      void queryClient.invalidateQueries({ queryKey: communityKeys.memberLists(c.id) });
      void queryClient.invalidateQueries({ queryKey: communityKeys.communities });
      say(COMMUNITY_ANSWERS, approve ? "manage.requests.approved" : "manage.requests.declined");
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: NS })),
  });
  if (notRead(requests))
    return <NotRead query={requests} loading={<Skeleton className="h-32" />} namespace={NS} />;
  if (asking.rows.length === 0) return <EmptyState emoji="📭" title={t("manage.requests.empty")} />;
  return (
    <div className="flex flex-col gap-3">
      <Notice>{t("manage.requests.hint")}</Notice>
      {asking.rows.map((request) => (
        <article key={request.id} className="rounded-card bg-surface p-4">
          <UserRow
            user={request.user}
            detail={<Age ms={Number(request.createdAt?.seconds ?? 0n) * 1000} />}
          />
          {request.answers.length > 0 && (
            <Facts className="mt-3 rounded-2xl bg-surface-2 px-3 text-sm">
              {request.answers.map((answer, index) => (
                <Fact key={index} stack label={answer.question}>
                  <span className="font-normal whitespace-pre-wrap">
                    <EmojiText text={answer.answer} />
                  </span>
                </Fact>
              ))}
            </Facts>
          )}
          <DecisionPlace said={asking.saidOf(request)} className="mt-3">
            <div className="flex justify-end gap-2">
              <Button
                variant="ghost"
                size="sm"
                disabled={respond.isPending}
                onClick={() => respond.mutate({ request, approve: false })}
              >
                {t("manage.requests.decline")}
              </Button>
              <Button
                variant="lime"
                size="sm"
                disabled={respond.isPending}
                onClick={() => respond.mutate({ request, approve: true })}
              >
                {t("manage.requests.approve")}
              </Button>
            </div>
          </DecisionPlace>
        </article>
      ))}
      <LoadMore query={requests} />
    </div>
  );
}
