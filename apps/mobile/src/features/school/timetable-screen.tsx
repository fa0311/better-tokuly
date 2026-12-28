import { useMutation, useQueryClient } from "@tanstack/react-query";
import { school } from "@tokuly/api";
import {
  collides,
  dayLabel,
  ERASER,
  inkOn,
  isPending,
  paint,
  pendingEntry,
  refreshSchool,
  type Slot,
  schoolKeys,
} from "@tokuly/core/school";
import { router, useLocalSearchParams } from "expo-router";
import {
  CalendarOff,
  Eraser,
  MoreHorizontal,
  Plus,
  Shapes,
  Share2,
  SquarePen,
  Users,
} from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ActionSheet } from "#/components/action-sheet";
import { Button } from "#/components/button";
import { IconButton } from "#/components/icon-button";
import { useNameOf } from "#/components/identity";
import { LoadFailed, NotRead, notRead, Row, Section, Spinner } from "#/components/page";
import { toast } from "#/components/toast";
import { Nothing } from "#/features/create/nothing";
import { errorMessage } from "#/lib/errors";
import { sticker, useTheme } from "#/lib/theme";
import { asAccount, NS, timetableClient, useSubjects, useTerm, useTerms } from "./data";
import { EntrySheet } from "./entry-sheet";
import { ShareTermSheet } from "./share-sheet";
import { SubjectSheet } from "./subject-sheet";
import { WeekGrid } from "./week-grid";

type TermData = school.GetTermResponse;

/**
 * `/school/timetable` (`?term=` for another term than the one in use): the caller's week. Looking at it, a class opens its
 * details; in edit mode a subject is picked once and painted into as many
 * slots as are tapped (tapping it again, or the eraser, empties a slot).
 * What a tap does is `@tokuly/core/school`'s `paint`, as on the web.
 */
export function TimetableScreen() {
  const { t, i18n } = useTranslation(NS);
  const { colors } = useTheme();
  const nameOf = useNameOf();
  const queryClient = useQueryClient();
  const terms = useTerms();
  const { term: termId } = useLocalSearchParams<{ term?: string }>();
  const termList = terms.data ?? [];
  const shown =
    termList.find((term) => term.id === termId) ??
    termList.find((term) => term.current) ??
    termList[0];
  const detail = useTerm(shown?.id);
  const subjects = useSubjects();
  const [editing, setEditing] = useState(false);
  const [brush, setBrush] = useState<string | undefined>(undefined);
  const [pattern, setPattern] = useState<school.WeekPattern>(school.WeekPattern.EVERY);
  const [opened, setOpened] = useState<Slot | undefined>(undefined);
  const [sheet, setSheet] = useState<"menu" | "share" | "subject" | undefined>(undefined);

  const term = detail.data?.term ?? shown;
  const entries = detail.data?.entries ?? [];
  const activePattern = term?.alternatingWeeks ? pattern : school.WeekPattern.EVERY;
  const subjectList = subjects.data ?? [];
  const activeBrush = brush ?? subjectList[0]?.id;

  /** Changes the cached grid right away; the server's answer follows. */
  const patch = (
    key: string,
    change: (entries: school.TimetableEntry[]) => school.TimetableEntry[],
  ) =>
    queryClient.setQueryData<TermData>(schoolKeys.term(key), (current) =>
      current ? { ...current, entries: change(current.entries) } : current,
    );
  const settle = (key: string) => {
    // Several taps in a row: the grid is asked for again after the last one.
    if (queryClient.isMutating({ mutationKey: PAINT }) <= 1)
      void queryClient.invalidateQueries({ queryKey: schoolKeys.term(key) });
    void queryClient.invalidateQueries({
      queryKey: ["school", "timetable"],
      predicate: (query) => query.queryKey[2] !== "term",
    });
  };
  const failed = (error: unknown) => toast.error(errorMessage(error, { namespace: NS }));

  /** Offers to take back the paint or erase that just went through: one toast, for the last tap. */
  const offerUndo = (message: string, input: UndoInput) =>
    toast(message, {
      id: UNDO_TOAST,
      duration: 6000,
      action: { label: t("timetable.undo"), onClick: () => undo.mutate(input) },
    });

  const put = useMutation({
    mutationKey: PAINT,
    mutationFn: (input: PutInput) =>
      asAccount(() =>
        timetableClient().putTimetableEntries({
          termId: input.termId,
          entries: [
            {
              weekday: input.weekday,
              period: input.period,
              weekPattern: input.weekPattern,
              subjectId: input.subject.id,
            },
          ],
        }),
      ),
    onMutate: async (input) => {
      // A refetch on its way would paint the old grid over this tap.
      await queryClient.cancelQueries({ queryKey: schoolKeys.term(input.termId) });
      const drawn = pendingEntry(
        input.termId,
        input.weekday,
        input.period,
        input.weekPattern,
        input.subject,
      );
      const displaced = (
        queryClient.getQueryData<TermData>(schoolKeys.term(input.termId))?.entries ?? []
      ).filter((entry) => collides(entry, input.weekday, input.period, input.weekPattern));
      patch(input.termId, (current) => [
        ...current.filter((entry) => !displaced.includes(entry)),
        drawn,
      ]);
      return { displaced, drawnId: drawn.id };
    },
    // The saved class takes the place of the drawn one, so it can be tapped away at once.
    onSuccess: (answer, input, context) => {
      if (!answer) return;
      patch(input.termId, (current) => [
        ...current.filter(
          (entry) =>
            !collides(entry, input.weekday, input.period, input.weekPattern) &&
            !answer.replacedEntryIds.includes(entry.id),
        ),
        ...answer.entries,
      ]);
      offerUndo(t("timetable.placed", { subject: input.subject.name }), {
        termId: input.termId,
        removeIds: answer.entries.map((entry) => entry.id),
        restore: context.displaced.filter((entry) => !isPending(entry)),
      });
    },
    // Only this tap is taken back, so taps made since stay on the grid.
    onError: (error, input, context) => {
      if (context)
        patch(input.termId, (current) => [
          ...current.filter((entry) => entry.id !== context.drawnId),
          ...context.displaced.filter((entry) => !current.includes(entry)),
        ]);
      failed(error);
    },
    onSettled: (_answer, _error, input) => settle(input.termId),
  });
  const erase = useMutation({
    mutationKey: PAINT,
    mutationFn: (input: { termId: string; entryIds: string[] }) =>
      asAccount(() => timetableClient().deleteTimetableEntries(input)),
    onMutate: async (input) => {
      await queryClient.cancelQueries({ queryKey: schoolKeys.term(input.termId) });
      const removed = (
        queryClient.getQueryData<TermData>(schoolKeys.term(input.termId))?.entries ?? []
      ).filter((entry) => input.entryIds.includes(entry.id));
      patch(input.termId, (current) => current.filter((entry) => !removed.includes(entry)));
      return { removed };
    },
    onSuccess: (answer, input, context) => {
      if (answer)
        offerUndo(t("timetable.cleared"), {
          termId: input.termId,
          removeIds: [],
          restore: context.removed,
        });
    },
    onError: (error, input, context) => {
      if (context)
        patch(input.termId, (current) => [
          ...current,
          ...context.removed.filter((entry) => !current.some((other) => other.id === entry.id)),
        ]);
      failed(error);
    },
    onSettled: (_answer, _error, input) => settle(input.termId),
  });

  /** Takes the last paint or erase back: what it added goes, what it removed returns as it was. */
  const undo = useMutation({
    mutationKey: PAINT,
    mutationFn: ({ termId: key, removeIds, restore }: UndoInput) =>
      asAccount(async () => {
        const client = timetableClient();
        if (removeIds.length > 0)
          await client.deleteTimetableEntries({ termId: key, entryIds: removeIds });
        if (restore.length > 0)
          await client.putTimetableEntries({
            termId: key,
            entries: restore.map((entry) => ({
              weekday: entry.weekday,
              period: entry.period,
              weekPattern: entry.weekPattern || school.WeekPattern.EVERY,
              subjectId: entry.subject?.id ?? "",
              teacher: entry.teacher,
              room: entry.room,
              color: entry.color,
              memo: entry.memo,
            })),
          });
        return true;
      }),
    onMutate: async (input) => {
      await queryClient.cancelQueries({ queryKey: schoolKeys.term(input.termId) });
      patch(input.termId, (current) => [
        ...current.filter((entry) => !input.removeIds.includes(entry.id)),
        ...input.restore,
      ]);
    },
    onSuccess: (answer) => {
      // In the place of the offer, whose button would stay unless it is taken out.
      if (answer) toast.success(t("timetable.undone"), { id: UNDO_TOAST, action: undefined });
    },
    onError: (error) => {
      toast.dismiss(UNDO_TOAST);
      failed(error);
    },
    onSettled: (_answer, _error, input) => settle(input.termId),
  });

  const onCell = (weekday: school.Weekday, period: number, slot: Slot | undefined) => {
    if (!term) return;
    if (!editing) {
      if (slot) setOpened(slot);
      else setEditing(true);
      return;
    }
    const action = paint(slot, weekday, period, activePattern, activeBrush, subjectList);
    if (action.kind === "erase") erase.mutate({ termId: term.id, entryIds: action.entryIds });
    if (action.kind === "needSubject") setSheet("subject");
    if (action.kind === "put")
      put.mutate({
        termId: term.id,
        weekday,
        period,
        weekPattern: activePattern,
        subject: action.subject,
      });
  };

  if (terms.isPending) return <Spinner />;
  if (terms.isLoadingError)
    return <LoadFailed error={terms.error} namespace={NS} retry={() => void terms.refetch()} />;
  if (!term)
    return (
      <SafeAreaView edges={["bottom"]} className="flex-1 bg-bg">
        <Nothing of="timetable" runs={{ term: () => router.push("/school/term") }} />
      </SafeAreaView>
    );

  const audience =
    term.audience === school.TimetableAudience.FRIENDS
      ? t("audience:who.friends.label")
      : term.audience === school.TimetableAudience.CHOSEN
        ? t("share.chosenCount", { count: term.sharedWith.length })
        : t("audience:who.private.label");
  const notes = [
    !term.current && t("terms.notCurrent"),
    term.alternatingWeeks && t("timetable.alternating"),
    term.copiedFrom && t("timetable.copiedFrom", { name: nameOf({ user: term.copiedFrom }) }),
  ].filter((note): note is string => Boolean(note));
  const icon = { size: 20, color: colors.ink };

  return (
    <SafeAreaView edges={["bottom"]} className="flex-1 bg-bg">
      <ScrollView testID="timetable" contentContainerClassName="gap-4 px-4 pt-4 pb-12">
        <View className="flex-row items-center gap-2">
          <Text className="flex-1 text-xl font-black text-ink" numberOfLines={1}>
            {term.name}
          </Text>
          <Button
            testID="timetable-edit"
            size="sm"
            variant={editing ? "primary" : "secondary"}
            onPress={() => setEditing(!editing)}
          >
            {editing ? t("timetable.done") : t("timetable.edit")}
          </Button>
          <IconButton
            testID="timetable-menu"
            label={t("timetable.menu")}
            icon={<MoreHorizontal size={22} color={colors.ink} />}
            onPress={() => setSheet("menu")}
          />
        </View>
        {termList.length > 1 && (
          <TermChips
            terms={termList}
            chosen={term.id}
            onChoose={(id) => router.setParams({ term: id })}
          />
        )}
        <View className="flex-row flex-wrap items-center gap-1.5">
          <Pressable
            testID="timetable-audience"
            accessibilityRole="button"
            accessibilityLabel={`${t("share.title")}: ${audience}`}
            hitSlop={6}
            onPress={() => setSheet("share")}
            className="h-9 flex-row items-center gap-1.5 rounded-full bg-surface px-3 active:bg-surface-2"
          >
            <Share2 size={14} color={colors["ink-soft"]} />
            <Text className="text-xs font-bold text-ink-soft">{audience}</Text>
          </Pressable>
          <Text className="px-1 text-xs font-bold text-ink-soft">
            {dayLabel(term.startDate, i18n.language)} 〜 {dayLabel(term.endDate, i18n.language)}
          </Text>
          {notes.map((note) => (
            <Text
              key={note}
              className="overflow-hidden rounded-full bg-surface-2 px-2 py-0.5 text-xs font-bold text-ink-soft"
            >
              {note}
            </Text>
          ))}
        </View>
        {editing && (
          <Brushes
            subjects={subjectList}
            brush={activeBrush}
            onBrush={setBrush}
            onNew={() => setSheet("subject")}
            pattern={term.alternatingWeeks ? pattern : undefined}
            onPattern={setPattern}
          />
        )}
        {notRead(detail) ? (
          <NotRead
            query={detail}
            loading={<WeekGrid term={term} entries={undefined} highlightToday={term.current} />}
            namespace={NS}
            compact
            testID="timetable-failed"
          />
        ) : (
          <>
            <WeekGrid term={term} entries={entries} highlightToday={term.current} onCell={onCell} />
            {!editing && entries.length === 0 && (
              <Text className="px-1 text-center text-sm text-ink-soft">
                {t("timetable.emptyGrid")}
              </Text>
            )}
            <Section>
              <Row
                testID="timetable-friends"
                icon={<Users size={22} color={colors.ink} />}
                label={t("friends.title")}
                hint={t("friends.lead")}
                onPress={() => router.push("/school/friends")}
              />
              <Row
                testID="timetable-free"
                icon={<Text className="text-xl">☕</Text>}
                label={t("free.title")}
                hint={t("free.lead")}
                onPress={() =>
                  router.push({ pathname: "/school/friends", params: { tab: "free" } })
                }
              />
            </Section>
          </>
        )}
      </ScrollView>
      <ActionSheet
        visible={sheet === "menu"}
        title={term.name}
        onClose={() => setSheet(undefined)}
        actions={[
          {
            key: "edit-term",
            label: t("terms.edit"),
            icon: <SquarePen {...icon} />,
            onPress: () => router.push({ pathname: "/school/term", params: { termId: term.id } }),
          },
          {
            key: "subjects",
            label: t("subjects.title"),
            icon: <Shapes {...icon} />,
            onPress: () => router.push("/school/subjects"),
          },
          {
            key: "share",
            label: t("share.title"),
            icon: <Share2 {...icon} />,
            onPress: () => setSheet("share"),
          },
          {
            key: "days-off",
            label: t("overrides.title"),
            icon: <CalendarOff {...icon} />,
            onPress: () =>
              router.push({ pathname: "/school/days-off", params: { termId: term.id } }),
          },
          {
            key: "new-term",
            label: t("terms.create"),
            icon: <Plus {...icon} />,
            onPress: () => router.push("/school/term"),
          },
        ]}
      />
      <ShareTermSheet term={term} visible={sheet === "share"} onClose={() => setSheet(undefined)} />
      <SubjectSheet
        opened={sheet === "subject" ? "new" : undefined}
        onClose={() => setSheet(undefined)}
        onCreated={(subject) => setBrush(subject.id)}
      />
      <EntrySheet
        slot={opened}
        termId={term.id}
        onClose={() => setOpened(undefined)}
        onChanged={() => refreshSchool(queryClient, "timetable")}
      />
    </SafeAreaView>
  );
}

const UNDO_TOAST = "school-timetable-undo";

/** What undoing a paint or an erase does: classes to take out again, classes to put back. */
interface UndoInput {
  termId: string;
  removeIds: string[];
  restore: school.TimetableEntry[];
}

const PAINT = ["school", "timetable", "paint"] as const;

interface PutInput {
  termId: string;
  weekday: school.Weekday;
  period: number;
  weekPattern: school.WeekPattern;
  subject: school.Subject;
}

/** The terms to switch between, the shown one marked. */
function TermChips({
  terms,
  chosen,
  onChoose,
}: {
  terms: school.Term[];
  chosen: string;
  onChoose(termId: string): void;
}) {
  const { colors } = useTheme();
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="gap-2">
      {terms.map((term) => {
        const on = term.id === chosen;
        return (
          <Pressable
            key={term.id}
            accessibilityRole="radio"
            accessibilityState={{ selected: on }}
            onPress={() => onChoose(term.id)}
            className={`h-9 justify-center rounded-full px-4 ${on ? "bg-ink" : "bg-surface"}`}
            style={on ? sticker(colors, "sm") : undefined}
          >
            <Text className={`font-bold ${on ? "text-surface" : "text-ink"}`}>{term.name}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

/** The subject to paint with (or the eraser), and in a term with A/B weeks which weeks. */
function Brushes({
  subjects,
  brush,
  onBrush,
  onNew,
  pattern,
  onPattern,
}: {
  subjects: school.Subject[];
  brush: string | undefined;
  onBrush(brush: string): void;
  /** Adds a subject, which is then the brush. */
  onNew(): void;
  /** Unset: the term has no A/B weeks. */
  pattern: school.WeekPattern | undefined;
  onPattern(pattern: school.WeekPattern): void;
}) {
  const { t } = useTranslation(NS);
  const { colors } = useTheme();
  const chip = (on: boolean) =>
    `h-10 flex-row items-center gap-1.5 rounded-full border-2 px-3 ${on ? "border-ink" : "border-transparent"}`;
  return (
    <View className="gap-2">
      <Text className="px-1 text-sm text-ink-soft">{t("timetable.editHint")}</Text>
      <View className="flex-row flex-wrap gap-2" accessibilityLabel={t("timetable.brush")}>
        {subjects.map((subject) => {
          const on = subject.id === brush;
          return (
            <Pressable
              key={subject.id}
              testID={`timetable-brush-${subject.name}`}
              accessibilityRole="radio"
              accessibilityState={{ selected: on }}
              onPress={() => onBrush(subject.id)}
              className={chip(on)}
              style={[
                { backgroundColor: subject.color || colors["surface-2"] },
                on ? sticker(colors, "sm") : null,
              ]}
            >
              <Text className="font-bold" style={{ color: inkOn(subject.color || "#ffffff") }}>
                {subject.emoji ? `${subject.emoji} ` : ""}
                {subject.name}
              </Text>
            </Pressable>
          );
        })}
        <Pressable
          testID="timetable-eraser"
          accessibilityRole="radio"
          accessibilityState={{ selected: brush === ERASER }}
          onPress={() => onBrush(ERASER)}
          className={`${chip(brush === ERASER)} bg-surface`}
        >
          <Eraser size={16} color={colors.ink} />
          <Text className="font-bold text-ink">{t("timetable.eraser")}</Text>
        </Pressable>
        <Pressable
          testID="timetable-brush-new"
          accessibilityRole="button"
          onPress={onNew}
          className={`${chip(false)} bg-surface`}
        >
          <Plus size={16} color={colors.ink} />
          <Text className="font-bold text-ink">{t("subjects.add")}</Text>
        </Pressable>
      </View>
      {pattern !== undefined && (
        <View className="flex-row gap-2" accessibilityLabel={t("timetable.pattern")}>
          {(
            [
              [school.WeekPattern.EVERY, "timetable.everyWeek"],
              [school.WeekPattern.A, "timetable.weekA"],
              [school.WeekPattern.B, "timetable.weekB"],
            ] as const
          ).map(([value, label]) => (
            <Pressable
              key={value}
              accessibilityRole="radio"
              accessibilityState={{ selected: value === pattern }}
              onPress={() => onPattern(value)}
              className={`h-9 flex-1 items-center justify-center rounded-full ${value === pattern ? "bg-ink" : "bg-surface"}`}
            >
              <Text className={`font-bold ${value === pattern ? "text-surface" : "text-ink"}`}>
                {t(label)}
              </Text>
            </Pressable>
          ))}
        </View>
      )}
    </View>
  );
}
