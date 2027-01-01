import { school, toMillis } from "@tokuly/api";
import { formatMinute } from "@tokuly/core/format";
import {
  classColor,
  classStatusKey,
  classWhen,
  currentClass,
  dayLabel,
  takesPlace,
  untilText,
} from "@tokuly/core/school";
import { inkOn } from "@tokuly/core/theme";
import { router } from "expo-router";
import { CalendarDays } from "lucide-react-native";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Card, Chip } from "#/components/card";
import { FitText } from "#/components/fit-text";
import { Held } from "#/components/held";
import { NotRead, notRead, Spinner } from "#/components/page";
import { sticker, useTheme } from "#/lib/theme";
import { NS, useAccountNow, useClassNow } from "./data";

/** A small coloured pill: the subject's emoji and name on its colour, struck through when off. */
export function SubjectPill({
  subject,
  color,
  off,
}: {
  subject: Pick<school.Subject, "name" | "emoji" | "color"> | undefined;
  color?: string;
  off?: boolean;
}) {
  const { colors } = useTheme();
  const fill = color || subject?.color || "#ddd6ee";
  if (!subject) return null;
  return (
    <View
      className={`h-6 max-w-full flex-row items-center gap-1 rounded-full border-2 px-2 ${off ? "opacity-50" : ""}`}
      style={{ backgroundColor: fill, borderColor: colors.ink }}
    >
      {subject.emoji ? <Text className="text-xs">{subject.emoji}</Text> : null}
      <Text
        numberOfLines={1}
        className={`shrink text-xs font-black ${off ? "line-through" : ""}`}
        style={{ color: inkOn(fill) }}
      >
        {subject.name}
      </Text>
    </View>
  );
}

const named = ({ subject }: school.ScheduledClass) =>
  [subject?.emoji, subject?.name].filter(Boolean).join(" ");

/**
 * The class in progress and the next one, like a home-screen widget: the
 * subject in its colour, the room, and how long until the bell.
 */
export function ClassNowCard() {
  const { t, i18n } = useTranslation(NS);
  const { colors } = useTheme();
  const read = useClassNow();
  const { data } = read;
  const { ms: now, date: today } = useAccountNow(15_000);
  if (notRead(read))
    return (
      <NotRead
        query={read}
        namespace={NS}
        compact
        loading={
          <Held>
            <Spinner />
          </Held>
        }
      />
    );
  const current = currentClass(data, now);
  const next = data?.next;
  const fill = current ? classColor(current) : colors.surface;
  const ink = current ? inkOn(fill) : colors.ink;
  const done = current
    ? Math.min(
        1,
        Math.max(
          0,
          (now - toMillis(current.startsAt)) /
            Math.max(1, toMillis(current.endsAt) - toMillis(current.startsAt)),
        ),
      )
    : 0;
  return (
    <Card testID="school-now" className="overflow-hidden">
      {current ? (
        <View className="gap-1 p-4" style={{ backgroundColor: fill }}>
          <View className="flex-row items-center gap-2">
            <Chip tone="live">{t("now.current")}</Chip>
            <Text className="text-xs font-black" style={{ color: ink }}>
              {t("day.period", { period: current.period })} ·{" "}
              {t("now.until", { time: formatMinute(i18n.language, current.endMinute) })}
            </Text>
          </View>
          <Text numberOfLines={1} className="text-3xl font-black" style={{ color: ink }}>
            {named(current)}
          </Text>
          <View className="flex-row items-center gap-2">
            <Text numberOfLines={1} className="flex-1 text-sm font-bold" style={{ color: ink }}>
              {[current.room, current.teacher].filter(Boolean).join(" · ")}
            </Text>
            <Text className="text-sm font-bold" style={{ color: ink }}>
              {untilText(i18n, toMillis(current.endsAt) - now)}
            </Text>
          </View>
          <View
            className="mt-2 h-2.5 overflow-hidden rounded-full border-2"
            style={{ borderColor: ink }}
          >
            <View className="h-full" style={{ width: `${done * 100}%`, backgroundColor: ink }} />
          </View>
        </View>
      ) : (
        <View className="gap-1 p-4">
          <Text className="text-xs font-black text-ink-soft">{t("now.title")}</Text>
          <Text className="text-2xl font-black text-ink">
            {next ? (next.date === today ? t("now.break") : t("now.doneToday")) : t("now.nothing")}
          </Text>
        </View>
      )}
      {next && (
        // Drawn by hand: the next class, the foot of the card of the class that is on
        <View
          className="flex-row items-center gap-3 border-t-2 px-4 py-3"
          style={{ borderColor: colors.ink }}
        >
          <View
            className="size-3 rounded-full border-2"
            style={{ backgroundColor: classColor(next), borderColor: colors.ink }}
          />
          <View className="flex-1">
            <View className="flex-row justify-between gap-2">
              <Text className="text-xs font-black text-ink-soft">{t("now.next")}</Text>
              {next.date === today && (
                <Text className="text-xs font-black text-ink-soft">
                  {untilText(i18n, toMillis(next.startsAt) - now)}
                </Text>
              )}
            </View>
            <Text numberOfLines={1} className="font-black text-ink">
              {named(next)}
            </Text>
            <Text numberOfLines={1} className="text-sm font-bold text-ink-soft">
              {[classWhen(i18n, next, today), next.room].filter(Boolean).join(" · ")}
            </Text>
          </View>
        </View>
      )}
      {!next && !current && (
        <Pressable
          testID="school-open-timetable"
          accessibilityRole="link"
          onPress={() => router.push("/school/timetable")}
          className="min-h-12 flex-row items-center gap-2 border-t-2 border-line px-4 active:bg-surface-2"
        >
          <CalendarDays size={16} color={colors["word-brand"]} />
          <Text className="text-sm font-bold text-brand">{t("now.openTimetable")}</Text>
        </Pressable>
      )}
    </Card>
  );
}

/** One resolved day, read only: every period with the class that takes place in it, and what changed. */
export function DayClasses({
  day,
  nowMs,
  onPeriod,
}: {
  day: school.TimetableDay;
  nowMs?: number;
  /** Makes each period a button (to change it for this date). */
  onPeriod?(period: number): void;
}) {
  const { t, i18n } = useTranslation(NS);
  const { colors } = useTheme();
  if (day.kind !== school.DayKind.SCHOOL_DAY) {
    const holiday = day.kind === school.DayKind.HOLIDAY;
    const outOfTerm = day.kind === school.DayKind.OUT_OF_TERM;
    return (
      // Drawn by hand: a day without classes, in the place of its classes
      <View
        testID="school-day-off"
        className="flex-row items-center gap-3 rounded-card bg-surface-2 px-4 py-5"
      >
        <Text className="text-3xl">{holiday ? "🎌" : outOfTerm ? "🏝️" : "🛋️"}</Text>
        <View className="flex-1">
          <Text className="font-black text-ink">
            {holiday
              ? day.label || t("day.holiday")
              : outOfTerm
                ? t("day.outOfTerm")
                : t("day.dayOff")}
          </Text>
          <Text className="text-sm text-ink-soft">{t("day.noClasses")}</Text>
        </View>
      </View>
    );
  }
  const chips = [
    day.label,
    day.weekPattern === school.WeekPattern.A && t("timetable.weekA"),
    day.weekPattern === school.WeekPattern.B && t("timetable.weekB"),
  ].filter((chip): chip is string => Boolean(chip));
  return (
    <View
      testID="school-day"
      accessibilityLabel={t("day.classesOf", { date: dayLabel(day.date, i18n.language) })}
      className="gap-1.5"
    >
      {chips.length > 0 && (
        <View className="flex-row flex-wrap gap-1.5 px-1">
          {chips.map((chip) => (
            <Chip key={chip} tone="quiet">
              {chip}
            </Chip>
          ))}
        </View>
      )}
      {day.periods.map((period) => {
        const classes = day.classes.filter((item) => item.period === period.number);
        const live =
          nowMs !== undefined &&
          classes.some(
            (item) =>
              takesPlace(item) && toMillis(item.startsAt) <= nowMs && nowMs < toMillis(item.endsAt),
          );
        return (
          <Pressable
            key={period.number}
            testID={`school-period-${period.number}`}
            disabled={!onPeriod}
            accessibilityRole={onPeriod ? "button" : undefined}
            accessibilityHint={onPeriod ? t("mobile:school.changeHint") : undefined}
            onPress={() => onPeriod?.(period.number)}
            className={`flex-row items-center gap-3 rounded-2xl px-3 py-2.5 ${live ? "bg-surface" : "bg-surface-2"}`}
            style={live ? sticker(colors, "sm") : undefined}
          >
            <View className="w-16 items-center">
              <FitText
                size={14}
                smallest={11}
                lines={3}
                className="text-center font-black text-ink"
              >
                {period.label || t("day.period", { period: period.number })}
              </FitText>
              <Text className="text-[11px] font-bold text-ink-faint">
                {formatMinute(i18n.language, period.startMinute)}
              </Text>
            </View>
            <View className="flex-1 gap-1">
              {classes.length === 0 ? (
                <Text className="text-sm font-bold text-ink-faint">{t("day.free")}</Text>
              ) : (
                classes.map((item) => (
                  <ClassLine key={`${item.entryId}-${item.changeId}-${item.status}`} item={item} />
                ))
              )}
            </View>
            {live && <Chip tone="live">{t("day.now")}</Chip>}
          </Pressable>
        );
      })}
    </View>
  );
}

function ClassLine({ item }: { item: school.ScheduledClass }) {
  const { t, i18n } = useTranslation(NS);
  const off = !takesPlace(item);
  const key = classStatusKey(item.status);
  const away = item.status === school.ClassStatus.MOVED_AWAY;
  const moved = away || item.status === school.ClassStatus.MOVED_HERE;
  const where = moved
    ? t(away ? "day.movedTo" : "day.movedFrom", {
        date: dayLabel(item.otherDate, i18n.language),
        period: item.otherPeriod,
      })
    : undefined;
  const detail = [where, item.room, item.teacher, item.memo].filter(Boolean).join(" · ");
  return (
    <View className="flex-row flex-wrap items-center gap-x-2 gap-y-0.5">
      <SubjectPill subject={item.subject} color={classColor(item)} off={off} />
      {key && <Chip tone={off ? "danger" : "sun"}>{t(`day.status.${key}`)}</Chip>}
      {detail ? (
        <Text numberOfLines={1} className="shrink text-xs font-bold text-ink-soft">
          {detail}
        </Text>
      ) : null}
    </View>
  );
}

/**
 * The faces of one place, one over the other and as high as the highest of them, so that going from one to another
 * moves nothing under it (`docs/develop/ui.md`). Only the one that is `shown` is seen, pressed and read out.
 */
export function OnePlace<K extends string>({
  shown,
  faces,
}: {
  shown: K;
  faces: readonly { key: K; face: ReactNode }[];
}) {
  return (
    <View className="flex-row">
      {faces.map(({ key, face }, at) => {
        const on = key === shown;
        return (
          <View
            key={key}
            pointerEvents={on ? "auto" : "none"}
            accessibilityElementsHidden={!on}
            importantForAccessibility={on ? "auto" : "no-hide-descendants"}
            style={{
              width: "100%",
              flexShrink: 0,
              marginLeft: at === 0 ? 0 : "-100%",
              opacity: on ? 1 : 0,
            }}
          >
            {face}
          </View>
        );
      })}
    </View>
  );
}
