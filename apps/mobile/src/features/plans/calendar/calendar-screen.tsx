import { useMutation, useQueryClient } from "@tanstack/react-query";
import { plans } from "@tokuly/api";
import { formatMonth, monthOf } from "@tokuly/core/format";
import {
  CALENDAR_KINDS,
  type ChosenKinds,
  calendarIcsEvents,
  calendarKindOf,
  dotsOfDay,
  entriesByDay,
  entriesOfKinds,
  entryTimes,
  entryTitle,
  formatDay,
  formatTime,
  monthPlans,
  todayYmd,
  toggleKind,
} from "@tokuly/core/plans";
import { PLANS_ANSWERS } from "@tokuly/core/plans/answers";
import { localized } from "@tokuly/core/quest";
import { router, Stack } from "expo-router";
import { CalendarArrowDown, CalendarPlus, Hourglass } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Button } from "#/components/button";
import { Card, Chip } from "#/components/card";
import { FilterChip } from "#/components/choice-chips";
import { FillsDown, Held } from "#/components/held";
import { UserFace } from "#/components/identity";
import { MonthGrid } from "#/components/month-grid";
import { NotRead, notRead, Page, Row, Spinner } from "#/components/page";
import { ScrollView } from "#/components/scroll-view";
import { webScreenHref } from "#/features/web/handoff";
import { WEB_URL } from "#/lib/config";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { screenFor } from "#/seams/links";
import { showPlanError } from "../actions";
import { shareCalendar } from "../calendar-file";
import { CountdownSheet } from "../countdowns/countdown-sheet";
import { planClient, useCalendar, usePlanZone } from "../data";
import { RsvpChip } from "../parts";

/** Where an entry leads: its screen here, else the web's. */
const openPath = (path: string) => router.push((screenFor(path) ?? webScreenHref(path)) as never);

/**
 * `/plans/calendar`: the month with everything dated — plans, exams, assignments, rooms,
 * streams, poll deadlines, countdowns, milestones, friends' birthdays — as coloured dots, with a chip
 * per kind that filters it, the tapped day spelled out under it, a plan or a countdown on that day,
 * and the month as a calendar file.
 */
export function CalendarScreen() {
  const { t, i18n } = useTranslation("plans");
  const { colors } = useTheme();
  const zone = usePlanZone();
  const today = todayYmd(zone);
  const [day, setDay] = useState(today);
  const [month, setMonth] = useState(monthOf(today));
  const [counting, setCounting] = useState(false);
  const calendar = useCalendar(month);
  const [chosen, setChosen] = useState<ChosenKinds>([]);
  const entries = calendar.data ?? [];
  const shown = entriesOfKinds(entries, chosen);
  const byDay = entriesByDay(shown, month);
  const queryClient = useQueryClient();
  const exportMonth = useMutation({
    mutationFn: async () => {
      const plansById = await monthPlans(queryClient, planClient, entries);
      await shareCalendar(
        `tokuly-${month}`,
        calendarIcsEvents(entries, plansById, i18n.language, WEB_URL),
      );
    },
    onError: showPlanError,
  });
  const dayEntries = byDay.get(day) ?? [];

  return (
    <Page testID="calendar-screen" refresh={() => calendar.refetch()}>
      {/* Back to today, as on the web, in the header: next to the day it would read as its label. */}
      <Stack.Screen
        options={{
          headerRight: () =>
            day !== today ? (
              <Button
                testID="calendar-today"
                variant="secondary"
                size="sm"
                onPress={() => {
                  setDay(today);
                  setMonth(monthOf(today));
                }}
              >
                {t("calendar.today")}
              </Button>
            ) : null,
        }}
      />
      <Card className="overflow-hidden p-2">
        <MonthGrid
          testID="calendar-month"
          month={month}
          onMonthChange={(next) => {
            setMonth(next);
            setDay(next === monthOf(today) ? today : `${next}-01`);
          }}
          today={today}
          day={(date, inMonth) => {
            const items = inMonth ? (byDay.get(date) ?? []) : [];
            const name = formatDay(date, i18n.language, today);
            return {
              label:
                items.length > 0
                  ? t("calendar.dayLabel", { day: name, count: items.length })
                  : name,
              onPress: () => {
                setDay(date);
                setMonth(monthOf(date));
              },
              chosen: date === day,
              active: items.length > 0,
              paper: date === day ? colors["brand-soft"] : undefined,
              mark: dotsOfDay(items).map((kind) => (
                <View
                  key={kind.key}
                  className="size-1.5 rounded-full"
                  style={{ backgroundColor: colors[kind.color] }}
                />
              )),
            };
          }}
        />
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          accessibilityLabel={t("calendar.filter")}
          contentContainerStyle={{ gap: 8, paddingHorizontal: 8, paddingVertical: 8 }}
        >
          {CALENDAR_KINDS.map((kind) => (
            <FilterChip
              key={kind.key}
              testID={`calendar-kind-${kind.key}`}
              active={chosen.includes(kind.key)}
              label={t(`calendar.kind.${kind.key}`)}
              leading={
                <View
                  className="size-3 rounded-full border border-surface"
                  style={{ backgroundColor: colors[kind.color] }}
                />
              }
              onPress={() => setChosen(toggleKind(chosen, kind.key))}
            />
          ))}
        </ScrollView>
      </Card>

      <View testID="calendar-day" className="gap-2">
        <FillsDown>
          <View className="flex-row items-center gap-2 px-1">
            <Text className="text-lg font-black text-ink">
              {formatDay(day, i18n.language, today)}
            </Text>
            {day === today && <Chip tone="lime">{t("plan.today")}</Chip>}
          </View>
          {notRead(calendar) ? (
            <NotRead
              query={calendar}
              loading={
                <Held>
                  <Spinner />
                </Held>
              }
            />
          ) : dayEntries.length === 0 ? (
            <Text className="rounded-card border-2 border-dashed border-line px-4 py-8 text-center text-sm font-bold text-ink-soft">
              {t(chosen.length === 0 ? "calendar.emptyDay" : "calendar.emptyFiltered")}
            </Text>
          ) : (
            dayEntries.map((entry, index) => {
              const kind = calendarKindOf(entry);
              const { start, until } = entryTimes(entry, day);
              const label = entry.title ? localized(entry.label, i18n.language) : "";
              return (
                <Row
                  key={`${entry.kind}-${entry.refId}-${index}`}
                  card
                  testID="calendar-entry"
                  onPress={entry.path ? () => openPath(entry.path) : undefined}
                  leading={
                    <View className="size-12 items-center justify-center rounded-2xl bg-surface-2">
                      <Text className="text-2xl leading-8">{entry.emoji || kind.emoji}</Text>
                    </View>
                  }
                  title={entryTitle(entry, i18n.language)}
                  below={
                    <View className="flex-row flex-wrap items-center gap-x-2">
                      <View className="flex-row items-center gap-1">
                        <View
                          className="size-2 rounded-full"
                          style={{ backgroundColor: colors[kind.color] }}
                        />
                        <Text className="text-sm font-bold text-ink-soft">
                          {label || t(`calendar.kind.${kind.key}`)}
                        </Text>
                      </View>
                      {start && (
                        <Text className="text-sm font-bold text-ink-soft">
                          {formatTime(start, i18n.language, zone)}
                        </Text>
                      )}
                      {until && (
                        <Text className="text-sm font-bold text-ink-soft">
                          {t("calendar.until", { day: formatDay(until, i18n.language, today) })}
                        </Text>
                      )}
                      {!start && !until && (
                        <Text className="text-sm font-bold text-ink-soft">
                          {t("calendar.allDay")}
                        </Text>
                      )}
                    </View>
                  }
                  trailing={
                    <>
                      {entry.kind === plans.CalendarEntryKind.PLAN &&
                        entry.rsvp !== plans.Rsvp.UNSPECIFIED && <RsvpChip rsvp={entry.rsvp} />}
                      {entry.user && entry.kind !== plans.CalendarEntryKind.PLAN && (
                        <UserFace link={false} user={entry.user} size="sm" />
                      )}
                    </>
                  }
                />
              );
            })
          )}
          {day >= today && (
            <View className="flex-row gap-2.5 pt-1">
              <View className="flex-1">
                <Button
                  testID="calendar-plan-on-day"
                  block
                  icon={<CalendarPlus size={18} color={colors["on-brand"]} />}
                  onPress={() => router.push(`/plans/new?day=${day}`)}
                >
                  {t("calendar.planOnDay")}
                </Button>
              </View>
              <View className="flex-1">
                <Button
                  testID="calendar-countdown-on-day"
                  variant="secondary"
                  block
                  icon={<Hourglass size={18} color={colors.ink} />}
                  onPress={() => setCounting(true)}
                >
                  {t("calendar.countdownOnDay")}
                </Button>
              </View>
            </View>
          )}
          <Text className="px-1 pt-2 text-xs text-ink-faint">
            {t("calendar.monthSummary", {
              month: formatMonth(month, i18n.language),
              count: shown.length,
            })}
          </Text>
          <Button
            testID="calendar-export"
            variant="secondary"
            icon={<CalendarArrowDown size={18} color={colors.ink} />}
            loading={exportMonth.isPending}
            onPress={() =>
              entries.length === 0
                ? say(PLANS_ANSWERS, "calendar.exportEmpty")
                : exportMonth.mutate()
            }
          >
            {t("calendar.export")}
          </Button>
        </FillsDown>
      </View>
      {counting && (
        <CountdownSheet
          initialDate={day}
          onClose={() => setCounting(false)}
          onSaved={(countdown) => router.push(`/plans/countdowns/${countdown.id}`)}
        />
      )}
    </Page>
  );
}
