import { timestampFromDate } from "@bufbuild/protobuf/wkt";
import { useInfiniteQuery, useQuery, useQueryClient } from "@tanstack/react-query";
import { common, engagement, feed, toDate, toMillis } from "@tokuly/api";
import { engagementKeys } from "@tokuly/core/engagement";
import { Stack } from "expo-router";
import { CalendarHeart, ChevronRight, MoreHorizontal, Sparkles, Trash2 } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, Text, View } from "react-native";
import { ActionSheet } from "#/components/action-sheet";
import { Button } from "#/components/button";
import { Chip } from "#/components/card";
import { ChoiceChips } from "#/components/choice-chips";
import { ConfirmDialog, confirm } from "#/components/confirm";
import { SwitchRow } from "#/components/form-rows";
import { IconButton } from "#/components/icon-button";
import { UserRow } from "#/components/identity";
import { LoadMore, loadMore } from "#/components/load-more";
import { EmptyState, ErrorNote, Spinner } from "#/components/page";
import { Sheet } from "#/components/sheet";
import { TabPages, Tabs } from "#/components/tabs";
import { toast } from "#/components/toast";
import { openPath } from "#/features/history/open";
import { asAccount } from "#/features/session/as-account";
import { api } from "#/lib/api";
import { errorMessage } from "#/lib/errors";
import { useTheme } from "#/lib/theme";
import { useNote } from "../data";
import { NoteCard, noteAge } from "../note-card";
import { activityClient, activityKeys, useFriendsActivity, useMyActivity } from "./data";
import { ActivityDays, ActivityRow, ActivityThumb } from "./row";

export const ACTIVITY_TABS = ["mine", "friends", "reports"] as const;
export type ActivityTab = (typeof ACTIVITY_TABS)[number];

/**
 * `/activity`, as the web's: everything the viewer did (which they can prune,
 * clear and hide from others kind by kind), what their friends have been
 * doing, and the reports the viewer filed.
 */
export function ActivityScreen({ tab: initial }: { tab: ActivityTab }) {
  const { t } = useTranslation("notes");
  const { colors } = useTheme();
  const [tab, setTab] = useState<ActivityTab>(initial);
  const [menu, setMenu] = useState(false);
  const [sheet, setSheet] = useState<"clear" | "preferences">();
  return (
    <View testID="activity-screen" className="flex-1 bg-bg">
      <Stack.Screen
        options={{
          title: t("activity.title"),
          headerRight: () =>
            tab === "mine" ? (
              <IconButton
                testID="activity-menu"
                label={t("activity.menu")}
                icon={<MoreHorizontal size={22} color={colors.ink} />}
                onPress={() => setMenu(true)}
              />
            ) : null,
        }}
      />
      <View className="px-4 pt-3 pb-2">
        <Tabs
          testID="activity-tab"
          items={ACTIVITY_TABS.map((key) => ({ value: key, label: t(`activity.tabs.${key}`) }))}
          value={tab}
          onChange={setTab}
        />
      </View>
      <TabPages values={ACTIVITY_TABS} value={tab} onChange={setTab}>
        {(page) =>
          page === "mine" ? <MyLog /> : page === "friends" ? <FriendsLog /> : <MyReports />
        }
      </TabPages>
      <ActionSheet
        visible={menu}
        onClose={() => setMenu(false)}
        actions={[
          {
            key: "preferences",
            label: t("activity.preferences.open"),
            onPress: () => setSheet("preferences"),
          },
          {
            key: "clear",
            label: t("activity.clear.open"),
            destructive: true,
            onPress: () => setSheet("clear"),
          },
        ]}
      />
      {sheet === "clear" && <ClearDialog onClose={() => setSheet(undefined)} />}
      <PreferencesSheet visible={sheet === "preferences"} onClose={() => setSheet(undefined)} />
    </View>
  );
}

/** Which kinds of the viewer's activity other people get to see. */
function useActivityPreferences(enabled = true) {
  return useQuery({
    queryKey: activityKeys.preferences,
    queryFn: async () => (await activityClient().getActivityPreferences({})).kinds,
    enabled,
  });
}

/**
 * The kinds a filter offers: those the log holds. A family (`note`) and its
 * members can carry the same name; each name is offered once, as its widest kind.
 */
function filterKinds(kinds: feed.ActivityKindPreference[] | undefined) {
  const byLabel = new Map<string, feed.ActivityKindPreference>();
  for (const entry of kinds ?? []) {
    if (entry.entryCount <= 0) continue;
    const known = byLabel.get(entry.label);
    if (!known || entry.kind.length < known.kind.length) byLabel.set(entry.label, entry);
  }
  return [...byLabel.values()];
}

/** The viewer's own past in other shapes: the stories kept, and the summaries of a period. */
function PastLinks() {
  const { t } = useTranslation("notes");
  const { colors } = useTheme();
  const links = [
    { path: "/stories/archive", label: t("shortcuts.archive"), Icon: CalendarHeart },
    { path: "/recap", label: t("shortcuts.recap"), Icon: Sparkles },
  ];
  return (
    <View className="flex-row flex-wrap gap-2">
      {links.map(({ path, label, Icon }) => (
        <Button
          key={path}
          size="sm"
          variant="secondary"
          icon={<Icon size={16} color={colors.ink} />}
          onPress={() => openPath(path)}
        >
          {label}
        </Button>
      ))}
    </View>
  );
}

function MyLog() {
  const { t } = useTranslation("notes");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const [kind, setKind] = useState("");
  const query = useMyActivity(kind);
  const kinds = filterKinds(useActivityPreferences().data);

  const remove = async (activity: feed.Activity) => {
    const yes = await confirm({
      title: t("activity.deleteTitle"),
      description: `${t("activity.deleteBody")}\n\n${activity.summary}`,
      confirmLabel: t("activity.deleteConfirm"),
      danger: true,
    });
    if (!yes) return;
    try {
      const done = await asAccount(() =>
        activityClient().deleteActivity({ activityId: activity.id }),
      );
      if (done === undefined) return;
      await queryClient.invalidateQueries({ queryKey: activityKeys.all });
      toast(t("activity.deleted"));
    } catch (error) {
      toast.error(errorMessage(error, { namespace: "notes" }));
    }
  };

  const activities = query.data?.pages.flatMap((page) => page.activities) ?? [];
  return (
    <ScrollView
      testID="activity-mine"
      contentContainerClassName="gap-4 px-4 pb-12"
      onScroll={({ nativeEvent: { contentOffset, contentSize, layoutMeasurement } }) => {
        if (contentOffset.y + layoutMeasurement.height >= contentSize.height - 600) loadMore(query);
      }}
      scrollEventThrottle={200}
    >
      <PastLinks />
      {kinds.length > 1 && (
        <ChoiceChips
          testID="activity-kind"
          label={t("activity.filter")}
          value={kind}
          onChange={setKind}
          options={[
            { value: "", label: t("activity.allKinds") },
            ...kinds.map((entry) => ({
              value: entry.kind,
              label: `${entry.label} ${entry.entryCount}`,
            })),
          ]}
        />
      )}
      {query.isPending ? (
        <Spinner />
      ) : query.isError ? (
        <ErrorNote>{errorMessage(query.error, { namespace: "notes" })}</ErrorNote>
      ) : activities.length === 0 ? (
        <EmptyState
          emoji="🐾"
          title={t("activity.empty.mine")}
          body={t("activity.empty.mineBody")}
        />
      ) : (
        <ActivityDays
          activities={activities}
          row={(activity) => (
            <ActivityRow
              activity={activity}
              showAudience
              trailing={
                <IconButton
                  testID={`activity-delete-${activity.id}`}
                  label={t("activity.delete")}
                  icon={<Trash2 size={18} color={colors["ink-faint"]} />}
                  onPress={() => void remove(activity)}
                />
              }
            />
          )}
        />
      )}
      <LoadMore query={query} />
    </ScrollView>
  );
}

function FriendsLog() {
  const { t } = useTranslation("notes");
  const query = useFriendsActivity("");
  if (query.isPending) return <Spinner />;
  if (query.isError)
    return <ErrorNote>{errorMessage(query.error, { namespace: "notes" })}</ErrorNote>;
  const cards = query.data.pages.flatMap((page) => page.cards);
  if (cards.length === 0)
    return (
      <EmptyState
        emoji="👀"
        title={t("activity.empty.friends")}
        body={t("activity.empty.friendsBody")}
      />
    );
  return (
    <ScrollView
      testID="activity-friends"
      contentContainerClassName="gap-2.5 px-4 pb-12"
      onScroll={({ nativeEvent: { contentOffset, contentSize, layoutMeasurement } }) => {
        if (contentOffset.y + layoutMeasurement.height >= contentSize.height - 600) loadMore(query);
      }}
      scrollEventThrottle={200}
    >
      {cards.map((card) =>
        card.activity ? <ActivityCard key={card.activity.id} card={card} /> : null,
      )}
      <LoadMore query={query} />
    </ScrollView>
  );
}

/** One card of the friends' log: a note as the note, anything else as what happened and a way in. */
function ActivityCard({ card }: { card: feed.ActivityCard }) {
  const activity = card.activity as feed.Activity;
  const noteId =
    card.type === feed.ActivityCardType.NOTE && activity.subject?.type === common.SubjectType.NOTE
      ? activity.subject.id
      : "";
  if (noteId) return <FeedNote noteId={noteId} card={card} />;
  return <CompactCard card={card} />;
}

function FeedNote({ noteId, card }: { noteId: string; card: feed.ActivityCard }) {
  const note = useNote(noteId);
  if (note.isPending) return <Spinner />;
  // A note that is gone (or no longer for the viewer's eyes) simply leaves the log.
  if (!note.data) return null;
  return (
    <View testID={`activity-card-${card.activity?.id}`} className="-mx-4">
      <NoteCard note={note.data} />
    </View>
  );
}

function CompactCard({ card }: { card: feed.ActivityCard }) {
  const { t } = useTranslation("notes");
  const { colors } = useTheme();
  const activity = card.activity as feed.Activity;
  return (
    <View
      testID={`activity-card-${activity.id}`}
      className="gap-2 rounded-[20px] border-2 border-line bg-surface py-2"
    >
      <UserRow
        user={activity.actor}
        detail={`${noteAge(toMillis(activity.occurredAt))} · ${activity.kindLabel}`}
      >
        {card.count > 1 ? (
          <View className="rounded-full bg-brand-soft px-2 py-0.5">
            <Text className="text-xs font-black text-brand">
              {t("feed.more", { count: card.count - 1 })}
            </Text>
          </View>
        ) : null}
      </UserRow>
      <Pressable
        accessibilityRole={activity.path ? "link" : undefined}
        disabled={!activity.path}
        onPress={() => openPath(activity.path)}
        className="mx-3 flex-row items-center gap-3 rounded-2xl bg-surface-2 px-3 py-2.5"
      >
        <ActivityThumb activity={activity} size={48} />
        <Text numberOfLines={2} className="min-w-0 flex-1 text-[15px] font-bold text-ink">
          {activity.summary}
        </Text>
        {activity.path ? <ChevronRight size={18} color={colors["ink-faint"]} /> : null}
      </Pressable>
    </View>
  );
}

type ClearRange = "today" | "week" | "month" | "everything";

/** Where a range starts (it always runs up to now); `undefined` = the whole log. */
function rangeStart(range: ClearRange, now = new Date()): Date | undefined {
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (range === "week") start.setDate(start.getDate() - 6);
  else if (range === "month") start.setDate(start.getDate() - 29);
  else if (range === "everything") return undefined;
  return start;
}

/** Removes the viewer's entries of a time range, optionally of one kind only. */
function ClearDialog({ onClose }: { onClose(): void }) {
  const { t } = useTranslation("notes");
  const queryClient = useQueryClient();
  const kinds = filterKinds(useActivityPreferences().data);
  const [range, setRange] = useState<ClearRange>("today");
  const [kind, setKind] = useState("");
  const [busy, setBusy] = useState(false);
  const clear = async () => {
    setBusy(true);
    try {
      const from = rangeStart(range);
      const answer = await asAccount(() =>
        activityClient().clearActivity({
          from: from ? timestampFromDate(from) : undefined,
          kindPrefix: kind,
          everything: !from,
        }),
      );
      if (answer === undefined) return;
      await queryClient.invalidateQueries({ queryKey: activityKeys.all });
      toast(t("activity.clear.done", { count: answer.deletedCount }));
      onClose();
    } catch (error) {
      toast.error(errorMessage(error, { namespace: "notes" }));
    } finally {
      setBusy(false);
    }
  };
  return (
    <ConfirmDialog
      testID="activity-clear"
      open
      onOpenChange={(open) => !open && onClose()}
      title={t("activity.clear.title")}
      description={t("activity.clear.body")}
      confirmLabel={t("activity.clear.confirm")}
      danger
      loading={busy}
      onConfirm={() => void clear()}
    >
      <View className="gap-3">
        <ChoiceChips
          testID="activity-clear-range"
          label={t("activity.clear.range")}
          value={range}
          onChange={setRange}
          options={(["today", "week", "month", "everything"] as const).map((value) => ({
            value,
            label: t(`activity.clear.ranges.${value}`),
          }))}
        />
        {kinds.length > 1 && (
          <ChoiceChips
            testID="activity-clear-kind"
            label={t("activity.clear.kind")}
            value={kind}
            onChange={setKind}
            options={[
              { value: "", label: t("activity.allKinds") },
              ...kinds.map((entry) => ({ value: entry.kind, label: entry.label })),
            ]}
          />
        )}
      </View>
    </ConfirmDialog>
  );
}

/** Which kinds of the viewer's activity other people get to see; hiding a kind hides its past too. */
function PreferencesSheet({ visible, onClose }: { visible: boolean; onClose(): void }) {
  const { t } = useTranslation("notes");
  const queryClient = useQueryClient();
  const preferences = useActivityPreferences(visible);
  const [busy, setBusy] = useState(false);
  const change = async (kind: string, visibleToOthers: boolean) => {
    setBusy(true);
    queryClient.setQueryData<feed.ActivityKindPreference[]>(activityKeys.preferences, (current) =>
      current?.map((entry) => (entry.kind === kind ? { ...entry, visibleToOthers } : entry)),
    );
    try {
      const answer = await asAccount(() =>
        activityClient().setActivityKindVisibility({ kind, visibleToOthers }),
      );
      if (answer === undefined) return;
      queryClient.setQueryData(activityKeys.preferences, answer.kinds);
      // The viewer's own log marks hidden entries.
      void queryClient.invalidateQueries({ queryKey: activityKeys.all });
    } catch (error) {
      void queryClient.invalidateQueries({ queryKey: activityKeys.preferences });
      toast.error(errorMessage(error, { namespace: "notes" }));
    } finally {
      setBusy(false);
    }
  };
  const kinds = preferences.data ?? [];
  return (
    <Sheet visible={visible} onClose={onClose} testID="activity-preferences">
      <View className="gap-3 px-4 pb-6">
        <Text className="text-lg font-black text-ink">{t("activity.preferences.title")}</Text>
        <Text className="text-sm text-ink-soft">{t("activity.preferences.body")}</Text>
        {preferences.isPending ? (
          <Spinner />
        ) : (
          kinds.map((entry) => (
            <SwitchRow
              key={entry.kind}
              testID={`activity-kind-${entry.kind}`}
              label={entry.label}
              // Several kinds can share a name (a family and its members): the kind tells them apart.
              hint={
                [
                  kinds.some((other) => other.kind !== entry.kind && other.label === entry.label)
                    ? entry.kind
                    : "",
                  entry.entryCount > 0
                    ? t("activity.preferences.count", { count: entry.entryCount })
                    : "",
                ]
                  .filter(Boolean)
                  .join(" · ") || undefined
              }
              value={entry.visibleToOthers}
              disabled={busy}
              onChange={(next) => void change(entry.kind, next)}
            />
          ))
        )}
        <Text className="rounded-2xl bg-surface-2 px-3 py-2.5 text-sm leading-relaxed text-ink-soft">
          {t("activity.preferences.note")}
        </Text>
      </View>
    </Sheet>
  );
}

const STATUS: Record<engagement.ReportStatus, string> = {
  [engagement.ReportStatus.UNSPECIFIED]: "submitted",
  [engagement.ReportStatus.SUBMITTED]: "submitted",
  [engagement.ReportStatus.ACTION_TAKEN]: "actionTaken",
  [engagement.ReportStatus.NO_ACTION]: "noAction",
  [engagement.ReportStatus.SUPERSEDED]: "superseded",
};

const SUBJECT_KEYS: Partial<Record<common.SubjectType, string>> = {
  [common.SubjectType.USER]: "user",
  [common.SubjectType.CHANNEL]: "channel",
  [common.SubjectType.NOTE]: "note",
  [common.SubjectType.STORY]: "story",
  [common.SubjectType.VIDEO]: "video",
  [common.SubjectType.SHORT]: "short",
  [common.SubjectType.LIVE_STREAM]: "live",
  [common.SubjectType.CLIP]: "clip",
  [common.SubjectType.PLAYLIST]: "playlist",
  [common.SubjectType.COMMENT]: "comment",
  [common.SubjectType.STAMP_PACK]: "stampPack",
  [common.SubjectType.STAMP]: "stamp",
  [common.SubjectType.PLACE]: "place",
  [common.SubjectType.NEWS_ARTICLE]: "news",
  [common.SubjectType.REMOTE_ACCOUNT]: "user",
};

/** "通報履歴": what the viewer reported, newest first, each with where it stands. */
function MyReports() {
  const { t, i18n } = useTranslation("mobile");
  const { t: tl } = useTranslation("live");
  const { colors } = useTheme();
  const query = useInfiniteQuery({
    queryKey: engagementKeys.reports,
    queryFn: ({ pageParam }) =>
      api()
        .service(engagement.ReportService)
        .listMyReports({ page: { cursor: pageParam, limit: 30 } }),
    initialPageParam: "",
    getNextPageParam: (last) => last.page?.nextCursor || undefined,
  });
  if (query.isPending) return <Spinner />;
  if (query.isError) return <ErrorNote>{errorMessage(query.error)}</ErrorNote>;
  const reports = query.data.pages.flatMap((page) => page.reports);
  if (reports.length === 0)
    return <EmptyState emoji="🕊️" title={t("myReports.empty")} body={t("myReports.emptyBody")} />;
  const date = (value: Date) =>
    value.toLocaleDateString(i18n.language, { year: "numeric", month: "short", day: "numeric" });
  return (
    <ScrollView testID="activity-reports" contentContainerClassName="gap-3 px-4 pb-12">
      {reports.map((report) => {
        const created = toDate(report.createdAt);
        const resolved = toDate(report.resolvedAt);
        const category = engagement.ReportCategory[report.category];
        return (
          <View
            key={report.id}
            testID={`report-${report.id}`}
            className="gap-3 rounded-card border-2 border-line bg-surface p-4"
          >
            <View className="flex-row flex-wrap items-center gap-2">
              <Chip>{t(`myReports.status.${STATUS[report.status] ?? "submitted"}`)}</Chip>
              {category && category !== "UNSPECIFIED" ? (
                <Chip>{tl(`app.report.categories.${category}`)}</Chip>
              ) : null}
              <Text className="ml-auto text-xs font-bold text-ink-faint">
                {created ? date(created) : ""}
              </Text>
            </View>
            <Pressable
              accessibilityRole={report.subjectPath ? "link" : undefined}
              disabled={!report.subjectPath}
              onPress={() => openPath(report.subjectPath)}
              className="flex-row items-center gap-2 rounded-2xl bg-surface-2 px-3 py-2.5"
            >
              <View className="min-w-0 flex-1">
                <Text className="text-xs font-black text-brand">
                  {t(
                    `myReports.subjects.${(report.subject && SUBJECT_KEYS[report.subject.type]) || "other"}`,
                  )}
                </Text>
                <Text numberOfLines={2} className="text-[15px] font-bold text-ink">
                  {report.subjectTitle || t("myReports.subjects.untitled")}
                </Text>
              </View>
              {report.subjectPath ? <ChevronRight size={18} color={colors["ink-faint"]} /> : null}
            </Pressable>
            {report.text ? (
              <Text className="text-sm leading-relaxed text-ink-soft">{report.text}</Text>
            ) : null}
            {resolved ? (
              <Text className="text-xs font-bold text-ink-faint">
                {t("myReports.resolvedOn", { date: date(resolved) })}
              </Text>
            ) : null}
          </View>
        );
      })}
      <LoadMore query={query} />
    </ScrollView>
  );
}
