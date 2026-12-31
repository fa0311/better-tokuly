import { useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { social } from "@tokuly/api";
import { FRIENDS_ANSWERS } from "@tokuly/core/friends/answers";
import { dropFollowRequest, followRequestsQuery } from "@tokuly/core/friends/follow-lists";
import { Check, Settings } from "lucide-react";
import { toast } from "sonner";
import { DecisionPlace, useDecided } from "#/components/decided";
import { UserRow } from "#/components/identity";
import { Heading } from "#/components/ui/block";
import { Button } from "#/components/ui/button";
import { Held } from "#/components/ui/held";
import { LoadMore } from "#/components/ui/load-more";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Page } from "#/components/ui/page";
import { RemoteFollowRequests, useRemoteFollowRequests } from "#/features/federation";
import { requestAnswered } from "#/lib/announced";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { followClient, refreshFollows, useFollowPushes } from "./follow-data";
import { RowsSkeleton } from "./parts";

const NS = { namespace: "follows" };

/**
 * Follow requests: people asking to follow the viewer's locked account
 * (承認 / 削除 — declining is silent), those on other servers under them, and the requests the
 * viewer sent.
 */
export function FollowRequests() {
  const { t } = useTranslation("follows");
  const queryClient = useQueryClient();
  useFollowPushes();
  const incoming = useInfiniteQuery(
    followRequestsQuery(followClient, social.FollowRequestDirection.INCOMING),
  );
  const elsewhere = useRemoteFollowRequests();
  const outgoing = useInfiniteQuery(
    followRequestsQuery(followClient, social.FollowRequestDirection.OUTGOING),
  );
  const asking = useDecided(
    incoming.data?.pages.flatMap((page) => page.requests) ?? [],
    ({ id }) => id,
  );
  const askingElsewhere = useDecided(
    elsewhere.data?.pages.flatMap((page) => page.requests) ?? [],
    ({ id }) => id,
  );
  const asked = useDecided(
    outgoing.data?.pages.flatMap((page) => page.requests) ?? [],
    ({ id }) => id,
  );

  const respond = useMutation({
    mutationFn: ({ request, approve }: { request: social.FollowRequestEntry; approve: boolean }) =>
      followClient().respondFollowRequest({ requestId: request.id, approve }),
    onMutate: () => asking,
    onSuccess: (_, input, at) => {
      requestAnswered("follow", input.request.from?.id);
      at.decide(input.request, t(input.approve ? "requests.approved" : "requests.declined"));
      dropFollowRequest(queryClient, social.FollowRequestDirection.INCOMING, input.request.id);
      say(FRIENDS_ANSWERS, input.approve ? "requests.approved" : "requests.declined");
      return refreshFollows(queryClient);
    },
    onError: (error) => toast.error(errorMessage(error, NS)),
  });
  const cancel = useMutation({
    mutationFn: (request: social.FollowRequestEntry) =>
      followClient().cancelFollowRequest({ requestId: request.id }),
    onMutate: () => asked,
    onSuccess: (_, request, at) => {
      at.decide(request, t("toast.withdrawn"));
      dropFollowRequest(queryClient, social.FollowRequestDirection.OUTGOING, request.id);
      say(FRIENDS_ANSWERS, "toast.withdrawn");
      return refreshFollows(queryClient);
    },
    onError: (error) => toast.error(errorMessage(error, NS)),
  });

  return (
    <div className="flex flex-col gap-6" data-testid="follow-requests">
      <section>
        <Heading level={4} className="px-3 pb-1">
          {t("requests.incoming")}
        </Heading>
        {/* The two are one list to the person: neither is shown before both have answered. */}
        {incoming.isPending || elsewhere.isPending ? (
          <Held>
            <RowsSkeleton />
          </Held>
        ) : notRead(incoming) ? (
          <NotRead compact namespace={NS.namespace} query={[incoming, elsewhere]} />
        ) : asking.rows.length ? (
          <>
            {asking.rows.map(
              (request) =>
                request.from && (
                  <UserRow
                    key={request.id}
                    data-testid="follow-request"
                    user={request.from}
                    note={
                      request.knownFollowerCount > 0
                        ? t("requests.known", { count: request.knownFollowerCount })
                        : undefined
                    }
                    className="rounded-2xl px-3 py-2.5"
                  >
                    <DecisionPlace said={asking.saidOf(request)} className="text-sm">
                      <span className="flex gap-1.5">
                        <Button
                          size="sm"
                          variant="lime"
                          icon={<Check className="size-4" />}
                          disabled={respond.isPending}
                          onClick={() => respond.mutate({ request, approve: true })}
                        >
                          {t("requests.approve")}
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          disabled={respond.isPending}
                          onClick={() => respond.mutate({ request, approve: false })}
                        >
                          {t("requests.decline")}
                        </Button>
                      </span>
                    </DecisionPlace>
                  </UserRow>
                ),
            )}
            <LoadMore query={incoming} />
            <p className="px-3 pt-1 text-xs text-ink-faint">{t("requests.silent")}</p>
          </>
        ) : (
          askingElsewhere.rows.length === 0 &&
          !elsewhere.isLoadingError && (
            <p className="px-3 py-4 text-sm text-ink-faint">{t("requests.emptyIncoming")}</p>
          )
        )}
        {incoming.isPending || elsewhere.isPending ? null : elsewhere.isLoadingError ? (
          !notRead(incoming) && <NotRead compact namespace={NS.namespace} query={elsewhere} />
        ) : (
          <RemoteFollowRequests query={elsewhere} asking={askingElsewhere} />
        )}
      </section>
      <section>
        <Heading level={4} className="px-3 pb-1">
          {t("requests.outgoing")}
        </Heading>
        {notRead(outgoing) ? (
          <NotRead
            compact
            namespace={NS.namespace}
            query={outgoing}
            loading={
              <Held>
                <RowsSkeleton />
              </Held>
            }
          />
        ) : asked.rows.length ? (
          <>
            {asked.rows.map(
              (request) =>
                request.to && (
                  <UserRow
                    key={request.id}
                    data-testid="follow-request-sent"
                    user={request.to}
                    className="rounded-2xl px-3 py-2.5"
                  >
                    <DecisionPlace said={asked.saidOf(request)} className="text-sm">
                      <Button
                        size="sm"
                        variant="secondary"
                        disabled={cancel.isPending}
                        onClick={() => cancel.mutate(request)}
                      >
                        {t("requests.cancel")}
                      </Button>
                    </DecisionPlace>
                  </UserRow>
                ),
            )}
            <LoadMore query={outgoing} />
          </>
        ) : (
          <p className="px-3 py-4 text-sm text-ink-faint">{t("requests.emptyOutgoing")}</p>
        )}
      </section>
    </div>
  );
}

/** `/friends/follow-requests`: where the follow-request notification leads. */
export function FollowRequestsScreen() {
  const { t } = useTranslation("follows");
  return (
    <Page
      title={t("requests.title")}
      back={{ fallback: "/friends" }}
      actions={
        <Link
          to="/settings/follows"
          aria-label={t("settings.title")}
          className="grid size-9 place-items-center rounded-full hover:bg-surface-2"
        >
          <Settings className="size-5" />
        </Link>
      }
    >
      <FollowRequests />
    </Page>
  );
}
