import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { social } from "@tokuly/api";
import { followRequestCount, refreshFollows } from "@tokuly/core/friends";
import { FRIENDS_ANSWERS } from "@tokuly/core/friends/answers";
import { dropFollowRequest, followRequestsQuery } from "@tokuly/core/friends/follow-lists";
import { router, Stack } from "expo-router";
import { Check, Settings } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Heading } from "#/components/block";
import { Button } from "#/components/button";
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

/** A write about one request, as the account that pressed; the request leaves its list. */
function useRequestWrite<T extends { requestId: string }>(
  direction: social.FollowRequestDirection,
  send: (input: T) => Promise<unknown>,
  onDone: (input: T) => void,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: T) => asAccount(() => send(input)),
    onSuccess: (result, input) => {
      if (result === undefined) return;
      dropFollowRequest(queryClient, direction, input.requestId);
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
  const respond = useRequestWrite(
    INCOMING,
    ({ requestId, approve }: { requestId: string; from: string; approve: boolean }) =>
      followClient().respondFollowRequest({ requestId, approve }),
    ({ from, approve }) => {
      requestAnswered("follow", from);
      say(FRIENDS_ANSWERS, approve ? "requests.approved" : "requests.declined");
    },
  );
  const cancel = useRequestWrite(
    OUTGOING,
    ({ requestId }: { requestId: string }) => followClient().cancelFollowRequest({ requestId }),
    () => say(FRIENDS_ANSWERS, "toast.withdrawn"),
  );
  const incomingRows = incoming.data?.pages.flatMap((page) => page.requests) ?? [];
  const nobodyElsewhere = !elsewhere.data?.pages.some((page) => page.requests.length > 0);
  const outgoingRows = outgoing.data?.pages.flatMap((page) => page.requests) ?? [];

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
          ) : incomingRows.length ? (
            incomingRows.map(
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
                    <View className="flex-row gap-1.5">
                      <Button
                        size="sm"
                        testID={`follow-approve-${request.from.handle}`}
                        icon={<Check size={16} color={colors["on-brand"]} />}
                        disabled={respond.isPending}
                        onPress={() =>
                          respond.mutate({
                            requestId: request.id,
                            from: request.from?.id ?? "",
                            approve: true,
                          })
                        }
                      >
                        {t("requests.approve")}
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        testID={`follow-decline-${request.from.handle}`}
                        disabled={respond.isPending}
                        onPress={() =>
                          respond.mutate({
                            requestId: request.id,
                            from: request.from?.id ?? "",
                            approve: false,
                          })
                        }
                      >
                        {t("requests.decline")}
                      </Button>
                    </View>
                  </UserRow>
                ),
            )
          ) : (
            nobodyElsewhere &&
            !elsewhere.isLoadingError && (
              <Text className="px-4 py-3 text-sm text-ink-soft">{t("requests.emptyIncoming")}</Text>
            )
          )}
          <LoadMore query={incoming} button />
          {incomingRows.length > 0 && (
            <Text className="px-4 pt-1 text-xs text-ink-faint">{t("requests.silent")}</Text>
          )}
          {elsewhere.isLoadingError ? (
            <NotRead compact query={elsewhere} loading={null} namespace="follows" />
          ) : (
            !incoming.isPending && <RemoteFollowRequests query={elsewhere} />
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
          ) : outgoingRows.length ? (
            outgoingRows.map(
              (request) =>
                request.to && (
                  <UserRow
                    key={request.id}
                    testID={`follow-request-sent-${request.to.handle}`}
                    user={request.to}
                  >
                    <Button
                      size="sm"
                      variant="secondary"
                      testID={`follow-cancel-${request.to.handle}`}
                      disabled={cancel.isPending}
                      onPress={() => cancel.mutate({ requestId: request.id })}
                    >
                      {t("requests.cancel")}
                    </Button>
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
