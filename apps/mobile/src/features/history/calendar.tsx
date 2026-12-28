import { monthOf } from "@tokuly/core/format";
import { lookbackDay } from "@tokuly/core/lookback";
import { router } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Card } from "#/components/card";
import { MonthGrid } from "#/components/month-grid";
import { NotRead, notRead, Spinner } from "#/components/page";
import { Nothing } from "#/features/create/nothing";
import { useFormatDistance } from "#/features/settings/preferences";
import { pictureUrl } from "#/lib/picture";
import { INK_ON_BRIGHT, useTheme } from "#/lib/theme";
import { NS, useAccountToday, useMonth } from "./data";
import { dayTitle } from "./parts";

/** The month at a glance on the account's calendar: active days stand out, each leads to its day. */
export function HistoryCalendar() {
  const { t, i18n } = useTranslation(NS);
  const formatDistance = useFormatDistance();
  const { colors } = useTheme();
  const today = useAccountToday();
  const [month, setMonth] = useState(() => monthOf(today));
  const isCurrent = month === monthOf(today);
  const query = useMonth(month);
  const days = new Map((query.data?.days ?? []).map((day) => [day.date, day]));
  const active = [...days.values()];
  const distance = active.reduce((sum, day) => sum + day.distanceMeters, 0);
  const visits = active.reduce((sum, day) => sum + day.visitCount, 0);

  return (
    <View className="gap-3">
      <Card className="p-3">
        <MonthGrid
          testID="history-calendar"
          month={month}
          onMonthChange={setMonth}
          today={today}
          lastMonth={monthOf(today)}
          day={(date, inMonth) => {
            // The neighbouring months are not read here: their days say nothing.
            if (!inMonth || date > today) return undefined;
            const day = days.get(date);
            const name = dayTitle(date, i18n.language);
            return {
              label: day
                ? t("calendar.activeDay", {
                    date: name,
                    distance: formatDistance(day.distanceMeters),
                    count: day.visitCount,
                  })
                : name,
              onPress: () => router.push(lookbackDay(date)),
              active: Boolean(day),
              picture: pictureUrl(day?.thumbnail, 64),
              paper: day && (day.newCellCount > 0 ? colors.lime : colors["brand-soft"]),
              ink: day && (day.newCellCount > 0 ? INK_ON_BRIGHT : colors["brand-strong"]),
              corner: day?.hasMemo && <Text className="text-[8px]">📝</Text>,
            };
          }}
        />
      </Card>
      {notRead(query) ? (
        <NotRead query={query} loading={<Spinner />} namespace={NS} />
      ) : active.length === 0 && isCurrent ? (
        <Nothing of="history" />
      ) : active.length === 0 ? (
        <Text className="px-1 text-center text-sm text-ink-soft">{t("calendar.emptyMonth")}</Text>
      ) : (
        <Text
          testID="history-month-totals"
          className="px-1 text-center text-sm font-bold text-ink-soft"
        >
          {t("calendar.totals", {
            days: active.length,
            distance: formatDistance(distance),
            visits,
          })}
        </Text>
      )}
    </View>
  );
}
