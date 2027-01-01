import { friendListView, requestNote } from "@tokuly/core/friends";
import { Link, router } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Heading } from "#/components/block";
import { Button } from "#/components/button";
import { useDecided } from "#/components/decided";
import { UserRow, useNameOf } from "#/components/identity";
import { FlashList } from "#/components/list";
import { EmptyState, NotRead, notRead, Skeleton, Spinner } from "#/components/page";
import { SearchField } from "#/components/search-field";
import { TabPages, Tabs } from "#/components/tabs";
import { Nothing } from "#/features/create/nothing";
import { useEmojiText } from "#/features/emoji/emoji-text";
import { FriendRowActions } from "./actions";
import { useFriends, useIncomingRequests, useOutgoingRequests } from "./data";
import { FollowRequests, useFollowRequestCount } from "./follow-requests";
import { RequestActions } from "./requests";

type Tab = "friends" | "requests";

/**
 * Friends and the requests waiting on either side (friend and follow
 * requests, as on the web), with a way to add more.
 */
export function FriendsScreen({ tab: asked }: { tab?: string }) {
  const { t } = useTranslation("friends");
  const [tab, setTab] = useState<Tab>(asked === "requests" ? "requests" : "friends");
  const incoming = useIncomingRequests();
  const waiting = (incoming.data?.incomingCount ?? 0) + useFollowRequestCount();
  return (
    <View className="flex-1 bg-bg" testID="friends-screen">
      <View className="flex-row items-center justify-between gap-2 px-4 pt-3 pb-2">
        <Tabs
          testID="friends-tab"
          items={(["friends", "requests"] as const).map((key) => ({
            value: key,
            label: t(`tabs.${key}`),
            badge: key === "requests" ? waiting : undefined,
          }))}
          value={tab}
          onChange={setTab}
        />
        <Link href="/add-friend" asChild>
          <Button testID="friends-add" size="sm">
            {t("actions.add")}
          </Button>
        </Link>
      </View>
      <TabPages values={["friends", "requests"] as const} value={tab} onChange={setTab}>
        {(page) => (page === "friends" ? <FriendList /> : <RequestLists />)}
      </TabPages>
    </View>
  );
}

function FriendList() {
  const { t } = useTranslation(["friends", "profile"]);
  const emojiText = useEmojiText();
  const [filter, setFilter] = useState("");
  const friends = useFriends(filter.trim());
  const { data, isLoadingError } = friends;
  const view = friendListView(filter, data?.friends);
  if (isLoadingError && !filter)
    return <NotRead query={friends} loading={null} testID="friends-failed" />;
  if (view === "none") return <Nothing of="friends" />;
  return (
    <View className="flex-1">
      {/* Whether there is anybody to filter is not known yet: the field's place is kept. */}
      {view === "loading" && !filter ? (
        <Skeleton className="mx-4 mb-2 h-12 rounded-full" />
      ) : (
        <View className="mx-4 mb-2">
          <SearchField
            testID="friends-filter"
            value={filter}
            onChange={setFilter}
            placeholder={t("list.filter")}
          />
        </View>
      )}
      {isLoadingError ? (
        <NotRead query={friends} loading={null} testID="friends-failed" />
      ) : view === "loading" ? (
        <Spinner />
      ) : (
        <FlashList
          data={data?.friends ?? []}
          ListHeaderComponent={
            view === "noMatch" ? undefined : (
              <Text testID="friends-count" className="px-4 pb-1 text-xs font-bold text-ink-faint">
                {t("list.count", { count: data?.total ?? 0 })}
              </Text>
            )
          }
          keyExtractor={(friend) => friend.user?.id ?? ""}
          renderItem={({ item }) => (
            <UserRow
              user={item.user}
              online={item.online}
              nickname={item.nickname}
              note={
                item.status?.text ? (
                  <Text numberOfLines={2} className="text-xs text-ink-soft">
                    {item.status.emoji} {emojiText(item.status.text, 16)}
                  </Text>
                ) : undefined
              }
            >
              {item.bestFriendRank > 0 && (
                <Text accessibilityLabel={t("profile:bestFriend")} className="text-lg">
                  💜
                </Text>
              )}
              {item.favorite && (
                <Text importantForAccessibility="no" className="text-lg">
                  ⭐
                </Text>
              )}
              {item.user && <FriendRowActions key={item.user.id} friend={item} user={item.user} />}
            </UserRow>
          )}
          ListEmptyComponent={
            <EmptyState
              emoji="🔍"
              title={t("list.noMatch")}
              body={t("list.noMatchBody")}
              action={
                <Button
                  testID="friends-search-everyone"
                  onPress={() =>
                    router.push({ pathname: "/add-friend", params: { q: filter.trim() } })
                  }
                >
                  {t("list.searchEveryone")}
                </Button>
              }
            />
          }
        />
      )}
    </View>
  );
}

function RequestLists() {
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation("friends");
  const incoming = useIncomingRequests();
  const outgoing = useOutgoingRequests();
  const asking = useDecided(incoming.data?.requests ?? [], ({ id }) => id);
  const asked = useDecided(outgoing.data?.requests ?? [], ({ id }) => id);
  // Either list unread: neither is shown as empty.
  const unread = [incoming, outgoing].find(notRead);
  if (unread) return <NotRead query={unread} namespace="friends" />;
  const rows = [
    { kind: "title" as const, id: "in", title: t("requests.incoming") },
    ...asking.rows.map((request) => ({
      kind: "incoming" as const,
      id: request.id,
      request,
    })),
    { kind: "title" as const, id: "out", title: t("requests.outgoing") },
    ...asked.rows.map((request) => ({
      kind: "outgoing" as const,
      id: request.id,
      request,
    })),
  ];
  return (
    <FlashList
      data={rows}
      ListFooterComponent={
        <View className="mt-5 border-t-2 border-line pt-3">
          <View className="px-4">
            <Heading level={3}>{t("requests.followTitle")}</Heading>
          </View>
          <FollowRequests />
        </View>
      }
      keyExtractor={(row) => `${row.kind}-${row.id}`}
      getItemType={(row) => row.kind}
      renderItem={({ item }) => {
        if (item.kind === "title")
          return (
            <View className="px-4 pt-4 pb-1">
              <Text className="text-xs font-black text-ink-soft">{item.title}</Text>
              {item.id === "in" && !asking.rows.length && (
                <Text className="py-3 text-sm text-ink-soft">{t("requests.emptyIncoming")}</Text>
              )}
              {item.id === "out" && !asked.rows.length && (
                <Text className="py-3 text-sm text-ink-soft">{t("requests.emptyOutgoing")}</Text>
              )}
            </View>
          );
        const user = item.kind === "incoming" ? item.request.from : item.request.to;
        return (
          <UserRow user={user} note={requestNote(i18n, item.request, nameOf)}>
            <RequestActions
              request={item.request}
              incoming={item.kind === "incoming"}
              asked={item.kind === "incoming" ? asking : asked}
            />
          </UserRow>
        );
      }}
    />
  );
}
