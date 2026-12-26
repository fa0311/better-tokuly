import { useInfiniteQuery } from "@tanstack/react-query";
import { community } from "@tokuly/api";
import { CATEGORIES, communityQueries, handleOfPath, inviteCodeOf } from "@tokuly/core/community";
import { router, useLocalSearchParams } from "expo-router";
import { Plus, Search } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { FlatList, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { useDebounce } from "use-debounce";
import { Button } from "#/components/button";
import { LoadMore, loadMore } from "#/components/load-more";
import { EmptyState, LoadFailed, NotRead, notRead, Spinner } from "#/components/page";
import { PersonFilter } from "#/components/profile";
import { TabPages, Tabs } from "#/components/tabs";
import { Nothing } from "#/features/create/nothing";
import { PullRefreshControl } from "#/lib/pull-refresh";
import { useTabParam } from "#/lib/tab-param";
import { useTheme } from "#/lib/theme";
import {
  communityClient,
  itemsOf,
  NS,
  useDirectory,
  useFriendsCommunities,
  useMyCommunities,
  useMyEvents,
  useTrending,
} from "./data";
import { EventCard } from "./event-card";
import { CommunityIcon, CommunityRow } from "./parts";

const TABS = ["my", "discover"] as const;

/**
 * `/communities`: the caller's communities, and finding more; with `?member=<id>` (where the card
 * of a profile leads), the ones that person shows.
 */
export function CommunitiesScreen() {
  const { member } = useLocalSearchParams<{ member?: string }>();
  return member ? <MemberCommunities userId={member} /> : <OwnAndDirectory />;
}

/** The communities a person shows on their profile, all of them. */
function MemberCommunities({ userId }: { userId: string }) {
  const { t } = useTranslation(NS);
  const shown = useInfiniteQuery(communityQueries.ofUser(communityClient, userId));
  return (
    <View className="flex-1 bg-bg" testID="communities">
      <PersonFilter
        userId={userId}
        title={(name) => t("discover.ofMember", { name })}
        clearLabel={t("discover.clearMember")}
        onClear={() => router.setParams({ member: undefined })}
      />
      {notRead(shown) ? (
        <NotRead query={shown} />
      ) : (
        <FlatList
          testID="member-communities"
          data={itemsOf(shown.data)}
          keyExtractor={(c) => c.id}
          renderItem={({ item }) => (
            <CommunityRow community={item} testID={`community-${item.handle}`} />
          )}
          refreshControl={<PullRefreshControl refresh={() => shown.refetch()} />}
          onEndReached={() => loadMore(shown)}
          ListEmptyComponent={<EmptyState emoji="🫧" title={t("discover.memberEmpty")} />}
          ListFooterComponent={<LoadMore query={shown} />}
        />
      )}
    </View>
  );
}

function OwnAndDirectory() {
  const { t } = useTranslation(NS);
  const { colors } = useTheme();
  const [tab, setTab] = useTabParam(TABS, "my");
  return (
    <View className="flex-1 bg-bg" testID="communities">
      <View className="flex-row items-center justify-between gap-2 px-4 pt-3 pb-2">
        <Tabs
          testID="communities-tab"
          items={[
            { value: "my", label: t("discover.my") },
            { value: "discover", label: t("discover.find") },
          ]}
          value={tab}
          onChange={setTab}
        />
        <Button
          testID="community-create"
          size="sm"
          variant="secondary"
          icon={<Plus size={16} color={colors.ink} />}
          onPress={() => router.push("/new-community")}
        >
          {t("create.short")}
        </Button>
      </View>
      <TabPages values={TABS} value={tab} onChange={setTab}>
        {(page) => (page === "my" ? <Mine onFind={() => setTab("discover")} /> : <Find />)}
      </TabPages>
    </View>
  );
}

/** Where an invite code (or a pasted invite link) is typed in. */
function InviteCodeBox() {
  const { t } = useTranslation(NS);
  const [text, setText] = useState("");
  const code = inviteCodeOf(text);
  return (
    <View className="mx-4 mb-4 gap-2 rounded-card bg-surface p-4">
      <Text className="font-black text-ink">{t("discover.enterCode")}</Text>
      <Text className="text-xs text-ink-soft">{t("discover.enterCodeBody")}</Text>
      <View className="flex-row items-center gap-2">
        <TextInput
          testID="invite-code-input"
          accessibilityLabel={t("join.codeLabel")}
          autoCapitalize="none"
          autoCorrect={false}
          value={text}
          onChangeText={setText}
          placeholder={t("join.codeLabel")}
          className="h-11 py-0 flex-1 rounded-control border-2 border-line bg-bg px-3 text-base text-ink"
        />
        <Button
          testID="invite-code-open"
          size="sm"
          disabled={code === ""}
          onPress={() => router.push(`/g/join/${encodeURIComponent(code)}`)}
        >
          {t("discover.openInvite")}
        </Button>
      </View>
    </View>
  );
}

function Mine({ onFind }: { onFind(): void }) {
  const { t } = useTranslation(NS);
  const mine = useMyCommunities();
  // What stands under the communities is there with them, not a moment later.
  const events = useMyEvents();
  if (mine.isPending || events.isLoading) return <Spinner />;
  if (mine.error && !mine.communities)
    return (
      <View className="px-4">
        <LoadFailed error={mine.error} namespace={NS} retry={() => void mine.refetch()} />
      </View>
    );
  return (
    <FlatList
      testID="my-communities"
      data={mine.communities ?? []}
      keyExtractor={(c) => c.id}
      renderItem={({ item }) => (
        <CommunityRow community={item} testID={`community-${item.handle}`} />
      )}
      refreshControl={<PullRefreshControl refresh={() => mine.refetch()} />}
      onEndReached={() => loadMore(mine)}
      ListHeaderComponent={
        mine.requested.length > 0 ? (
          <View className="pb-3">
            <Text className="px-4 pb-2 text-sm font-black text-ink-soft">
              {t("discover.requested")}
            </Text>
            {mine.requested.map((c) => (
              <CommunityRow key={c.id} community={c} />
            ))}
          </View>
        ) : undefined
      }
      ListEmptyComponent={<Nothing of="communities" runs={{ findCommunities: onFind }} />}
      ListFooterComponent={
        <View className="gap-6 pt-4 pb-12">
          <MyEvents communities={mine.communities ?? []} />
          <InviteCodeBox />
        </View>
      }
    />
  );
}

/** The coming events the viewer answered, of every community, as on the web. */
function MyEvents({ communities }: { communities: community.Community[] }) {
  const { t } = useTranslation(NS);
  const events = useMyEvents();
  const items = itemsOf(events.data);
  if (items.length === 0) return null;
  return (
    <View testID="my-events" className="gap-3 px-4">
      <Text className="text-lg font-black text-ink">{t("discover.myEvents")}</Text>
      {items.map((event) => (
        <EventCard
          key={event.id}
          event={event}
          handle={handleOfPath(event.path)}
          community={communities.find((c) => c.id === event.communityId)}
          named
        />
      ))}
      <LoadMore button query={events} />
    </View>
  );
}

/** A row of communities that scrolls sideways; nothing when it is empty. */
function Shelf({
  title,
  communities,
  testID,
}: {
  title: string;
  communities: community.Community[];
  testID: string;
}) {
  if (communities.length === 0) return null;
  return (
    <View testID={testID} className="gap-2 pb-5">
      <Text className="px-4 text-lg font-black text-ink">{title}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View className="flex-row gap-3 px-4">
          {communities.map((c) => (
            <Pressable
              key={c.id}
              accessibilityRole="button"
              onPress={() => router.push(`/g/${c.handle}`)}
              className="w-32 items-center gap-2 rounded-card bg-surface p-3 active:bg-surface-2"
            >
              <CommunityIcon community={c} size="lg" />
              <Text numberOfLines={2} className="text-center text-sm font-black text-ink">
                {c.name}
              </Text>
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

function Find() {
  const { t } = useTranslation(NS);
  const { colors } = useTheme();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(community.CommunityCategory.UNSPECIFIED);
  // A search is not sent on every keystroke.
  const [searched] = useDebounce(query.trim(), 300);
  const browsing = searched === "" && category === community.CommunityCategory.UNSPECIFIED;
  const directory = useDirectory({
    category,
    tag: "",
    query: searched,
    sort: community.DirectorySort.MEMBERS,
  });
  const trending = useTrending(community.CommunityCategory.UNSPECIFIED);
  const friends = useFriendsCommunities();
  const results = itemsOf(directory.data);
  return (
    <FlatList
      testID="community-directory"
      data={results}
      keyExtractor={(c) => c.id}
      keyboardShouldPersistTaps="handled"
      renderItem={({ item }) => (
        <CommunityRow community={item} testID={`community-${item.handle}`} />
      )}
      onEndReached={() => loadMore(directory)}
      ListHeaderComponent={
        <View className="gap-3 pb-3">
          <View className="mx-4 h-11 flex-row items-center gap-2 rounded-control border-2 border-line bg-surface px-3">
            <Search size={18} color={colors["ink-soft"]} />
            <TextInput
              testID="community-search"
              accessibilityLabel={t("discover.search")}
              placeholder={t("discover.search")}
              placeholderTextColor={colors["ink-faint"]}
              value={query}
              onChangeText={setQuery}
              returnKeyType="search"
              className="flex-1 text-base text-ink"
            />
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View className="flex-row gap-2 px-4">
              {CATEGORIES.map((each) => {
                const chosen = each.value === category;
                return (
                  <Pressable
                    key={each.key}
                    testID={`category-${each.key}`}
                    accessibilityRole="button"
                    accessibilityState={{ selected: chosen }}
                    onPress={() =>
                      setCategory(chosen ? community.CommunityCategory.UNSPECIFIED : each.value)
                    }
                    className={`rounded-full px-3 py-1.5 ${chosen ? "bg-brand" : "bg-surface"}`}
                  >
                    <Text className={`text-sm font-bold ${chosen ? "text-on-brand" : "text-ink"}`}>
                      {`${each.emoji} ${t(`category.${each.key}`)}`}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </ScrollView>
          {browsing && (
            <View className="pt-2">
              <Shelf
                testID="trending-communities"
                title={t("discover.trending")}
                communities={trending.data ?? []}
              />
              <Shelf
                testID="friends-communities"
                title={t("discover.friends")}
                communities={itemsOf(friends.data).flatMap((each) =>
                  each.community ? [each.community] : [],
                )}
              />
            </View>
          )}
          <Text className="px-4 text-lg font-black text-ink">
            {browsing ? t("discover.all") : t("discover.results")}
          </Text>
        </View>
      }
      ListEmptyComponent={directory.isPending ? <Spinner /> : <Nothing of="communitiesFound" />}
      ListFooterComponent={
        <View className="pb-12">{directory.isFetchingNextPage && <Spinner />}</View>
      }
    />
  );
}
