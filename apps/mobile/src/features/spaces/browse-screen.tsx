import { useQueryClient } from "@tanstack/react-query";
import { type chat, spaces } from "@tokuly/api";
import { isTogetherKind, spacesKeys, startOf, type TogetherKindId } from "@tokuly/core/spaces";
import { router } from "expo-router";
import { type ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Heading } from "#/components/block";
import { Button } from "#/components/button";
import { DecisionPlace, useDecided } from "#/components/decided";
import { FillsDown, Held } from "#/components/held";
import { useNameOf } from "#/components/identity";
import { LoadMore } from "#/components/load-more";
import { NewButton } from "#/components/new-button";
import { Notice } from "#/components/notice";
import { CountBadge, EmptyState, NotRead, notRead, Spinner } from "#/components/page";
import { ScrollView } from "#/components/scroll-view";
import { TabPages, Tabs } from "#/components/tabs";
import { Nothing } from "#/features/create/nothing";
import { startTogether } from "#/features/create/store";
import { PullRefreshControl } from "#/lib/pull-refresh";
import { sticker, useTheme } from "#/lib/theme";
import {
  useGroupRooms,
  useInvitations,
  useLiveSpaces,
  useMySpaces,
  usePopularTags,
  useRespondToInvite,
  useSpacesConfig,
  useUpcomingSpaces,
} from "./data";
import { MySpaceActions } from "./my-space-actions";
import { HangoutCard, SpaceCard } from "./parts";
import { ReminderButton } from "./reminder-button";
import { TogetherList } from "./together";

const TABS = ["discover", "hangouts", "mine"] as const;
type Tab = (typeof TABS)[number];

const LANGUAGES = ["", "ja", "en"] as const;

/** A heading over a group of cards, what narrows it, and what stands there while it is empty. */
function Group({
  title,
  filters,
  children,
  empty,
  more,
  testID,
}: {
  title: string;
  filters?: ReactNode;
  children: ReactNode[];
  /** Without it an empty group is left out. */
  empty?: ReactNode;
  more?: ReactNode;
  testID: string;
}) {
  if (children.length === 0 && !empty) return null;
  return (
    <View testID={testID} className="gap-3 pb-6">
      <Heading>{title}</Heading>
      {filters}
      {children.length === 0 ? empty : children}
      {more}
    </View>
  );
}

/** One thing a list is narrowed by, on or off. */
function Filter({
  label,
  on,
  onPress,
  testID,
}: {
  label: string;
  on: boolean;
  onPress(): void;
  testID: string;
}) {
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityState={{ selected: on }}
      onPress={onPress}
      className={`h-11 justify-center self-start rounded-full border-2 px-4 ${
        on ? "border-ink bg-brand" : "border-line bg-surface active:bg-surface-2"
      }`}
    >
      <Text className={`text-sm font-bold ${on ? "text-on-brand" : "text-ink-soft"}`}>{label}</Text>
    </Pressable>
  );
}

/**
 * `/spaces`: who is talking now (friends first) and what is coming, the viewer's hangouts, and
 * their own rooms. `tab`, `tag` and `kind` are the link's.
 */
export function BrowseSpacesScreen({
  tab: asked,
  tag = "",
  kind: linkedKind,
}: {
  tab?: string;
  tag?: string;
  kind?: string;
}) {
  const { t } = useTranslation("spaces");
  const [tab, setTab] = useState<Tab>(TABS.find((known) => known === asked) ?? "discover");
  const [kind, setKind] = useState(isTogetherKind(linkedKind) ? linkedKind : undefined);
  const audioOff = useSpacesConfig().data?.audioEnabled === false;
  const invitations = useInvitations().data?.length ?? 0;
  return (
    <View className="flex-1 bg-bg" testID="spaces-browse">
      {tab === "discover" ? (
        <NewButton testID="spaces-create" onPress={() => startTogether({ kind: startOf(kind) })}>
          {t("start.action")}
        </NewButton>
      ) : tab === "hangouts" ? (
        <NewButton testID="hangouts-create" onPress={() => startTogether({ kind: "hangout" })}>
          {t("hangouts.create")}
        </NewButton>
      ) : (
        <NewButton
          testID="spaces-schedule"
          onPress={() => startTogether({ kind: "room", later: true })}
        >
          {t("mine.schedule")}
        </NewButton>
      )}
      <View className="px-4 pt-3 pb-2">
        <Tabs
          testID="spaces-tab"
          items={[
            { value: "discover", label: t("tabs.discover") },
            { value: "hangouts", label: t("tabs.hangouts"), badge: invitations },
            { value: "mine", label: t("tabs.mine") },
          ]}
          value={tab}
          onChange={setTab}
        />
      </View>
      <TabPages values={TABS} value={tab} onChange={setTab}>
        {(page) =>
          page === "discover" ? (
            <Discover
              linkedTag={tag}
              audioOff={audioOff}
              kind={kind}
              onKind={setKind}
              onCreate={() => startTogether({ kind: "room" })}
            />
          ) : page === "hangouts" ? (
            <Hangouts />
          ) : (
            <Mine onSchedule={() => startTogether({ kind: "room", later: true })} />
          )
        }
      </TabPages>
    </View>
  );
}

function Discover({
  linkedTag,
  kind,
  onKind,
  audioOff,
  onCreate,
}: {
  linkedTag: string;
  kind: TogetherKindId | undefined;
  onKind(kind: TogetherKindId | undefined): void;
  audioOff: boolean;
  onCreate(): void;
}) {
  const { t } = useTranslation("spaces");
  const queryClient = useQueryClient();
  const [tag, setTag] = useState(linkedTag);
  const [language, setLanguage] = useState<(typeof LANGUAGES)[number]>("");
  const [remindersOnly, setRemindersOnly] = useState(false);
  const trending = useLiveSpaces(spaces.LiveScope.PUBLIC, tag, language);
  const upcoming = useUpcomingSpaces(tag, language, remindersOnly);
  // Unread is quiet: the tags only narrow the rooms, which are all listed without them.
  const tags = usePopularTags(language);
  const publicRooms = trending.data?.pages.flatMap((page) => page.spaces) ?? [];
  const planned = upcoming.data?.pages.flatMap((page) => page.spaces) ?? [];
  const popular = tags.data?.map((entry) => entry.tag) ?? [];
  // A tag that is being filtered by stays on offer, also when nothing is live under it.
  const offered = tag && !popular.includes(tag) ? [tag, ...popular] : popular;
  return (
    <ScrollView
      testID="spaces-discover"
      contentContainerClassName="px-4 pt-2 pb-12"
      refreshControl={
        <PullRefreshControl
          refresh={async () => {
            await Promise.all([
              queryClient.refetchQueries({ queryKey: spacesKeys.together }),
              trending.refetch(),
              upcoming.refetch(),
              tags.refetch(),
            ]);
          }}
        />
      }
    >
      <FillsDown>
        {audioOff && (
          <View className="mb-5">
            <Notice tone="warn">{t("audioOff")}</Notice>
          </View>
        )}
        <TogetherList kind={kind} onKind={onKind} />
        <Group
          title={t("discover.trending")}
          testID="spaces-trending"
          filters={
            <ScrollView horizontal showsHorizontalScrollIndicator={false} className="-mx-4">
              <View className="flex-row gap-2 px-4">
                {LANGUAGES.map((option) => (
                  <Filter
                    key={option || "all"}
                    testID={`spaces-language-${option || "all"}`}
                    label={t(`language.${option || "all"}`)}
                    on={language === option}
                    onPress={() => setLanguage(option)}
                  />
                ))}
                {offered.map((entry) => (
                  <Filter
                    key={entry}
                    testID={`spaces-tag-${entry}`}
                    label={`#${entry}`}
                    on={tag === entry}
                    onPress={() => setTag(tag === entry ? "" : entry)}
                  />
                ))}
              </View>
            </ScrollView>
          }
          empty={
            notRead(trending) ? (
              <NotRead
                query={trending}
                loading={
                  <Held>
                    <Spinner />
                  </Held>
                }
              />
            ) : tag ? (
              <EmptyState
                emoji="🎙️"
                title={t("discover.emptyTag", { tag })}
                body={t("discover.emptyBody")}
              />
            ) : (
              <Nothing of="spaces" runs={{ space: onCreate }} />
            )
          }
          more={<LoadMore button query={trending} />}
        >
          {publicRooms.map((space) => (
            <SpaceCard key={space.id} space={space} />
          ))}
        </Group>
        <Group
          title={t("discover.upcoming")}
          testID="spaces-upcoming"
          filters={
            <Filter
              testID="spaces-reminders-only"
              label={t("discover.remindersOnly")}
              on={remindersOnly}
              onPress={() => setRemindersOnly(!remindersOnly)}
            />
          }
          empty={
            notRead(upcoming) ? (
              <NotRead
                query={upcoming}
                compact
                loading={
                  <Held>
                    <Spinner />
                  </Held>
                }
              />
            ) : (
              <Text className="py-6 text-center text-sm font-bold text-ink-faint">
                {t(remindersOnly ? "discover.noReminders" : "discover.noUpcoming")}
              </Text>
            )
          }
          more={<LoadMore button query={upcoming} />}
        >
          {planned.map((space) => (
            <SpaceCard
              key={space.id}
              space={space}
              action={
                space.viewer && space.viewer.role !== spaces.SpaceRole.HOST ? (
                  <ReminderButton space={space} />
                ) : undefined
              }
            />
          ))}
        </Group>
      </FillsDown>
    </ScrollView>
  );
}

/** The viewer's own rooms, planned, live and over, with what they do about each. */
function Mine({ onSchedule }: { onSchedule(): void }) {
  const mine = useMySpaces();
  const rooms = mine.data?.pages.flatMap((page) => page.spaces) ?? [];
  return (
    <ScrollView
      testID="spaces-mine"
      contentContainerClassName="gap-3 px-4 pt-2 pb-12"
      refreshControl={<PullRefreshControl refresh={() => mine.refetch()} />}
    >
      {rooms.map((space) => (
        <SpaceCard key={space.id} space={space} action={<MySpaceActions space={space} />} />
      ))}
      {notRead(mine) ? (
        <NotRead query={mine} />
      ) : rooms.length === 0 ? (
        <Nothing of="mySpaces" runs={{ spaceLater: onSchedule }} />
      ) : null}
      <LoadMore button query={mine} />
    </ScrollView>
  );
}

function Hangouts() {
  const nameOf = useNameOf();
  const { t } = useTranslation("spaces");
  const { colors } = useTheme();
  const rooms = useGroupRooms();
  const asked = useInvitations();
  const { respond, answering } = useRespondToInvite();
  const invitations = useDecided(asked.data ?? [], ({ conversationId }) => conversationId);
  const answer = async (invitation: chat.GroupInvitation, accept: boolean) => {
    if (await invitations.hold(respond(invitation.conversationId, accept), invitation))
      invitations.decide(invitation, t(accept ? "hangouts.accepted" : "hangouts.declined"));
  };
  const hangouts = rooms.data?.pages.flatMap((page) => page.rooms) ?? [];
  return (
    <ScrollView
      testID="spaces-hangouts"
      contentContainerClassName="gap-3 px-4 pt-2 pb-12"
      refreshControl={
        <PullRefreshControl refresh={() => Promise.all([rooms.refetch(), asked.refetch()])} />
      }
    >
      {invitations.rows.length > 0 && (
        <View className="flex-row items-center gap-2 pt-3">
          <Heading inLine="shrinks">{t("hangouts.invitations")}</Heading>
          <CountBadge count={asked.data?.length ?? 0} />
        </View>
      )}
      {invitations.rows.map((asking) => (
        <View
          key={asking.conversationId}
          testID="hangout-invitation"
          className="gap-3 rounded-card bg-surface p-4"
          style={sticker(colors)}
        >
          <Pressable
            testID="hangout-invitation-open"
            accessibilityRole="link"
            // One declined is nobody's to open; one accepted is among the groups below.
            disabled={invitations.saidOf(asking) !== undefined}
            onPress={() =>
              router.push({ pathname: "/chat/[id]/info", params: { id: asking.conversationId } })
            }
            className="gap-1"
          >
            <Text className="text-base font-black text-ink">
              {`${asking.emoji} ${asking.name}`.trim()}
            </Text>
            <Text className="text-xs font-bold text-ink-soft">
              {t("hangouts.invitedBy", {
                name: nameOf({ user: asking.owner }),
                count: asking.memberCount,
              })}
            </Text>
          </Pressable>
          <DecisionPlace said={invitations.saidOf(asking)}>
            <View className="flex-row gap-2">
              <Button
                testID="hangout-accept"
                size="sm"
                loading={answering === asking.conversationId}
                onPress={() => void answer(asking, true)}
              >
                {t("hangouts.accept")}
              </Button>
              <Button
                size="sm"
                variant="ghost"
                disabled={answering === asking.conversationId}
                onPress={() => void answer(asking, false)}
              >
                {t("hangouts.decline")}
              </Button>
            </View>
          </DecisionPlace>
        </View>
      ))}
      {hangouts.length > 0 && invitations.rows.length > 0 && <View className="h-3" />}
      {hangouts.map((hangout) => (
        <HangoutCard key={hangout.groupId} hangout={hangout} />
      ))}
      <LoadMore button query={rooms} />
      {notRead(rooms) || notRead(asked) ? (
        <NotRead query={[rooms, asked]} />
      ) : hangouts.length + invitations.rows.length === 0 ? (
        <Nothing of="hangouts" />
      ) : null}
    </ScrollView>
  );
}
