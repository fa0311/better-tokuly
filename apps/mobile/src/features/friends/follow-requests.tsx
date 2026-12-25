import {
  type InfiniteData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { social } from "@tokuly/api";
import { followKeys, followRequestCount, refreshFollows } from "@tokuly/core/friends";
import { router, Stack } from "expo-router";
import { Check, Settings } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Button } from "#/components/button";
import { IconButton } from "#/components/icon-button";
import { UserRow } from "#/components/identity";
import { LoadMore } from "#/components/load-more";
import { LoadFailed, Page, Spinner } from "#/components/page";
import { toast } from "#/components/toast";
import {
  federationClient,
  RemoteFollowRequests,
  useRemoteFollowRequests,
} from "#/features/federation/follow-requests";
import { asAccount } from "#/features/session/as-account";
import { errorMessage } from "#/lib/errors";
import { useTheme } from "#/lib/theme";
import { followClient } from "./data";

const { INCOMING, OUTGOING } = social.FollowRequestDirection;
type Pages = InfiniteData<social.ListFollowRequestsResponse>;

function useRequestList(direction: social.FollowRequestDirection) {
  return useInfiniteQuery({
    queryKey: followKeys.requestList(direction),
    queryFn: ({ pageParam }) =>
      followClient().listFollowRequests({ direction, page: { limit: 30, cursor: pageParam } }),
    initialPageParam: "",
    getNextPageParam: (last) => last.page?.nextCursor || undefined,
  });
}

/** Takes one request out of a loaded list at once (the lists are read again behind it). */
const dropRequest = (data: Pages | undefined, requestId: string) =>
  data && {
    ...data,
    pages: data.pages.map((page) => ({
      ...page,
      requests: page.requests.filter((request) => request.id !== requestId),
    })),
  };

/** A write about one request, as the account that pressed; the request leaves its list. */
function useRequestWrite<T extends { requestId: string }>(
  direction: social.FollowRequestDirection,
  send: (input: T) => Promise<unknown>,
  done: (input: T) => string,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: T) => asAccount(() => send(input)),
    onSuccess: (result, input) => {
      if (result === undefined) return;
      queryClient.setQueryData<Pages>(followKeys.requestList(direction), (data) =>
        dropRequest(data, input.requestId),
      );
      toast.success(done(input));
      return refreshFollows(queryClient);
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "follows" })),
  });
}

/** How many wait for the viewer to approve their follow, here and elsewhere (the requests tab's badge). */
export function useFollowRequestCount(): number {
  return useQuery(followRequestCount(followClient, federationClient)).data ?? 0;
}

function SectionTitle({ children }: { children: string }) {
  return <Text className="px-4 pt-4 pb-1 text-xs font-black text-ink-soft">{children}</Text>;
}

/**
 * Follow requests, as the web's: people asking to follow the viewer's locked
 * account (承認 / 削除 — declining is silent), those on other servers under them, and the requests the
 * viewer sent.
 */
export function FollowRequests() {
  const { t } = useTranslation("follows");
  const { colors } = useTheme();
  const incoming = useRequestList(INCOMING);
  const elsewhere = useRemoteFollowRequests();
  const outgoing = useRequestList(OUTGOING);
  const respond = useRequestWrite(
    INCOMING,
    (input: { requestId: string; approve: boolean }) => followClient().respondFollowRequest(input),
    ({ approve }) => (approve ? t("requests.approved") : t("requests.declined")),
  );
  const cancel = useRequestWrite(
    OUTGOING,
    ({ requestId }: { requestId: string }) => followClient().cancelFollowRequest({ requestId }),
    () => t("toast.withdrawn"),
  );
  const incomingRows = incoming.data?.pages.flatMap((page) => page.requests) ?? [];
  const nobodyElsewhere = !elsewhere.data?.pages.some((page) => page.requests.length > 0);
  const outgoingRows = outgoing.data?.pages.flatMap((page) => page.requests) ?? [];

  return (
    <View testID="follow-requests" className="gap-2">
      <View>
        <SectionTitle>{t("requests.incoming")}</SectionTitle>
        {incoming.isPending || elsewhere.isPending ? (
          <Spinner />
        ) : incoming.isLoadingError ? (
          <LoadFailed
            compact
            error={incoming.error}
            namespace="follows"
            retry={() => void incoming.refetch()}
          />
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
                      onPress={() => respond.mutate({ requestId: request.id, approve: true })}
                    >
                      {t("requests.approve")}
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      testID={`follow-decline-${request.from.handle}`}
                      disabled={respond.isPending}
                      onPress={() => respond.mutate({ requestId: request.id, approve: false })}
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
          <LoadFailed
            compact
            error={elsewhere.error}
            namespace="follows"
            retry={() => void elsewhere.refetch()}
          />
        ) : (
          !incoming.isPending && <RemoteFollowRequests query={elsewhere} />
        )}
      </View>
      <View>
        <SectionTitle>{t("requests.outgoing")}</SectionTitle>
        {outgoing.isPending ? (
          <Spinner />
        ) : outgoing.isLoadingError ? (
          <LoadFailed
            compact
            error={outgoing.error}
            namespace="follows"
            retry={() => void outgoing.refetch()}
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
