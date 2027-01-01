import {
  type InfiniteData,
  useInfiniteQuery,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { type common, errorReason, identity, type social } from "@tokuly/api";
import { REFUSED } from "@tokuly/core/actions";
import { followKeys, refreshFollows } from "@tokuly/core/friends";
import { FRIENDS_ANSWERS } from "@tokuly/core/friends/answers";
import { FOLLOW_LISTS, type FollowListTab, followTabs } from "@tokuly/core/friends/follow-lists";
import { profileQuery } from "@tokuly/core/profile";
import { useNavigation } from "expo-router";
import { useLayoutEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { useDebounce } from "use-debounce";
import { Button } from "#/components/button";
import { Chip } from "#/components/card";
import { confirm } from "#/components/confirm";
import { UserRow, useNameOf } from "#/components/identity";
import { FlashList } from "#/components/list";
import { LoadMore, loadMore } from "#/components/load-more";
import { EmptyState, NotRead, notRead, Spinner } from "#/components/page";
import { SearchField } from "#/components/search-field";
import { TabPages, Tabs } from "#/components/tabs";
import { toast } from "#/components/toast";
import { Nothing } from "#/features/create/nothing";
import { asAccount } from "#/features/session/as-account";
import { profileClient } from "#/lib/api";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { followClient } from "./data";
import { FollowButton } from "./relation";

/**
 * Who follows someone, whom they follow, the mutuals and the people the viewer
 * follows among their followers, one swipeable rail as on the web's tabs.
 */
export function FollowListsScreen({ handle, tab }: { handle: string; tab: FollowListTab }) {
  const nameOf = useNameOf();
  const { t } = useTranslation("follows");
  const navigation = useNavigation();
  const [current, setCurrent] = useState(tab);
  // The same query as the profile screen, so coming from there costs nothing.
  const profile = useQuery(profileQuery(profileClient, handle));
  const user = profile.data?.profile?.user;
  const isSelf = profile.data?.profile?.relationship === identity.Relationship.SELF;
  const tabs = followTabs(isSelf);
  const title = user ? nameOf({ user }) : `@${handle}`;
  useLayoutEffect(() => navigation.setOptions({ title }), [navigation, title]);

  return (
    <View className="flex-1 bg-bg" testID="follow-lists">
      <View className="px-4 pt-3 pb-2">
        <Tabs
          testID="follow-tab"
          items={tabs.map((value) => ({ value, label: t(`tabs.${value}`) }))}
          value={current}
          onChange={setCurrent}
        />
      </View>
      {notRead(profile) || !user ? (
        <NotRead query={profile} namespace="follows" />
      ) : (
        <TabPages values={tabs} value={current} onChange={setCurrent}>
          {(page) => <FollowList userId={user.id} tab={page} isSelf={isSelf} />}
        </TabPages>
      )}
    </View>
  );
}

function FollowList({
  userId,
  tab,
  isSelf,
}: {
  userId: string;
  tab: FollowListTab;
  isSelf: boolean;
}) {
  const nameOf = useNameOf();
  const { t } = useTranslation("follows");
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState("");
  // The request follows the typing a moment later.
  const [query] = useDebounce(filter.trim(), 300);
  const key = followKeys.list(userId, FOLLOW_LISTS[tab], query);
  const list = useInfiniteQuery({
    queryKey: key,
    queryFn: ({ pageParam, signal }) =>
      followClient().listFollows(
        { userId, list: FOLLOW_LISTS[tab], query, page: { limit: 30, cursor: pageParam } },
        { signal },
      ),
    initialPageParam: "",
    getNextPageParam: (last) => last.page?.nextCursor || undefined,
    retry: (count, error) => errorReason(error) !== "FOLLOW_LIST_PRIVATE" && count < 2,
  });
  const canRemove = isSelf && tab === "followers";

  // Removing a follower is asked first and said nowhere to them.
  const remove = (entry: social.FollowEntry) => {
    const user = entry.user;
    if (!user) return;
    void confirm({
      title: t("removeFollower.title"),
      description: t("removeFollower.body", { name: nameOf({ user }) }),
      confirmLabel: t("removeFollower.confirm"),
      danger: true,
      send: async () => {
        try {
          const done = await asAccount(() => followClient().removeFollower({ userId: user.id }));
          if (done === undefined) return;
          queryClient.setQueryData<InfiniteData<social.ListFollowsResponse>>(key, (data) =>
            data
              ? {
                  ...data,
                  pages: data.pages.map((page) => ({
                    ...page,
                    total: Math.max(0, page.total - 1),
                    entries: page.entries.filter((row) => row.user?.id !== user.id),
                  })),
                }
              : data,
          );
          say(FRIENDS_ANSWERS, "toast.removed");
          await refreshFollows(queryClient);
        } catch (error) {
          toast.error(errorMessage(error, { namespace: "follows" }));
          return REFUSED;
        }
      },
    });
  };

  const follow = (user: common.UserSummary, relation: social.FollowEntry["relation"]) => (
    <FollowButton testID={`follow-${user.handle}`} user={user} relation={relation} size="sm" />
  );

  if (list.isError && errorReason(list.error) === "FOLLOW_LIST_PRIVATE")
    return <EmptyState emoji="🔒" title={t("private.title")} body={t("private.body")} />;

  const entries = list.data?.pages.flatMap((page) => page.entries) ?? [];
  const total = list.data?.pages[0]?.total ?? 0;
  return (
    <View className="flex-1">
      {/* Over the list, not in it: it is the same field while each answer comes, and keeps what is typed. */}
      <View className="px-4 pb-2">
        <SearchField
          testID={`follow-filter-${tab}`}
          placeholder={t("list.filter")}
          value={filter}
          onChange={setFilter}
        />
      </View>
      {notRead(list) ? (
        <NotRead query={list} loading={<Spinner />} namespace="follows" />
      ) : (
        <FlashList
          testID={`follow-list-${tab}`}
          data={entries}
          keyExtractor={(entry, index) => entry.user?.id ?? `${index}`}
          ListHeaderComponent={
            entries.length > 0 ? (
              <Text className="px-4 pb-1 text-xs font-bold text-ink-faint">
                {t("list.count", { count: total })}
              </Text>
            ) : undefined
          }
          renderItem={({ item: entry }) =>
            entry.user ? (
              <UserRow
                testID={`follow-row-${entry.user.handle}`}
                user={entry.user}
                note={
                  (entry.relation?.followsYou && !entry.relation.self) ||
                  entry.relation?.friends ? (
                    <View className="mt-1 flex-row flex-wrap gap-1.5">
                      {entry.relation.followsYou && !entry.relation.self && (
                        <Chip>{t("tag.followsYou")}</Chip>
                      )}
                      {entry.relation.friends && <Chip>{t("tag.friend")}</Chip>}
                    </View>
                  ) : undefined
                }
                // Two buttons leave no room for the name: they go under it, as on the web.
                under={
                  canRemove && (
                    <>
                      {follow(entry.user, entry.relation)}
                      <Button
                        testID={`remove-follower-${entry.user.handle}`}
                        size="sm"
                        variant="ghost"
                        onPress={() => remove(entry)}
                      >
                        {t("list.remove")}
                      </Button>
                    </>
                  )
                }
              >
                {!canRemove && follow(entry.user, entry.relation)}
              </UserRow>
            ) : null
          }
          onEndReached={() => loadMore(list)}
          ListEmptyComponent={
            isSelf && !query && (tab === "followers" || tab === "following") ? (
              <Nothing of={tab} />
            ) : (
              <EmptyState
                emoji={tab === "followers" ? "🌱" : "👀"}
                title={query ? t("list.noMatch") : t(`list.empty.${tab}`)}
              />
            )
          }
          ListFooterComponent={<LoadMore query={list} />}
        />
      )}
    </View>
  );
}
