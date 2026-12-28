import { FlashList } from "@shopify/flash-list";
import {
  type InfiniteData,
  useInfiniteQuery,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { errorReason, identity, social } from "@tokuly/api";
import { followKeys, refreshFollows } from "@tokuly/core/friends";
import { FRIENDS_ANSWERS } from "@tokuly/core/friends/answers";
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
import { LoadMore, loadMore } from "#/components/load-more";
import { EmptyState, LoadFailed, Spinner } from "#/components/page";
import { TabPages, Tabs } from "#/components/tabs";
import { TextField } from "#/components/text-field";
import { toast } from "#/components/toast";
import { Nothing } from "#/features/create/nothing";
import { asAccount } from "#/features/session/as-account";
import { profileClient } from "#/lib/api";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { followClient } from "./data";
import { FollowButton } from "./relation";

/** The four lists of someone's follows, as the web's `/u/<handle>/followers` and its siblings. */
export type FollowListTab = "followers" | "following" | "mutuals" | "known-followers";

export const FOLLOW_TABS: FollowListTab[] = [
  "followers",
  "following",
  "mutuals",
  "known-followers",
];

const LISTS: Record<FollowListTab, social.FollowList> = {
  followers: social.FollowList.FOLLOWERS,
  following: social.FollowList.FOLLOWING,
  mutuals: social.FollowList.MUTUALS,
  "known-followers": social.FollowList.KNOWN_FOLLOWERS,
};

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
  // "Followed by people you follow" says nothing about your own account.
  const tabs = FOLLOW_TABS.filter((candidate) => !(isSelf && candidate === "known-followers"));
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
      {profile.isLoadingError ? (
        <EmptyState emoji="🫥" title={errorMessage(profile.error, { namespace: "follows" })} />
      ) : !user ? (
        <Spinner />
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
  const key = followKeys.list(userId, LISTS[tab], query);
  const list = useInfiniteQuery({
    queryKey: key,
    queryFn: ({ pageParam, signal }) =>
      followClient().listFollows(
        { userId, list: LISTS[tab], query, page: { limit: 30, cursor: pageParam } },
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
      onConfirm: async () => {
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
        }
      },
    });
  };

  const search = (
    <View className="px-4 pb-2">
      <TextField
        testID={`follow-filter-${tab}`}
        label={t("list.filter")}
        value={filter}
        onChangeText={setFilter}
        autoCapitalize="none"
      />
    </View>
  );

  if (list.isError && errorReason(list.error) === "FOLLOW_LIST_PRIVATE")
    return <EmptyState emoji="🔒" title={t("private.title")} body={t("private.body")} />;
  if (list.isPending)
    return (
      <View className="flex-1">
        {search}
        <Spinner />
      </View>
    );
  if (list.isLoadingError)
    return (
      <View className="flex-1">
        {search}
        <View className="px-4">
          <LoadFailed error={list.error} namespace="follows" retry={() => void list.refetch()} />
        </View>
      </View>
    );

  const entries = list.data.pages.flatMap((page) => page.entries);
  const total = list.data.pages[0]?.total ?? 0;
  return (
    <FlashList
      testID={`follow-list-${tab}`}
      data={entries}
      keyExtractor={(entry, index) => entry.user?.id ?? `${index}`}
      keyboardShouldPersistTaps="handled"
      ListHeaderComponent={
        <>
          {search}
          {entries.length > 0 && (
            <Text className="px-5 pb-1 text-xs font-bold text-ink-faint">
              {t("list.count", { count: total })}
            </Text>
          )}
        </>
      }
      renderItem={({ item: entry }) =>
        entry.user ? (
          <UserRow
            testID={`follow-row-${entry.user.handle}`}
            user={entry.user}
            note={
              entry.relation?.followsYou || entry.relation?.friends ? (
                <View className="mt-1 flex-row gap-1.5">
                  {entry.relation.followsYou && !entry.relation.self && (
                    <Chip>{t("tag.followsYou")}</Chip>
                  )}
                  {entry.relation.friends && <Chip>{t("tag.friend")}</Chip>}
                </View>
              ) : undefined
            }
          >
            <View className="flex-row items-center gap-1.5">
              <FollowButton
                testID={`follow-${entry.user.handle}`}
                user={entry.user}
                relation={entry.relation}
                size="sm"
              />
              {canRemove && (
                <Button
                  testID={`remove-follower-${entry.user.handle}`}
                  size="sm"
                  variant="ghost"
                  onPress={() => remove(entry)}
                >
                  {t("list.remove")}
                </Button>
              )}
            </View>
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
  );
}
