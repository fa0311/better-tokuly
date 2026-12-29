import { FlashList } from "@shopify/flash-list";
import { type community, toMillis } from "@tokuly/api";
import {
  canRead,
  categoryOf,
  isStaff,
  timeoutUntilMs,
  VISIBILITY_KEYS,
} from "@tokuly/core/community";
import { formatDate, formatNumber } from "@tokuly/core/format";
import { router, Stack } from "expo-router";
import { CalendarDays, Settings2, UsersRound } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ScrollView, Text, View } from "react-native";
import { BeingChecked } from "#/components/being-checked";
import { loadMore } from "#/components/load-more";
import { EmptyState, NotRead, notRead, Row, Section, Spinner } from "#/components/page";
import {
  ProfileBio,
  ProfileCount,
  ProfileCounts,
  ProfileHandle,
  ProfileHeader,
} from "#/components/profile";
import { Tabs } from "#/components/tabs";
import { Nothing } from "#/features/create/nothing";
import { TextLinkCard } from "#/features/engagement/link-card";
import { useMe } from "#/features/session/store";
import { pictureUrl } from "#/lib/picture";
import { PullRefreshControl } from "#/lib/pull-refresh";
import { useTheme } from "#/lib/theme";
import { useOwnPicture } from "#/lib/withheld";
import { BoardControls, BoardEmpty, boardRows, renderThread, useBoard } from "./board";
import { CommunityActions, useMakeHere } from "./community-actions";
import { itemsOf, NS, useAnnouncements, useCommunity } from "./data";
import { MembershipButton } from "./membership";
import { CommunityIcon, CommunityMissing, useWhen } from "./parts";
import { useCommunitySubject } from "./subject";
import { useCommunityTopic } from "./topic";

type Tab = "boards" | "news" | "about";

/** `/g/<handle>`: a community — its front, its board, its announcements and what it is about. */
export function CommunityScreen({ handle }: { handle: string }) {
  const query = useCommunity(handle);
  const c = query.data;
  useCommunitySubject(c);
  const readable = canRead(c ?? undefined, useMe()?.roles);
  useCommunityTopic(c);

  if (!c) return <CommunityMissing query={query} />;
  return (
    <>
      <Stack.Screen options={{ title: c.name }} />
      {readable ? <Inside community={c} /> : <FrontDoor community={c} />}
    </>
  );
}

/** The community in the one profile layout: banner, icon, name, what it is, the caller's membership as the main action, and what can be done in it. */
function Header({
  community: c,
  channelId,
}: {
  community: community.Community;
  /** The channel its board shows. */
  channelId?: string;
}) {
  const { t } = useTranslation(NS);
  const category = categoryOf(c.category);
  const when = useWhen();
  const timedOut = timeoutUntilMs(c.viewer, Date.now());
  // Whoever could have chosen its pictures: only the one who did is told.
  const staff = isStaff(c);
  const banner = useOwnPicture(c.banner, staff);
  return (
    <View className="pb-4">
      <ProfileHeader
        banner={{
          url: pictureUrl(c.banner, 400),
          color: c.icon?.dominantColor,
          onError: banner.onError,
          over: banner.withheld && <BeingChecked />,
        }}
        face={<CommunityIcon community={c} size="xl" mine={staff} />}
        name={
          <Text testID="community-name" className="text-2xl font-black text-ink">
            {c.name}
          </Text>
        }
        handle={<ProfileHandle text={`+${c.handle}`} />}
        facts={
          <Text className="text-sm font-bold text-ink-soft">
            {`${category.emoji} ${t(`category.${category.key}`)} · ${t(`visibility.${VISIBILITY_KEYS[c.visibility]}`)}`}
          </Text>
        }
        bio={
          c.description !== "" ? (
            <View className="gap-2">
              <ProfileBio>{c.description}</ProfileBio>
              <TextLinkCard text={c.description} preview={c.linkPreview} />
            </View>
          ) : undefined
        }
        counts={
          <ProfileCounts>
            <ProfileCount
              value={c.memberCount}
              label={t("profile.members", { count: Number(c.memberCount) })}
              onPress={() => router.push(`/g/${c.handle}/members`)}
            />
          </ProfileCounts>
        }
        primary={<MembershipButton community={c} block />}
        about={
          timedOut > 0 ? (
            <Text className="rounded-control bg-sun/30 px-3 py-2 text-xs font-bold text-ink">
              {t("timeout.you", {
                time: when(timedOut),
              })}
            </Text>
          ) : undefined
        }
      />
      <View className="px-4 pt-4">
        <CommunityActions community={c} channelId={channelId} />
      </View>
    </View>
  );
}

/** The ways out of the community's screen: its members, its plans, the staff's pages. */
function Links({ community: c }: { community: community.Community }) {
  const { t } = useTranslation(NS);
  const { colors } = useTheme();
  const waiting = (c.viewer?.pendingRequestCount ?? 0) + (c.viewer?.reviewQueueCount ?? 0);
  return (
    <View className="px-4 pb-4">
      <Section>
        <Row
          testID="community-members"
          leading={<UsersRound size={20} color={colors.ink} />}
          title={t("tabs.members")}
          onPress={() => router.push(`/g/${c.handle}/members`)}
        />
        <Row
          testID="community-plans"
          leading={<CalendarDays size={20} color={colors.ink} />}
          title={t("tabs.events")}
          onPress={() => router.push(`/g/${c.handle}/events`)}
        />
        {isStaff(c) && (
          <Row
            testID="community-manage"
            leading={<Settings2 size={20} color={colors.ink} />}
            title={t("manage.title")}
            badge={waiting}
            onPress={() => router.push(`/g/${c.handle}/manage`)}
          />
        )}
      </Section>
    </View>
  );
}

function Inside({ community: c }: { community: community.Community }) {
  const { t } = useTranslation(NS);
  const [tab, setTab] = useState<Tab>("boards");
  const board = useBoard(c.id);
  const makeNews = useMakeHere(c, "thread");
  const news = useAnnouncements(c.id, tab === "news");
  const rows = tab === "boards" ? boardRows(board) : tab === "news" ? itemsOf(news.data) : [];
  const list = tab === "boards" ? board.threads : news;

  return (
    <View className="flex-1 bg-bg" testID="community-screen">
      <FlashList
        data={rows}
        keyExtractor={(thread) => thread.id}
        renderItem={renderThread(c.handle)}
        refreshControl={<PullRefreshControl refresh={() => list.refetch()} />}
        onEndReached={() => {
          if (tab !== "about") loadMore(list);
        }}
        ListHeaderComponent={
          <View>
            <Header community={c} channelId={board.channelId} />
            <Links community={c} />
            <View className="px-4 pb-3">
              <Tabs
                testID="community-tab"
                items={(["boards", "news", "about"] as const).map((key) => ({
                  value: key,
                  label: t(`tabs.${key}`),
                }))}
                value={tab}
                onChange={setTab}
              />
            </View>
            {tab === "boards" && <BoardControls communityId={c.id} board={board} />}
            {tab === "about" && <About community={c} />}
          </View>
        }
        ListEmptyComponent={
          tab === "boards" ? (
            <BoardEmpty board={board} community={c} />
          ) : tab === "news" ? (
            notRead(news) ? (
              <NotRead query={news} />
            ) : makeNews ? (
              <Nothing of="communityNews" {...makeNews} />
            ) : (
              <EmptyState emoji="📣" title={t("news.empty")} body={t("news.emptyBody")} />
            )
          ) : undefined
        }
        ListFooterComponent={<View className="h-24">{list.isFetchingNextPage && <Spinner />}</View>}
      />
    </View>
  );
}

/** Its rules and facts. */
function About({ community: c }: { community: community.Community }) {
  const { t, i18n } = useTranslation(NS);
  const when = useWhen();
  return (
    <View testID="community-about" className="gap-4 px-4 pb-8">
      {c.rules.length > 0 && (
        <View className="gap-2 rounded-card bg-surface p-4">
          <Text className="font-black text-ink">{t("about.rules")}</Text>
          {c.rules.map((rule, index) => (
            <View key={`${index}-${rule.title}`} className="gap-0.5">
              <Text className="text-sm font-bold text-ink">{`${index + 1}. ${rule.title}`}</Text>
              {rule.body !== "" && <Text className="text-sm text-ink-soft">{rule.body}</Text>}
            </View>
          ))}
        </View>
      )}
      <View className="gap-2 rounded-card bg-surface p-4">
        <Fact
          label={t("about.visibility")}
          value={t(`visibility.${VISIBILITY_KEYS[c.visibility]}Hint`)}
        />
        <Fact
          label={t("about.members")}
          value={t("about.memberOf", {
            count: formatNumber(i18n.language, c.memberCount),
            max: formatNumber(i18n.language, c.maxMembers),
          })}
        />
        <Fact label={t("about.threads")} value={formatNumber(i18n.language, c.threadCount)} />
        <Fact
          label={t("about.created")}
          value={c.createdAt ? formatDate(i18n.language, toMillis(c.createdAt), "date") : "—"}
        />
        <Fact
          label={t("about.active")}
          value={c.lastActivityAt ? when(toMillis(c.lastActivityAt)) : "—"}
        />
      </View>
    </View>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-row gap-3">
      <Text className="w-24 text-sm font-bold text-ink-soft">{label}</Text>
      <Text className="flex-1 text-sm text-ink">{value}</Text>
    </View>
  );
}

/** A community only its members read: what it is, its rules, and the way in. */
function FrontDoor({ community: c }: { community: community.Community }) {
  const { t } = useTranslation(NS);
  return (
    <ScrollView testID="community-front-door" className="flex-1 bg-bg">
      <Header community={c} />
      <Text className="mx-4 mb-4 rounded-control bg-surface-2 px-4 py-3 text-sm text-ink">
        {`🔒 ${t("frontDoor.membersOnly")}`}
      </Text>
      {c.joinQuestions.length > 0 && (
        <View className="mx-4 mb-4 gap-1 rounded-card bg-surface p-4">
          <Text className="font-black text-ink">{t("frontDoor.questions")}</Text>
          {c.joinQuestions.map((question) => (
            <Text key={question} className="text-sm text-ink-soft">{`・${question}`}</Text>
          ))}
        </View>
      )}
      <About community={c} />
    </ScrollView>
  );
}
