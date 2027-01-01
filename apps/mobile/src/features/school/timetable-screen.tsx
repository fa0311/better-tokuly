import { useMutation, useQueryClient } from "@tanstack/react-query";
import { school } from "@tokuly/api";
import { rangeMark } from "@tokuly/core/format";
import {
  collides,
  dayLabel,
  ERASER,
  isPending,
  paint,
  pendingEntry,
  refreshSchool,
  type Slot,
  schoolKeys,
  termToShow,
} from "@tokuly/core/school";
import { SCHOOL_ANSWERS } from "@tokuly/core/school/answers";
import { inkOn } from "@tokuly/core/theme";
import { A_WHOLE_TOAST } from "@tokuly/core/toast";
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
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, type ScrollViewInstance, Text, View } from "react-native";
import { ActionSheet } from "#/components/action-sheet";
import { Heading } from "#/components/block";
import { Button } from "#/components/button";
import { Chip } from "#/components/card";
import { ChoiceChips } from "#/components/choice-chips";
import { IconButton } from "#/components/icon-button";
import { useNameOf } from "#/components/identity";
import { NotRead, notRead, Row, Section } from "#/components/page";
import { SafeAreaView } from "#/components/safe-area";
import { ScrollView } from "#/components/scroll-view";
import { ListHead, StandsOnTop, useStandsStill } from "#/components/stands-on-top";
import { SteadyText } from "#/components/steady-text";
import { toast } from "#/components/toast";
import { Nothing } from "#/features/create/nothing";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { sticker, useTheme } from "#/lib/theme";
import { asAccount, NS, timetableClient, useSubjects, useTerm, useTerms } from "./data";
import { EntrySheet } from "./entry-sheet";
import { OnePlace } from "./parts";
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
  const shown = termToShow(termList, termId);
  const detail = useTerm(shown?.id);
  const subjects = useSubjects();
  const [editing, setEditing] = useState(false);
  const [brush, setBrush] = useState<string | undefined>(undefined);
  const [pattern, setPattern] = useState<school.WeekPattern>(school.WeekPattern.EVERY);
  const [opened, setOpened] = useState<Slot | undefined>(undefined);
  const [sheet, setSheet] = useState<"menu" | "share" | "subject" | undefined>(undefined);

  const standsStill = useStandsStill();
  const scrolled = useRef(0);
  /** How high the part of the screen is that scrolls, and how far down in it the slots end. */
  const [height, setHeight] = useState(0);
  const [end, setEnd] = useState(0);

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
  const offerUndo = (
    line: "timetable.placed" | "timetable.cleared",
    values: { subject?: string },
    input: UndoInput,
  ) =>
    say(SCHOOL_ANSWERS, line, values, {
      id: UNDO_TOAST,
      step: () => undo.mutate(input),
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
      offerUndo(
        "timetable.placed",
        { subject: input.subject.name },
        {
          termId: input.termId,
          removeIds: answer.entries.map((entry) => entry.id),
          restore: context.displaced.filter((entry) => !isPending(entry)),
        },
      );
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
        offerUndo(
          "timetable.cleared",
          {},
          {
            termId: input.termId,
            removeIds: [],
            restore: context.removed,
          },
        );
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
      if (answer) say(SCHOOL_ANSWERS, "timetable.undone", {}, { id: UNDO_TOAST });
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

  if (notRead(terms)) return <NotRead query={terms} namespace={NS} />;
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
      {/* Not in what scrolls: "done" is pressed right after a class was added, whose toast hangs under it. */}
      <StandsOnTop className="flex-row items-center gap-2 px-4 pt-4 pb-2">
        <Heading oneLine inLine="fills">
          {term.name}
        </Heading>
        <Button
          testID="timetable-edit"
          size="sm"
          variant={editing ? "primary" : "secondary"}
          labels={[t("timetable.edit"), t("timetable.done")]}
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
      </StandsOnTop>
      <ScrollView
        testID="timetable"
        contentContainerClassName="gap-4 px-4 pt-2 pb-12"
        onLayout={({ nativeEvent }) => setHeight(nativeEvent.layout.height)}
        scrollEventThrottle={16}
        onScroll={({ nativeEvent }) => {
          scrolled.current = nativeEvent.contentOffset.y;
        }}
        onScrollEndDrag={standsStill}
        onMomentumScrollEnd={standsStill}
      >
        {/* While it is painted, what each tap says (with the way to undo it) comes under the slots, where they leave it the room: over them it would lie on the next one, or on the subjects. */}
        <ListHead value={{ seen: editing && end + A_WHOLE_TOAST <= height, scrolled }}>
          <View
            onLayout={({ nativeEvent: { layout } }) => {
              setEnd(layout.y + layout.height);
              standsStill();
            }}
          >
            <StandsOnTop className="gap-4">
              {/* Looking and editing stand in one place: the slot under the finger that began the editing stays there. */}
              <OnePlace
                shown={editing ? "edit" : "look"}
                faces={[
                  {
                    key: "look",
                    face: (
                      <View className="gap-4">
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
                            {dayLabel(term.startDate, i18n.language)} {rangeMark(i18n.language)}{" "}
                            {dayLabel(term.endDate, i18n.language)}
                          </Text>
                          {notes.map((note) => (
                            <Chip key={note} tone="quiet">
                              {note}
                            </Chip>
                          ))}
                        </View>
                      </View>
                    ),
                  },
                  {
                    key: "edit",
                    face: (
                      <View className="grow justify-end gap-2">
                        {subjects.isLoadingError && (
                          <NotRead query={subjects} namespace={NS} compact />
                        )}
                        <Brushes
                          subjects={subjectList}
                          brush={activeBrush}
                          onBrush={setBrush}
                          onNew={() => setSheet("subject")}
                          pattern={term.alternatingWeeks ? pattern : undefined}
                          onPattern={setPattern}
                        />
                      </View>
                    ),
                  },
                ]}
              />
              {notRead(detail) ? (
                <NotRead
                  query={detail}
                  loading={
                    <WeekGrid term={term} entries={undefined} highlightToday={term.current} />
                  }
                  namespace={NS}
                  compact
                  testID="timetable-failed"
                />
              ) : (
                <WeekGrid
                  term={term}
                  entries={entries}
                  highlightToday={term.current}
                  onCell={onCell}
                />
              )}
            </StandsOnTop>
          </View>
        </ListHead>
        {!notRead(detail) && (
          <>
            <View
              className={`px-1 ${editing || entries.length === 0 ? "" : "opacity-0"}`}
              accessibilityElementsHidden={!editing && entries.length > 0}
              importantForAccessibility={
                editing || entries.length === 0 ? "auto" : "no-hide-descendants"
              }
            >
              <SteadyText
                className="text-center text-sm text-ink-soft"
                others={[t("timetable.editHint"), t("timetable.emptyGrid")]}
              >
                {editing ? t("timetable.editHint") : t("timetable.emptyGrid")}
              </SteadyText>
            </View>
            <Section>
              <Row
                testID="timetable-friends"
                leading={<Users size={22} color={colors.ink} />}
                title={t("friends.title")}
                note={t("friends.lead")}
                onPress={() => router.push("/school/friends")}
              />
              <Row
                testID="timetable-free"
                leading={<Text className="text-xl">☕</Text>}
                title={t("free.title")}
                note={t("free.lead")}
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
  const { t } = useTranslation(NS);
  return (
    <ChoiceChips
      label={t("terms.choose")}
      options={terms.map((term) => ({ value: term.id, label: term.name }))}
      value={chosen}
      onChange={onChoose}
    />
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
  const row = useRef<ScrollViewInstance>(null);
  const places = useRef(new Map<string, number>());
  const showBrush = (id: string | undefined) => {
    const at = id === undefined ? undefined : places.current.get(id);
    if (at !== undefined) row.current?.scrollTo({ x: Math.max(0, at - 48) });
  };
  useEffect(() => showBrush(brush), [brush]);
  return (
    <View className="gap-2">
      <ScrollView
        ref={row}
        horizontal
        showsHorizontalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        accessibilityRole="radiogroup"
        accessibilityLabel={t("timetable.brush")}
        className="-mx-4 grow-0"
        contentContainerClassName="gap-2 px-4 pb-1"
      >
        {subjects.map((subject) => {
          const on = subject.id === brush;
          return (
            <Pressable
              key={subject.id}
              testID={`timetable-brush-${subject.name}`}
              accessibilityRole="radio"
              accessibilityState={{ selected: on }}
              onPress={() => onBrush(subject.id)}
              onLayout={({ nativeEvent }) => {
                const first = !places.current.has(subject.id);
                places.current.set(subject.id, nativeEvent.layout.x);
                if (first && on) showBrush(subject.id);
              }}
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
      </ScrollView>
      {pattern !== undefined && (
        <ChoiceChips
          label={t("timetable.pattern")}
          options={[
            { value: school.WeekPattern.EVERY, label: t("timetable.everyWeek") },
            { value: school.WeekPattern.A, label: t("timetable.weekA") },
            { value: school.WeekPattern.B, label: t("timetable.weekB") },
          ]}
          value={pattern}
          onChange={onPattern}
        />
      )}
    </View>
  );
}
