import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { social } from "@tokuly/api";
import type { DecidedList } from "@tokuly/core/decided";
import { followRequestCount, refreshFollows } from "@tokuly/core/friends";
import { FRIENDS_ANSWERS } from "@tokuly/core/friends/answers";
import { dropFollowRequest, followRequestsQuery } from "@tokuly/core/friends/follow-lists";
import { router, Stack } from "expo-router";
import { Check, Settings } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Heading } from "#/components/block";
import { Button } from "#/components/button";
import { DecisionPlace, useDecided } from "#/components/decided";
import { FillsDown, Held } from "#/components/held";
import { IconButton } from "#/components/icon-button";
import { UserRow } from "#/components/identity";
import { LoadMore } from "#/components/load-more";
import { NotRead, notRead, Page, Spinner } from "#/components/page";
import { toast } from "#/components/toast";
import {
  federationClient,
  RemoteFollowRequests,
  useRemoteFollowRequests,
} from "#/features/federation/follow-requests";
import { asAccount } from "#/features/session/as-account";
import { requestAnswered } from "#/lib/announced";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { followClient } from "./data";

const { INCOMING, OUTGOING } = social.FollowRequestDirection;

/** A write about one request, as the account that pressed; the request is told in its place in `asked`, its list. */
function useRequestWrite<T extends { request: social.FollowRequestEntry }>(
  direction: social.FollowRequestDirection,
  asked: DecidedList<social.FollowRequestEntry>,
  said: (input: T) => string,
  send: (input: T) => Promise<unknown>,
  onDone: (input: T) => void,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: T) => asAccount(() => asked.hold(send(input), input.request)),
    onSuccess: (result, input) => {
      if (result === undefined) return;
      asked.decide(input.request, said(input));
      dropFollowRequest(queryClient, direction, input.request.id);
      onDone(input);
      return refreshFollows(queryClient);
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "follows" })),
  });
}

/** How many wait for the viewer to approve their follow, here and elsewhere (the requests tab's badge). */
export function useFollowRequestCount(): number {
  return useQuery(followRequestCount(followClient, federationClient)).data ?? 0;
}

/**
 * Follow requests, as the web's: people asking to follow the viewer's locked
 * account (承認 / 削除 — declining is silent), those on other servers under them, and the requests the
 * viewer sent.
 */
export function FollowRequests() {
  const { t } = useTranslation("follows");
  const { colors } = useTheme();
  const incoming = useInfiniteQuery(followRequestsQuery(followClient, INCOMING));
  const elsewhere = useRemoteFollowRequests();
  const outgoing = useInfiniteQuery(followRequestsQuery(followClient, OUTGOING));
  const byId = ({ id }: { id: string }) => id;
  const asking = useDecided(incoming.data?.pages.flatMap((page) => page.requests) ?? [], byId);
  const askingElsewhere = useDecided(
    elsewhere.data?.pages.flatMap((page) => page.requests) ?? [],
    byId,
  );
  const asked = useDecided(outgoing.data?.pages.flatMap((page) => page.requests) ?? [], byId);
  const respond = useRequestWrite(
    INCOMING,
    asking,
    ({ approve }) => t(approve ? "requests.approved" : "requests.declined"),
    ({ request, approve }: { request: social.FollowRequestEntry; approve: boolean }) =>
      followClient().respondFollowRequest({ requestId: request.id, approve }),
    ({ request, approve }) => {
      requestAnswered("follow", request.from?.id);
      say(FRIENDS_ANSWERS, approve ? "requests.approved" : "requests.declined");
    },
  );
  const cancel = useRequestWrite(
    OUTGOING,
    asked,
    () => t("toast.withdrawn"),
    ({ request }: { request: social.FollowRequestEntry }) =>
      followClient().cancelFollowRequest({ requestId: request.id }),
    () => say(FRIENDS_ANSWERS, "toast.withdrawn"),
  );

  return (
    <View testID="follow-requests" className="gap-2">
      <FillsDown>
        <View>
          <View className="px-4 pt-4 pb-1">
            <Heading level={4}>{t("requests.incoming")}</Heading>
          </View>
          {incoming.isPending || elsewhere.isPending ? (
            <Held>
              <Spinner />
            </Held>
          ) : incoming.isLoadingError ? (
            <NotRead compact query={incoming} loading={null} namespace="follows" />
          ) : asking.rows.length ? (
            asking.rows.map(
              (request) =>
                request.from && (
                  <UserRow
                    key={request.id}
                    testID={`follow-request-${request.from.handle}`}
                    user={request.from}
                    note={
                      request.knownFollowerCount > 0
                        ? t("requests.known", { count: request.knownFollowerCount })
                        : undefined
                    }
                  >
                    <DecisionPlace said={asking.saidOf(request)}>
                      <View className="flex-row gap-1.5">
                        <Button
                          size="sm"
                          testID={`follow-approve-${request.from.handle}`}
                          icon={<Check size={16} color={colors["on-brand"]} />}
                          disabled={asking.sendingOf(request)}
                          onPress={() => respond.mutate({ request, approve: true })}
                        >
                          {t("requests.approve")}
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          testID={`follow-decline-${request.from.handle}`}
                          disabled={asking.sendingOf(request)}
                          onPress={() => respond.mutate({ request, approve: false })}
                        >
                          {t("requests.decline")}
                        </Button>
                      </View>
                    </DecisionPlace>
                  </UserRow>
                ),
            )
          ) : (
            askingElsewhere.rows.length === 0 &&
            !elsewhere.isLoadingError && (
              <Text className="px-4 py-3 text-sm text-ink-soft">{t("requests.emptyIncoming")}</Text>
            )
          )}
          <LoadMore query={incoming} button />
          {asking.rows.length > 0 && (
            <Text className="px-4 pt-1 text-xs text-ink-faint">{t("requests.silent")}</Text>
          )}
          {elsewhere.isLoadingError ? (
            <NotRead compact query={elsewhere} loading={null} namespace="follows" />
          ) : (
            !incoming.isPending && (
              <RemoteFollowRequests query={elsewhere} asking={askingElsewhere} />
            )
          )}
        </View>
        <View>
          <View className="px-4 pt-4 pb-1">
            <Heading level={4}>{t("requests.outgoing")}</Heading>
          </View>
          {notRead(outgoing) ? (
            <NotRead
              query={outgoing}
              loading={
                <Held>
                  <Spinner />
                </Held>
              }
              compact
              namespace="follows"
            />
          ) : asked.rows.length ? (
            asked.rows.map(
              (request) =>
                request.to && (
                  <UserRow
                    key={request.id}
                    testID={`follow-request-sent-${request.to.handle}`}
                    user={request.to}
                  >
                    <DecisionPlace said={asked.saidOf(request)}>
                      <Button
                        size="sm"
                        variant="secondary"
                        testID={`follow-cancel-${request.to.handle}`}
                        disabled={asked.sendingOf(request)}
                        onPress={() => cancel.mutate({ request })}
                      >
                        {t("requests.cancel")}
                      </Button>
                    </DecisionPlace>
                  </UserRow>
                ),
            )
          ) : (
            <Text className="px-4 py-3 text-sm text-ink-soft">{t("requests.emptyOutgoing")}</Text>
          )}
          <LoadMore query={outgoing} button />
        </View>
      </FillsDown>
    </View>
  );
}

/** `/friends/follow-requests`: where the follow-request notification leads. */
export function FollowRequestsScreen() {
  const { t } = useTranslation("follows");
  const { colors } = useTheme();
  return (
    <Page testID="follow-requests-screen">
      <Stack.Screen
        options={{
          title: t("requests.title"),
          headerRight: () => (
            <IconButton
              testID="follow-settings"
              label={t("settings.title")}
              icon={<Settings size={22} color={colors.ink} />}
              onPress={() => router.push("/settings/follows")}
            />
          ),
        }}
      />
      <View className="-mx-4">
        <FollowRequests />
      </View>
    </Page>
  );
}
