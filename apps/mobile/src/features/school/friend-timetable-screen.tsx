import { useMutation, useQueryClient } from "@tanstack/react-query";
import { errorReason, type school } from "@tokuly/api";
import {
  cellName,
  clock,
  currentClass,
  dayLabel,
  entryColor,
  inkOn,
  layoutWeekdays,
  refreshSchool,
  schoolKeys,
  slotKey,
  slots,
  weekdayOf,
} from "@tokuly/core/school";
import { Stack } from "expo-router";
import { Copy } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Alert, Pressable, RefreshControl, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Avatar } from "#/components/avatar";
import { Button } from "#/components/button";
import { ChoiceRow, SwitchRow } from "#/components/form-rows";
import { EmptyState, Section, Spinner } from "#/components/page";
import { Sheet } from "#/components/sheet";
import { TextField } from "#/components/text-field";
import { errorMessage } from "#/lib/errors";
import { sticker, useTheme } from "#/lib/theme";
import {
  asAccount,
  NS,
  timetableClient,
  useAccountNow,
  useFriendClassNow,
  useFriendDay,
  useFriendTimetable,
  useFriendTimetables,
  useTerms,
} from "./data";
import { Block, DayClasses, SubjectPill } from "./parts";

/**
 * `/school/friends/[userId]`: a friend's timetable as they share it — what
 * they are in now, their weekly grid, today's classes, and copying it into
 * the caller's own timetable.
 */
export function FriendTimetableScreen({ userId }: { userId: string }) {
  const { t, i18n } = useTranslation(NS);
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const [termId, setTermId] = useState("");
  const [copying, setCopying] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const { ms: now, date: today } = useAccountNow(30_000);

  const timetable = useFriendTimetable(userId, termId);
  const friends = useFriendTimetables();
  const friend = friends.data?.find((item) => item.user?.id === userId)?.user;
  const classNow = useFriendClassNow(userId);
  const day = useFriendDay(today, userId);
  const ownTerms = useTerms();

  const name = friend?.displayName ?? t("friends.someone");
  const title = timetable.data?.term ? t("friends.timetableOf", { name }) : t("friends.title");

  const refresh = async () => {
    setRefreshing(true);
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: schoolKeys.friendTimetable(userId, termId) }),
      queryClient.invalidateQueries({ queryKey: schoolKeys.now(userId) }),
      queryClient.invalidateQueries({ queryKey: schoolKeys.day(today, userId) }),
    ]);
    setRefreshing(false);
  };

  if (timetable.isPending) {
    return (
      <SafeAreaView edges={["bottom"]} className="flex-1 bg-bg">
        <Stack.Screen options={{ title: name }} />
        <Spinner />
      </SafeAreaView>
    );
  }

  if (timetable.isError || !timetable.data?.term) {
    const hidden = errorReason(timetable.error) === "TIMETABLE_NOT_SHARED" || !timetable.error;
    return (
      <SafeAreaView edges={["bottom"]} className="flex-1 bg-bg">
        <Stack.Screen options={{ title: t("friends.title") }} />
        <View testID="friend-timetable-unavailable" className="flex-1 justify-center">
          <EmptyState
            emoji="🙈"
            title={hidden ? t("errors:TIMETABLE_NOT_SHARED") : t("loadFailed")}
            body={hidden ? t("friends.notSharedBody") : undefined}
          />
        </View>
      </SafeAreaView>
    );
  }

  const term = timetable.data.term;
  const terms = [term, ...timetable.data.otherTerms.filter((other) => other.id !== term.id)];
  const current = currentClass(classNow.data, now);

  return (
    <SafeAreaView edges={["bottom"]} className="flex-1 bg-bg">
      <Stack.Screen options={{ title }} />
      <ScrollView
        testID="friend-timetable-screen"
        contentContainerClassName="gap-5 px-4 pt-4 pb-12"
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}
      >
        <View className="flex-row flex-wrap items-center justify-between gap-2">
          <View className="flex-1 flex-row items-center gap-2">
            {friend && <Avatar user={friend} size="sm" />}
            <Text numberOfLines={1} className="flex-1 text-lg font-black text-ink">
              {term.name}
            </Text>
          </View>
          <Button
            testID="friend-timetable-copy"
            size="sm"
            variant="lime"
            icon={<Copy size={16} color={colors.ink} />}
            onPress={() => setCopying(true)}
          >
            {t("copy.title")}
          </Button>
        </View>

        {terms.length > 1 && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerClassName="gap-1.5"
          >
            {terms.map((item) => {
              const selected = item.id === term.id;
              return (
                <Pressable
                  key={item.id}
                  testID={`friend-term-${item.id}`}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  onPress={() => setTermId(item.id)}
                  className={`h-9 items-center justify-center rounded-full px-4 ${selected ? "bg-ink" : "bg-surface-2"}`}
                  style={selected ? sticker(colors, "sm") : undefined}
                >
                  <Text
                    className={`text-sm font-bold ${selected ? "text-surface" : "text-ink-soft"}`}
                  >
                    {item.name}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        )}

        {current && (
          <View
            className="flex-row items-center gap-2 rounded-card bg-surface px-3 py-2.5"
            style={sticker(colors, "sm")}
          >
            <Text className="overflow-hidden rounded-full bg-live px-2 py-0.5 text-[11px] font-black text-white">
              {t("now.current")}
            </Text>
            <SubjectPill subject={current.subject} />
            <Text className="text-xs font-bold text-ink-soft">〜{clock(current.endMinute)}</Text>
          </View>
        )}

        <FriendTimetableGrid term={term} entries={timetable.data.entries} today={today} />

        <Block title={t("friends.todayOf", { date: dayLabel(today, i18n.language) })}>
          {day.isPending ? (
            <Spinner />
          ) : day.data ? (
            <DayClasses day={day.data} nowMs={now} />
          ) : (
            <Text className="rounded-card bg-surface-2 px-4 py-4 text-sm text-ink-soft">
              {t("day.noClasses")}
            </Text>
          )}
        </Block>
      </ScrollView>

      <CopySheet
        key={term.id}
        visible={copying}
        onClose={() => setCopying(false)}
        friend={{ id: userId, displayName: name }}
        term={term}
        ownTerms={ownTerms.data ?? []}
      />
    </SafeAreaView>
  );
}

/** Read-only weekly grid of a friend's shared term. */
function FriendTimetableGrid({
  term,
  entries,
  today,
}: {
  term: school.Term;
  entries: school.TimetableEntry[];
  today: string;
}) {
  const { t } = useTranslation(NS);
  const { colors } = useTheme();
  const todayWeekday = weekdayOf(today);
  const weekdays = layoutWeekdays(term.layout);
  const periods = term.layout?.periods ?? [];
  const bySlot = slots(entries);

  return (
    <View testID="friend-timetable-grid" className="gap-1">
      <View className="flex-row gap-1">
        <View className="w-10" />
        {weekdays.map((weekday) => (
          <Text
            key={weekday}
            className={`flex-1 text-center text-xs font-black ${weekday === todayWeekday ? "text-brand" : "text-ink-soft"}`}
          >
            {t(`weekdays.short.${weekday}`)}
          </Text>
        ))}
      </View>
      {periods.map((period) => (
        <View key={period.number} className="flex-row gap-1">
          <View className="w-10 items-center justify-center">
            <Text className="font-black text-ink">{period.number}</Text>
            <Text className="text-[9px] text-ink-faint">{clock(period.startMinute)}</Text>
          </View>
          {weekdays.map((weekday) => {
            const slot = bySlot.get(slotKey(weekday, period.number));
            const halves =
              term.alternatingWeeks && (slot?.a || slot?.b)
                ? [slot?.a ?? slot?.every, slot?.b ?? slot?.every]
                : [slot?.every];
            return (
              <View
                key={weekday}
                testID={`friend-cell-${weekday}-${period.number}`}
                className={`h-14 flex-1 overflow-hidden rounded-xl border-2 ${weekday === todayWeekday ? "border-brand" : "border-line"}`}
                style={{ backgroundColor: colors.surface }}
              >
                {halves.map((entry, index) => (
                  <View
                    key={index}
                    className="flex-1 items-center justify-center px-0.5"
                    style={entry ? { backgroundColor: entryColor(entry) } : undefined}
                  >
                    {entry && (
                      <Text
                        numberOfLines={2}
                        className="text-center text-[11px] font-black"
                        style={{ color: inkOn(entryColor(entry)) }}
                      >
                        {cellName(entry.subject)}
                      </Text>
                    )}
                  </View>
                ))}
              </View>
            );
          })}
        </View>
      ))}
    </View>
  );
}

/** Copies a friend's shared term into the caller's account: as a new term, or into one they have. */
function CopySheet({
  visible,
  onClose,
  friend,
  term,
  ownTerms,
}: {
  visible: boolean;
  onClose(): void;
  friend: { id: string; displayName: string };
  term: school.Term;
  ownTerms: school.Term[];
}) {
  const { t } = useTranslation(NS);
  const queryClient = useQueryClient();
  const [target, setTarget] = useState("");
  const [name, setName] = useState(term.name);
  const [overwrite, setOverwrite] = useState(false);

  const copy = useMutation({
    mutationFn: () =>
      asAccount(() =>
        timetableClient().copyFriendTimetable({
          userId: friend.id,
          termId: term.id,
          targetTermId: target,
          name: target ? "" : name.trim(),
          overwrite: Boolean(target) && overwrite,
        }),
      ),
    onSuccess: (response) => {
      if (!response) return;
      refreshSchool(queryClient, "timetable", "subjects");
      onClose();
      Alert.alert(
        t("copy.done", { count: response.copiedEntryCount }),
        response.skippedEntryCount > 0
          ? t("copy.skipped", { count: response.skippedEntryCount })
          : undefined,
      );
    },
    onError: (error) => Alert.alert(errorMessage(error, { namespace: NS })),
  });

  return (
    <Sheet visible={visible} onClose={onClose} dismissible={!copy.isPending} testID="copy-sheet">
      <ScrollView contentContainerClassName="gap-4 px-4 pb-6" keyboardShouldPersistTaps="handled">
        <View className="gap-1">
          <Text className="text-lg font-black text-ink">{t("copy.title")}</Text>
          <Text className="text-sm text-ink-soft">
            {t("copy.lead", { name: friend.displayName })}
          </Text>
        </View>
        {ownTerms.length > 0 && (
          <Section>
            <ChoiceRow
              testID="copy-target"
              label={t("copy.into")}
              value={target || "new"}
              onChange={(value) => setTarget(value === "new" ? "" : value)}
              choices={[
                { value: "new", label: t("copy.newTerm") },
                ...ownTerms.map((own) => ({
                  value: own.id,
                  label: own.name,
                  hint: t("copy.existingHint"),
                })),
              ]}
            />
          </Section>
        )}
        {target ? (
          <Section>
            <SwitchRow
              testID="copy-overwrite"
              label={t("copy.overwrite")}
              hint={t("copy.overwriteHint")}
              value={overwrite}
              onChange={setOverwrite}
            />
          </Section>
        ) : (
          <TextField
            testID="copy-name"
            label={t("terms.name")}
            value={name}
            maxLength={40}
            onChangeText={setName}
          />
        )}
        <Text className="rounded-2xl bg-surface-2 px-4 py-3 text-sm text-ink-soft">
          {t("copy.note")}
        </Text>
        <View className="flex-row gap-2">
          <View className="flex-1">
            <Button variant="secondary" disabled={copy.isPending} onPress={onClose}>
              {t("common:actions.cancel")}
            </Button>
          </View>
          <View className="flex-1">
            <Button
              testID="copy-submit"
              variant="lime"
              loading={copy.isPending}
              disabled={!target && !name.trim()}
              onPress={() => copy.mutate()}
            >
              {t("copy.action")}
            </Button>
          </View>
        </View>
      </ScrollView>
    </Sheet>
  );
}
