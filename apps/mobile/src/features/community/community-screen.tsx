import { FlashList } from "@shopify/flash-list";
import { common, community, toMillis } from "@tokuly/api";
import {
  can,
  canRead,
  categoryOf,
  isMember,
  isStaff,
  timeoutUntilMs,
  VISIBILITY_KEYS,
} from "@tokuly/core/community";
import { router, Stack } from "expo-router";
import { CalendarDays, PenLine, Settings2, UserPlus, UsersRound } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ScrollView, Text, View } from "react-native";
import { Button } from "#/components/button";
import { loadMore } from "#/components/load-more";
import { EmptyState, NotRead, notRead, Row, Section, Spinner } from "#/components/page";
import {
  ProfileBio,
  ProfileCount,
  ProfileCounts,
  ProfileHandle,
  ProfileHeader,
  ProfileMoreButton,
} from "#/components/profile";
import { Tabs } from "#/components/tabs";
import { useShareSheet } from "#/features/engagement/share-sheet";
import { useMe } from "#/features/session/store";
import { pictureUrl } from "#/lib/picture";
import { PullRefreshControl } from "#/lib/pull-refresh";
import { useTheme } from "#/lib/theme";
import { BoardControls, BoardEmpty, boardRows, renderThread, useBoard } from "./board";
import { itemsOf, NS, useAnnouncements, useChannels, useCommunity } from "./data";
import { MembershipButton } from "./membership";
import { CommunityIcon, CommunityMissing } from "./parts";
import { useCommunityTopic } from "./topic";

type Tab = "boards" | "news" | "about";

/** `/g/<handle>`: a community — its front, its board, its announcements and what it is about. */
export function CommunityScreen({ handle }: { handle: string }) {
  const query = useCommunity(handle);
  const c = query.data;
  const readable = canRead(c ?? undefined, useMe()?.roles);
  useCommunityTopic(c, readable);

  if (!c) return <CommunityMissing query={query} />;
  return (
    <>
      <Stack.Screen options={{ title: c.name }} />
      {readable ? <Inside community={c} /> : <FrontDoor community={c} />}
    </>
  );
}

/** The community in the one profile layout: banner, icon, name, what it is, and the caller's membership as the main action. */
function Header({ community: c }: { community: community.Community }) {
  const { t, i18n } = useTranslation(NS);
  const category = categoryOf(c.category);
  const timedOut = timeoutUntilMs(c.viewer, Date.now());
  return (
    <View className="pb-4">
      <ProfileHeader
        banner={{ url: pictureUrl(c.banner, 400), color: c.icon?.dominantColor }}
        face={<CommunityIcon community={c} size="xl" />}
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
        bio={c.description !== "" ? <ProfileBio>{c.description}</ProfileBio> : undefined}
        counts={
          <ProfileCounts>
            <ProfileCount
              value={c.memberCount}
              label={t("profile.members")}
              onPress={() => router.push(`/g/${c.handle}/members`)}
            />
          </ProfileCounts>
        }
        primary={<MembershipButton community={c} block />}
        more={<CommunityMore community={c} />}
        about={
          timedOut > 0 ? (
            <Text className="rounded-control bg-sun/30 px-3 py-2 text-xs font-bold text-ink">
              {t("timeout.you", {
                time: new Date(timedOut).toLocaleString(i18n.language, {
                  month: "numeric",
                  day: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                }),
              })}
            </Text>
          ) : undefined
        }
      />
    </View>
  );
}

/** Inviting (a member who may) and sharing, as in the web's more menu. */
function CommunityMore({ community: c }: { community: community.Community }) {
  const { t } = useTranslation(NS);
  const { t: te } = useTranslation("engagement");
  const share = useShareSheet({ type: common.SubjectType.COMMUNITY, id: c.id }, { title: c.name });
  const invite = !isStaff(c) && can(c, community.Permission.CREATE_INVITE);
  return (
    <>
      <ProfileMoreButton
        title={c.name}
        actions={[
          ...(invite
            ? [
                {
                  key: "invite",
                  label: t("invite.action"),
                  onPress: () => router.push(`/g/${c.handle}/manage/invites`),
                },
              ]
            : []),
          ...(c.visibility === community.CommunityVisibility.HIDDEN
            ? []
            : [{ key: "share", label: te("share.label"), onPress: share.open }]),
        ]}
      />
      {share.sheet}
    </>
  );
}

/** The ways out of the community's screen: its members, its events, inviting, the staff's pages. */
function Links({ community: c }: { community: community.Community }) {
  const { t } = useTranslation(NS);
  const { colors } = useTheme();
  const waiting = (c.viewer?.pendingRequestCount ?? 0) + (c.viewer?.reviewQueueCount ?? 0);
  return (
    <View className="px-4 pb-4">
      <Section>
        <Row
          testID="community-members"
          icon={<UsersRound size={20} color={colors.ink} />}
          label={t("tabs.members")}
          onPress={() => router.push(`/g/${c.handle}/members`)}
        />
        <Row
          testID="community-events"
          icon={<CalendarDays size={20} color={colors.ink} />}
          label={t("tabs.events")}
          onPress={() => router.push(`/g/${c.handle}/events`)}
        />
        {/* The staff's only: joining adds no row for a member, whose 招待 is in the more menu. */}
        {isStaff(c) && can(c, community.Permission.CREATE_INVITE) && (
          <Row
            testID="community-invite"
            icon={<UserPlus size={20} color={colors.ink} />}
            label={t("invite.action")}
            onPress={() => router.push(`/g/${c.handle}/manage/invites`)}
          />
        )}
        {isStaff(c) && (
          <Row
            testID="community-manage"
            icon={<Settings2 size={20} color={colors.ink} />}
            label={t("manage.title")}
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
  const { colors } = useTheme();
  const [tab, setTab] = useState<Tab>("boards");
  const board = useBoard(c.id);
  const news = useAnnouncements(c.id, tab === "news");
  const channels = useChannels(c.id);
  // `can_post` is the server's word on the channel, the caller's role and a timeout together.
  const mayPost = isMember(c) && (channels.data ?? []).some((channel) => channel.canPost);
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
            <Header community={c} />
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
            <BoardEmpty board={board} member={isMember(c)} />
          ) : tab === "news" ? (
            notRead(news) ? (
              <NotRead query={news} />
            ) : (
              <EmptyState emoji="📣" title={t("news.empty")} body={t("news.emptyBody")} />
            )
          ) : undefined
        }
        ListFooterComponent={<View className="h-24">{list.isFetchingNextPage && <Spinner />}</View>}
      />
      {mayPost && tab === "boards" && (
        <View className="absolute right-4 bottom-6">
          <Button
            testID="thread-new"
            size="lg"
            icon={<PenLine size={20} color={colors["on-brand"]} />}
            onPress={() =>
              router.push(
                `/g/${c.handle}/new${board.channelId ? `?channel=${board.channelId}` : ""}`,
              )
            }
          >
            {t("compose.new")}
          </Button>
        </View>
      )}
    </View>
  );
}

/** Its rules and facts. */
function About({ community: c }: { community: community.Community }) {
  const { t, i18n } = useTranslation(NS);
  const day = (at: community.Community["createdAt"]) =>
    at ? new Date(toMillis(at)).toLocaleDateString(i18n.language) : "—";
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
          value={t("about.memberOf", { count: c.memberCount, max: c.maxMembers })}
        />
        <Fact label={t("about.threads")} value={String(c.threadCount)} />
        <Fact label={t("about.created")} value={day(c.createdAt)} />
        <Fact label={t("about.active")} value={day(c.lastActivityAt)} />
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
