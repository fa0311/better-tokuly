import { useInfiniteQuery } from "@tanstack/react-query";
import { community, plans } from "@tokuly/api";
import { CATEGORIES, communityQueries, handleOfPath, inviteCodeOf } from "@tokuly/core/community";
import { DIRECTORY_SORTS, type DirectorySortKey } from "@tokuly/core/community/boards";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { useDebounce } from "use-debounce";
import { Heading } from "#/components/block";
import { Button } from "#/components/button";
import { ChoiceChips, FilterChip } from "#/components/choice-chips";
import { FillsDown, useHeld } from "#/components/held";
import { KeyboardAvoidingView } from "#/components/keyboard";
import { useKeptLength } from "#/components/list";
import { LoadMore, loadMore } from "#/components/load-more";
import { NewButton } from "#/components/new-button";
import { EmptyState, NotRead, notRead, Spinner } from "#/components/page";
import { PersonFilter } from "#/components/profile";
import { FlatList, ScrollView } from "#/components/scroll-view";
import { SearchField } from "#/components/search-field";
import { Shelf } from "#/components/shelf";
import { TabPages, Tabs } from "#/components/tabs";
import { KindInput } from "#/components/text-field";
import { Nothing } from "#/features/create/nothing";
import { useEmojiText } from "#/features/emoji/emoji-text";
import { usePlanList, usePlanZone } from "#/features/plans/data";
import { PlanCard } from "#/features/plans/plan-card";
import { Faces } from "#/features/spaces/parts";
import { PullRefreshControl } from "#/lib/pull-refresh";
import { useTabParam } from "#/lib/tab-param";
import {
  communityClient,
  itemsOf,
  NS,
  useDirectory,
  useFollowedThreads,
  useFriendsCommunities,
  useMyCommunities,
  usePopularTags,
  useSchoolCommunities,
  useTrending,
} from "./data";
import { useWithdraw } from "./membership";
import { CommunityIcon, CommunityRow, ThreadCard } from "./parts";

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
            <CommunityRow found community={item} testID={`community-${item.handle}`} />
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
  const [tab, setTab] = useTabParam(TABS, "my");
  return (
    <View className="flex-1 bg-bg" testID="communities">
      <NewButton testID="community-create" onPress={() => router.push("/new-community")}>
        {t("create.short")}
      </NewButton>
      <View className="px-4 pt-3 pb-2">
        <Tabs
          testID="communities-tab"
          items={[
            { value: "my", label: t("discover.my") },
            { value: "discover", label: t("discover.find") },
          ]}
          value={tab}
          onChange={setTab}
        />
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
        <KindInput
          kind="key"
          testID="invite-code-input"
          accessibilityLabel={t("join.codeLabel")}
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
  // Unread is quiet: `MyPlans` says it in its place.
  const coming = usePlanList(plans.PlanListFilter.UPCOMING).paging;
  if (notRead(mine))
    return (
      <View className="px-4">
        <NotRead query={mine} namespace={NS} />
      </View>
    );
  if (coming.isLoading) return <Spinner />;
  return (
    // The code of an invitation is typed in at the foot of the list.
    <KeyboardAvoidingView className="flex-1">
      <FlatList
        testID="my-communities"
        data={mine.communities ?? []}
        keyExtractor={(c) => c.id}
        renderItem={({ item }) => (
          <CommunityRow own community={item} testID={`community-${item.handle}`} />
        )}
        refreshControl={<PullRefreshControl refresh={() => mine.refetch()} />}
        onEndReached={() => loadMore(mine)}
        ListEmptyComponent={
          mine.requested.length > 0 ? undefined : (
            <Nothing of="communities" runs={{ findCommunities: onFind }} />
          )
        }
        ListFooterComponent={
          <View className="gap-6 pt-4 pb-12">
            {mine.requested.length > 0 && (
              <View className="gap-3">
                <View className="px-4">
                  <Heading>{t("discover.requested")}</Heading>
                </View>
                <View>
                  {mine.requested.map((c) => (
                    <RequestedRow key={c.id} community={c} />
                  ))}
                </View>
              </View>
            )}
            <FillsDown>
              <MyPlans />
              <UnreadThreads />
              <InviteCodeBox />
            </FillsDown>
          </View>
        }
      />
    </KeyboardAvoidingView>
  );
}

/** A community the viewer asked to join, under "waiting for approval": the request is taken back here. */
function RequestedRow({ community: c }: { community: community.Community }) {
  const { t } = useTranslation(NS);
  const { busy, withdraw } = useWithdraw(c);
  return (
    <CommunityRow
      community={c}
      testID={`community-requested-${c.handle}`}
      trailing={
        <Button
          testID="community-withdraw"
          variant="secondary"
          size="sm"
          disabled={busy}
          onPress={() => void withdraw()}
        >
          {t("join.cancel")}
        </Button>
      }
    />
  );
}

/** The coming plans of communities the viewer answered, as on the web. */
function MyPlans() {
  const { t } = useTranslation(NS);
  const zone = usePlanZone();
  const { plans: planned, paging } = usePlanList(plans.PlanListFilter.UPCOMING);
  // Nobody knows yet whether there is one.
  useHeld(paging);
  const coming = planned?.filter((plan) => plan.community) ?? [];
  if (paging.isLoadingError)
    return (
      <View className="px-4">
        <NotRead query={paging} namespace="plans" compact />
      </View>
    );
  // The list is of every plan: a community's may come after the first page of it.
  if (coming.length === 0 && !paging.hasNextPage) return null;
  return (
    <View testID="my-community-plans" className="gap-3 px-4">
      <Heading>{t("discover.myEvents")}</Heading>
      {coming.map((plan) => (
        <PlanCard key={plan.id} plan={plan} zone={zone} />
      ))}
      <LoadMore button query={paging} />
    </View>
  );
}

/** What is new in the threads the viewer follows; nothing while nothing is. */
function UnreadThreads() {
  const { t } = useTranslation(NS);
  const followed = useFollowedThreads();
  useHeld(followed);
  const unread = itemsOf(followed.data).filter((thread) => thread.viewer?.unread);
  if (unread.length === 0) return null;
  return (
    <View testID="unread-threads" className="gap-3">
      <View className="px-4">
        <Heading>{t("discover.unreadThreads")}</Heading>
      </View>
      <View>
        {unread.map((thread) => (
          <ThreadCard key={thread.id} thread={thread} handle={handleOfPath(thread.path)} />
        ))}
      </View>
    </View>
  );
}

/** A row of communities that scrolls sideways; nothing when it is empty. */
function CommunityShelf({
  title,
  communities,
  friendsIn,
  testID,
}: {
  title: string;
  communities: community.Community[];
  /** The friends in each, on the shelf of the friends' ones. */
  friendsIn?: ReadonlyMap<string, community.FriendsCommunity>;
  testID: string;
}) {
  const { t } = useTranslation(NS);
  const withEmoji = useEmojiText();
  const inIt = (c: community.Community) => {
    const entry = friendsIn?.get(c.id);
    return (
      entry && (
        <View testID={`friends-in-${c.handle}`} className="items-center gap-1">
          <Faces users={entry.friends} max={3} />
          <Text className="text-center text-xs font-bold text-ink-soft">
            {t("discover.friendsIn", { count: entry.friendCount })}
          </Text>
        </View>
      )
    );
  };
  return (
    <Shelf testID={testID} title={title} items={communities} keyOf={(c) => c.id}>
      {(c) => (
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push(`/g/${c.handle}`)}
          className="w-32 items-center gap-2 rounded-card bg-surface p-3 active:bg-surface-2"
        >
          <CommunityIcon community={c} size="lg" />
          <Text numberOfLines={2} className="text-center text-sm font-black text-ink">
            {withEmoji(c.name, 17)}
          </Text>
          {inIt(c)}
        </Pressable>
      )}
    </Shelf>
  );
}

function Find() {
  const { t } = useTranslation(NS);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(community.CommunityCategory.UNSPECIFIED);
  // A search is not sent on every keystroke.
  const [searched] = useDebounce(query.trim(), 300);
  const [tag, setTag] = useState("");
  const [sort, setSort] = useState<DirectorySortKey>("members");
  const browsing =
    searched === "" && tag === "" && category === community.CommunityCategory.UNSPECIFIED;
  const directory = useDirectory({
    category,
    tag,
    query: searched,
    sort: DIRECTORY_SORTS[sort],
  });
  const popular = usePopularTags(category);
  const tags = popular.data ?? [];
  const trending = useTrending(community.CommunityCategory.UNSPECIFIED);
  const friends = useFriendsCommunities();
  const friendsIn = itemsOf(friends.data);
  const school = useSchoolCommunities();
  const results = itemsOf(directory.data);
  const length = useKeptLength();
  return (
    <FlatList
      {...length.props}
      testID="community-directory"
      data={results}
      keyExtractor={(c) => c.id}
      renderItem={({ item }) => (
        <CommunityRow found community={item} testID={`community-${item.handle}`} />
      )}
      refreshControl={
        <PullRefreshControl
          refresh={() =>
            Promise.all(
              [directory, popular, trending, friends, school].map((read) => read.refetch()),
            )
          }
        />
      }
      onEndReached={() => loadMore(directory)}
      ListHeaderComponent={
        <View className="gap-3 pb-3">
          <View className="mx-4">
            <SearchField
              testID="community-search"
              value={query}
              onChange={setQuery}
              placeholder={t("discover.search")}
            />
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View className="flex-row gap-2 px-4">
              {CATEGORIES.map((each) => {
                const chosen = each.value === category;
                return (
                  <FilterChip
                    key={each.key}
                    testID={`category-${each.key}`}
                    active={chosen}
                    label={`${each.emoji} ${t(`category.${each.key}`)}`}
                    onPress={() => {
                      setCategory(chosen ? community.CommunityCategory.UNSPECIFIED : each.value);
                      setTag("");
                    }}
                  />
                );
              })}
            </View>
          </ScrollView>
          {tags.length > 0 && (
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View className="flex-row gap-2 px-4">
                {tags.map((each) => (
                  <FilterChip
                    key={each.tag}
                    testID={`tag-${each.tag}`}
                    active={each.tag === tag}
                    label={`#${each.tag}`}
                    onPress={() => setTag(each.tag === tag ? "" : each.tag)}
                  />
                ))}
              </View>
            </ScrollView>
          )}
          {browsing && (
            <View className="gap-5 pt-2 pb-5">
              <CommunityShelf
                testID="trending-communities"
                title={t("discover.trending")}
                communities={trending.data ?? []}
              />
              <CommunityShelf
                testID="friends-communities"
                title={t("discover.friends")}
                communities={friendsIn.flatMap((each) => each.community ?? [])}
                friendsIn={new Map(friendsIn.map((each) => [each.community?.id ?? "", each]))}
              />
              <CommunityShelf
                testID="school-communities"
                title={t("discover.school", { school: school.data?.pages[0]?.schoolName ?? "" })}
                communities={itemsOf(school.data)}
              />
            </View>
          )}
          <Text className="px-4 text-lg font-black text-ink">
            {browsing ? t("discover.all") : t("discover.results")}
          </Text>
          <View className="px-4">
            <ChoiceChips
              testID="communities-sort"
              label={t("discover.sortLabel")}
              value={sort}
              onChange={(next) => {
                length.keep();
                setSort(next);
              }}
              options={(Object.keys(DIRECTORY_SORTS) as DirectorySortKey[]).map((value) => ({
                value,
                label: t(`discover.sort.${value}`),
              }))}
            />
          </View>
        </View>
      }
      ListEmptyComponent={
        notRead(directory) ? (
          <NotRead query={directory} loading={<Spinner />} />
        ) : (
          <Nothing of="communitiesFound" />
        )
      }
      ListFooterComponent={
        <View className="min-h-12">{results.length > 0 && <LoadMore query={directory} />}</View>
      }
    />
  );
}
