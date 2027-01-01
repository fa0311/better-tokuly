import { community, toMillis } from "@tokuly/api";
import {
  canRead,
  isStaff,
  ROLE_KEYS,
  timeoutUntilMs,
  VISIBILITY_KEYS,
} from "@tokuly/core/community";
import { formatDate, formatNumber } from "@tokuly/core/format";
import { router } from "expo-router";
import { CalendarDays, Clock, Settings2, UsersRound } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { BeingChecked } from "#/components/being-checked";
import { Heading } from "#/components/block";
import { Chip } from "#/components/card";
import { Fact, Facts } from "#/components/facts";
import { RoleChip } from "#/components/identity";
import { FlashList, useKeptLength } from "#/components/list";
import { loadMore } from "#/components/load-more";
import { Notice } from "#/components/notice";
import { EmptyState, NotRead, notRead, Row, Section, Spinner } from "#/components/page";
import {
  ProfileBio,
  ProfileCount,
  ProfileCounts,
  ProfileHandle,
  ProfileHeader,
} from "#/components/profile";
import { ScrollView } from "#/components/scroll-view";
import { Tabs } from "#/components/tabs";
import { Nothing } from "#/features/create/nothing";
import { useEmojiText } from "#/features/emoji/emoji-text";
import { TextLinkCard } from "#/features/engagement/link-card";
import { useMe } from "#/features/session/store";
import { pictureUrl } from "#/lib/picture";
import { PullRefreshControl } from "#/lib/pull-refresh";
import { useTheme } from "#/lib/theme";
import { useOwnPicture } from "#/lib/withheld";
import { BoardControls, BoardEmpty, boardRows, renderThread, useBoard } from "./board";
import { CommunityActions, useMakeHere } from "./community-actions";
import { itemsOf, NS, useAnnouncements, useChannels, useCommunity } from "./data";
import { useSeesMembers } from "./members-screen";
import { MembershipButton } from "./membership";
import {
  CategoryChip,
  CommunityIcon,
  CommunityMissing,
  TagList,
  useWhen,
  VisibilityChip,
} from "./parts";
import { useCommunitySubject } from "./subject";
import { useCommunityTopic } from "./topic";

type Tab = "boards" | "news" | "about";

/**
 * `/g/<handle>`: a community — its front, its board, its announcements and what it is about.
 * `channel` (`?channel=`) is the one its board opens on.
 */
export function CommunityScreen({ handle, channel }: { handle: string; channel?: string }) {
  const query = useCommunity(handle);
  const c = query.data;
  useCommunitySubject(c);
  const readable = canRead(c ?? undefined, useMe()?.roles);
  useCommunityTopic(c);

  if (!c) return <CommunityMissing query={query} />;
  return <>{readable ? <Inside community={c} channel={channel} /> : <FrontDoor community={c} />}</>;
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
  const { colors } = useTheme();
  const when = useWhen();
  const timedOut = timeoutUntilMs(c.viewer, Date.now());
  const requested = c.viewer?.status === community.MembershipStatus.REQUESTED;
  const withEmoji = useEmojiText();
  const seesMembers = useSeesMembers(c);
  // Whoever could have chosen its pictures: only the one who did is told.
  const staff = isStaff(c);
  const banner = useOwnPicture(c.banner, staff);
  return (
    <View className="pb-4">
      <ProfileHeader
        banner={{
          url: pictureUrl(c.banner, 400),
          color: colors["brand-soft"],
          onError: banner.onError,
          over: banner.withheld && <BeingChecked />,
        }}
        face={<CommunityIcon community={c} size="xl" mine={staff} />}
        name={
          <Text testID="community-name" className="text-2xl font-black text-ink">
            {withEmoji(c.name, 24)}
          </Text>
        }
        handle={<ProfileHandle text={`+${c.handle}`} />}
        facts={
          <>
            <CategoryChip category={c.category} />
            <VisibilityChip visibility={c.visibility} />
            {c.viewer && <RoleChip personRole={ROLE_KEYS[c.viewer.role]} />}
            {c.schoolName !== "" && <Chip>{`🏫 ${c.schoolName}`}</Chip>}
          </>
        }
        bio={
          c.description !== "" ? (
            <View className="gap-2">
              <ProfileBio>{withEmoji(c.description, 18)}</ProfileBio>
              <TextLinkCard text={c.description} preview={c.linkPreview} />
            </View>
          ) : undefined
        }
        counts={
          <ProfileCounts>
            <ProfileCount
              value={c.memberCount}
              label={t("profile.members", { count: Number(c.memberCount) })}
              onPress={seesMembers ? () => router.push(`/g/${c.handle}/members`) : undefined}
            />
          </ProfileCounts>
        }
        primary={<MembershipButton community={c} block />}
        about={
          c.tags.length > 0 || timedOut > 0 || requested ? (
            <View className="gap-3">
              <TagList tags={c.tags} />
              {timedOut > 0 ? (
                <Notice tone="warn" icon={Clock}>
                  {t("timeout.you", { time: when(timedOut) })}
                </Notice>
              ) : (
                requested && (
                  <Notice testID="community-requested" icon={Clock}>
                    {t("join.requestedHint")}
                  </Notice>
                )
              )}
            </View>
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
  const seesMembers = useSeesMembers(c);
  const waiting = (c.viewer?.pendingRequestCount ?? 0) + (c.viewer?.reviewQueueCount ?? 0);
  return (
    <View className="px-4 pb-4">
      <Section>
        {seesMembers && (
          <Row
            testID="community-members"
            leading={<UsersRound size={20} color={colors.ink} />}
            title={t("tabs.members")}
            onPress={() => router.push(`/g/${c.handle}/members`)}
          />
        )}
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

function Inside({ community: c, channel }: { community: community.Community; channel?: string }) {
  const { t } = useTranslation(NS);
  const [tab, setTab] = useState<Tab>("boards");
  const length = useKeptLength();
  const board = useBoard(c.id, channel, length.keep);
  const channels = useChannels(c.id).data;
  const makeNews = useMakeHere(c, "thread");
  const news = useAnnouncements(c.id, tab === "news");
  const rows = tab === "boards" ? boardRows(board) : tab === "news" ? itemsOf(news.data) : [];
  const list = tab === "boards" ? board.threads : news;

  return (
    <View className="flex-1 bg-bg" testID="community-screen">
      <FlashList
        {...length.props}
        testID="community-list"
        data={rows}
        keyExtractor={(thread) => thread.id}
        renderItem={renderThread(
          c.handle,
          tab === "boards" && board.channelId === "" ? channels : undefined,
        )}
        extraData={channels}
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
                onChange={(next) => {
                  length.keep();
                  setTab(next);
                }}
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
  const withEmoji = useEmojiText();
  return (
    <View testID="community-about" className="gap-4 px-4 pb-8">
      {c.rules.length > 0 && (
        <View className="gap-2 rounded-card bg-surface p-4">
          <Heading level={3}>{t("about.rules")}</Heading>
          {c.rules.map((rule, index) => (
            <View key={`${index}-${rule.title}`} className="gap-0.5">
              <Text className="text-sm font-bold text-ink">
                {`${index + 1}. `}
                {withEmoji(rule.title, 18)}
              </Text>
              {rule.body !== "" && (
                <Text className="text-sm text-ink-soft">{withEmoji(rule.body, 18)}</Text>
              )}
            </View>
          ))}
        </View>
      )}
      <View className="gap-2 rounded-card bg-surface p-4">
        <Facts>
          <Fact label={t("about.visibility")}>
            {t(`visibility.${VISIBILITY_KEYS[c.visibility]}Hint`)}
          </Fact>
          <Fact label={t("about.members")}>
            {t("about.memberOf", {
              count: formatNumber(i18n.language, c.memberCount),
              max: formatNumber(i18n.language, c.maxMembers),
            })}
          </Fact>
          <Fact label={t("about.threads")}>{formatNumber(i18n.language, c.threadCount)}</Fact>
          <Fact label={t("about.created")}>
            {c.createdAt ? formatDate(i18n.language, toMillis(c.createdAt), "date") : "—"}
          </Fact>
          <Fact label={t("about.active")}>
            {c.lastActivityAt ? when(toMillis(c.lastActivityAt)) : "—"}
          </Fact>
        </Facts>
      </View>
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
          <Heading level={3}>{t("frontDoor.questions")}</Heading>
          {c.joinQuestions.map((question) => (
            <Text key={question} className="text-sm text-ink-soft">{`・${question}`}</Text>
          ))}
        </View>
      )}
      <About community={c} />
    </ScrollView>
  );
}
