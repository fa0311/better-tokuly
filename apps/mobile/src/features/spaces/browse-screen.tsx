import { useQueryClient } from "@tanstack/react-query";
import { spaces } from "@tokuly/api";
import { answerHangout, forgetHangout, spacesKeys } from "@tokuly/core/spaces";
import { SPACES_ANSWERS } from "@tokuly/core/spaces/answers";
import { type ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, Text, View } from "react-native";
import { Button } from "#/components/button";
import { useNameOf } from "#/components/identity";
import { LoadMore } from "#/components/load-more";
import { NewButton } from "#/components/new-button";
import { CountBadge, EmptyState, NotRead, notRead } from "#/components/page";
import { TabPages, Tabs } from "#/components/tabs";
import { toast } from "#/components/toast";
import { Nothing } from "#/features/create/nothing";
import { asAccount } from "#/features/session/as-account";
import { errorMessage } from "#/lib/errors";
import { PullRefreshControl } from "#/lib/pull-refresh";
import { say } from "#/lib/say";
import { sticker, useTheme } from "#/lib/theme";
import {
  hangoutClient,
  useHangouts,
  useLiveSpaces,
  useMySpaces,
  usePopularTags,
  useSpacesConfig,
  useUpcomingSpaces,
} from "./data";
import { FriendsInRoomsStrip } from "./friends-in-rooms";
import { HangoutForm } from "./hangout-form";
import { MySpaceActions } from "./my-space-actions";
import { HangoutCard, SpaceCard } from "./parts";
import { ReminderButton } from "./reminder-button";
import { SpaceForm } from "./space-form";

const TABS = ["discover", "hangouts", "mine"] as const;
type Tab = (typeof TABS)[number];

const LANGUAGES = ["", "ja", "en"] as const;

/** A heading over a group of cards, what narrows it, and what stands there while it is empty. */
function Shelf({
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
      <Text className="text-lg font-black text-ink">{title}</Text>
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
 * their own rooms. `tab` and `tag` are the link's.
 */
export function BrowseSpacesScreen({ tab: asked, tag = "" }: { tab?: string; tag?: string }) {
  const { t } = useTranslation("spaces");
  const [tab, setTab] = useState<Tab>(TABS.find((known) => known === asked) ?? "discover");
  const [creating, setCreating] = useState<"now" | "later" | null>(null);
  const [hangingOut, setHangingOut] = useState(false);
  const audioOff = useSpacesConfig().data?.audioEnabled === false;
  const invitations = useHangouts().data?.invitations.length ?? 0;
  return (
    <View className="flex-1 bg-bg" testID="spaces-browse">
      {tab === "discover" ? (
        <NewButton testID="spaces-create" disabled={audioOff} onPress={() => setCreating("now")}>
          {t("create")}
        </NewButton>
      ) : tab === "hangouts" ? (
        <NewButton testID="hangouts-create" onPress={() => setHangingOut(true)}>
          {t("hangouts.create")}
        </NewButton>
      ) : (
        <NewButton testID="spaces-schedule" onPress={() => setCreating("later")}>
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
            <Discover linkedTag={tag} audioOff={audioOff} onCreate={() => setCreating("now")} />
          ) : page === "hangouts" ? (
            <Hangouts />
          ) : (
            <Mine onSchedule={() => setCreating("later")} />
          )
        }
      </TabPages>
      <SpaceForm
        visible={creating !== null}
        schedule={creating === "later"}
        onClose={() => setCreating(null)}
      />
      <HangoutForm visible={hangingOut} onClose={() => setHangingOut(false)} />
    </View>
  );
}

function Discover({
  linkedTag,
  audioOff,
  onCreate,
}: {
  linkedTag: string;
  audioOff: boolean;
  onCreate(): void;
}) {
  const { t } = useTranslation("spaces");
  const [tag, setTag] = useState(linkedTag);
  const [language, setLanguage] = useState<(typeof LANGUAGES)[number]>("");
  const [remindersOnly, setRemindersOnly] = useState(false);
  const friends = useLiveSpaces(spaces.LiveScope.FRIENDS);
  const trending = useLiveSpaces(spaces.LiveScope.PUBLIC, tag, language);
  const upcoming = useUpcomingSpaces(tag, language, remindersOnly);
  // Unread is quiet: the tags only narrow the rooms, which are all listed without them.
  const tags = usePopularTags(language);
  const friendRooms = friends.data?.pages.flatMap((page) => page.spaces) ?? [];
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
              friends.refetch(),
              trending.refetch(),
              upcoming.refetch(),
              tags.refetch(),
            ]);
          }}
        />
      }
    >
      {audioOff && (
        <Text className="mb-5 rounded-card bg-sun/40 px-4 py-3 text-sm font-bold text-ink">
          {t("audioOff")}
        </Text>
      )}
      <FriendsInRoomsStrip />
      <Shelf
        title={t("discover.friends")}
        testID="spaces-friends"
        empty={friends.isError ? <NotRead query={friends} compact /> : undefined}
        more={<LoadMore button query={friends} />}
      >
        {friendRooms.map((space) => (
          <SpaceCard key={space.id} space={space} />
        ))}
      </Shelf>
      <Shelf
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
            <NotRead query={trending} />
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
      </Shelf>
      <Shelf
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
            <NotRead query={upcoming} compact />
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
      </Shelf>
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
  const queryClient = useQueryClient();
  const board = useHangouts();
  const [answering, setAnswering] = useState("");
  const respond = async (hangout: spaces.Hangout, accept: boolean) => {
    setAnswering(hangout.id);
    try {
      const answered = await asAccount(() =>
        answerHangout(
          queryClient,
          hangout.id,
          hangoutClient().respondToHangoutInvite({ hangoutId: hangout.id, accept }),
        ),
      );
      if (!answered) return;
      if (accept) {
        say(SPACES_ANSWERS, "toast.hangoutJoined");
      } else forgetHangout(queryClient, hangout.id);
      void queryClient.invalidateQueries({ queryKey: spacesKeys.hangouts });
    } catch (error) {
      toast.error(errorMessage(error, { namespace: "spaces" }));
    } finally {
      setAnswering("");
    }
  };
  const invitations = board.data?.invitations ?? [];
  const hangouts = board.data?.hangouts ?? [];
  return (
    <ScrollView
      testID="spaces-hangouts"
      contentContainerClassName="gap-3 px-4 pt-2 pb-12"
      refreshControl={<PullRefreshControl refresh={() => board.refetch()} />}
    >
      {invitations.length > 0 && (
        <View className="flex-row items-center gap-2 pt-3">
          <Text className="text-lg font-black text-ink">{t("hangouts.invitations")}</Text>
          <CountBadge count={invitations.length} />
        </View>
      )}
      {invitations.map((hangout) => (
        <View
          key={hangout.id}
          testID="hangout-invitation"
          className="gap-3 rounded-card bg-surface p-4"
          style={sticker(colors)}
        >
          <Text className="text-base font-black text-ink">
            {`${hangout.emoji} ${hangout.name}`.trim()}
          </Text>
          <Text className="text-xs font-bold text-ink-soft">
            {t("hangouts.invitedBy", {
              name: nameOf({ user: hangout.owner }),
              count: hangout.memberCount,
            })}
          </Text>
          <View className="flex-row gap-2">
            <Button
              testID="hangout-accept"
              size="sm"
              loading={answering === hangout.id}
              onPress={() => void respond(hangout, true)}
            >
              {t("hangouts.accept")}
            </Button>
            <Button
              size="sm"
              variant="ghost"
              disabled={answering === hangout.id}
              onPress={() => void respond(hangout, false)}
            >
              {t("hangouts.decline")}
            </Button>
          </View>
        </View>
      ))}
      {hangouts.length > 0 && invitations.length > 0 && <View className="h-3" />}
      {hangouts.map((hangout) => (
        <HangoutCard key={hangout.id} hangout={hangout} />
      ))}
      {notRead(board) ? (
        <NotRead query={board} />
      ) : hangouts.length + invitations.length === 0 ? (
        <Nothing of="hangouts" />
      ) : null}
    </ScrollView>
  );
}
