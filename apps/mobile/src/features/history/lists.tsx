import { toDate, toMillis } from "@tokuly/api";
import { shiftDate, zonedDate, zonedMoment } from "@tokuly/core/format";
import { dayRange } from "@tokuly/core/history";
import { lookbackDay } from "@tokuly/core/lookback";
import { placeEmoji } from "@tokuly/core/places";
import { router } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { ChoiceChips } from "#/components/choice-chips";
import { SelectField, SwitchRow } from "#/components/form-rows";
import { LoadMore } from "#/components/load-more";
import { EmptyState, NotRead, notRead, Section, Spinner } from "#/components/page";
import { PickerSheet } from "#/components/picker-sheet";
import { FieldRow } from "#/components/text-field";
import { Nothing } from "#/features/create/nothing";
import { sticker, useTheme } from "#/lib/theme";
import { NS, useAccountTimeZone, useAccountToday, useMyPlaces, useNights, useVisits } from "./data";
import { dayTitle, Faces, GazetteerCredit, VisitCard } from "./parts";

type Period = "all" | "week" | "month" | "custom";
const ANY_PLACE = "any";

/** A day of the past, chosen in the system's calendar. */
function DayField({
  label,
  value,
  onChange,
  testID,
}: {
  label: string;
  value: string;
  onChange(day: string): void;
  testID: string;
}) {
  const { i18n, t } = useTranslation("common");
  const zone = useAccountTimeZone();
  const today = useAccountToday();
  const [open, setOpen] = useState(false);
  const noonOf = (day: string) => new Date(zonedMoment(day, 12 * 60, zone));
  return (
    <View className="min-w-0 flex-1 gap-1">
      <Text className="px-1 text-sm font-bold text-ink-soft">{label}</Text>
      <Pressable
        testID={testID}
        accessibilityRole="button"
        accessibilityLabel={`${label} ${dayTitle(value, i18n.language, true)}`}
        onPress={() => setOpen(true)}
        className="min-h-12 justify-center rounded-2xl border-2 border-line bg-surface px-4"
      >
        <Text className="font-bold text-ink">{dayTitle(value, i18n.language, true)}</Text>
      </Pressable>
      <PickerSheet
        visible={open}
        testID={testID}
        title={label}
        mode="date"
        zone={zone}
        value={noonOf(value)}
        maximumDate={noonOf(today)}
        confirmLabel={t("actions.done")}
        onSelect={(date) => onChange(zonedDate(date.getTime(), zone))}
        onClose={() => setOpen(false)}
      />
    </View>
  );
}

/** Every visit, newest first, narrowed by when and by which of one's places; each leads to its day. */
export function VisitsList() {
  const { t, i18n } = useTranslation(NS);
  const zone = useAccountTimeZone();
  const today = useAccountToday();
  const [period, setPeriod] = useState<Period>("all");
  const [placeId, setPlaceId] = useState(ANY_PLACE);
  const [customFrom, setCustomFrom] = useState(today);
  const [customTo, setCustomTo] = useState(today);
  const places = useMyPlaces().data?.places ?? [];
  // Days begin at the account's midnight.
  const from =
    period === "week"
      ? new Date(zonedMoment(shiftDate(today, -6), 0, zone))
      : period === "month"
        ? new Date(zonedMoment(`${today.slice(0, 7)}-01`, 0, zone))
        : period === "custom"
          ? (dayRange(customFrom, zone)?.from ?? null)
          : null;
  const to = period === "custom" ? (dayRange(customTo, zone)?.to ?? null) : null;
  const rangeValid = period !== "custom" || Boolean(from && to && from < to);
  const query = useVisits({
    from,
    to,
    placeId: placeId === ANY_PLACE ? "" : placeId,
    enabled: rangeValid,
  });
  const visits = query.data?.pages.flatMap((page) => page.visits) ?? [];
  return (
    <View className="gap-3">
      <ChoiceChips<Period>
        label={t("common:choose.period")}
        testID="history-visits-period"
        options={[
          { value: "all", label: t("visits.all") },
          { value: "week", label: t("visits.week") },
          { value: "month", label: t("visits.month") },
          { value: "custom", label: t("visits.custom") },
        ]}
        value={period}
        onChange={setPeriod}
      />
      {period === "custom" && (
        <FieldRow
          className="flex-row gap-3"
          error={rangeValid ? undefined : t("delete.invalidRange")}
        >
          <DayField
            testID="history-visits-from"
            label={t("visits.from")}
            value={customFrom}
            onChange={setCustomFrom}
          />
          <DayField
            testID="history-visits-to"
            label={t("visits.to")}
            value={customTo}
            onChange={setCustomTo}
          />
        </FieldRow>
      )}
      {places.length > 0 && (
        <Section>
          <SelectField
            testID="history-visits-place"
            label={t("visits.place")}
            value={placeId}
            onChange={setPlaceId}
            options={[
              { value: ANY_PLACE, label: t("visits.anyPlace") },
              ...places.map((place) => ({
                value: place.id,
                label: `${placeEmoji(place)} ${place.name}`,
              })),
            ]}
          />
        </Section>
      )}
      {!rangeValid ? null : notRead(query) ? (
        <NotRead query={query} loading={<Spinner />} namespace={NS} />
      ) : visits.length === 0 ? (
        period === "all" && placeId === ANY_PLACE ? (
          <Nothing of="visits" />
        ) : (
          <EmptyState emoji="🔍" title={t("visits.emptyFiltered")} />
        )
      ) : (
        <>
          {visits.map((visit) => {
            const arrived = toMillis(visit.arrivedAt);
            const date = arrived > 0 ? zonedDate(arrived, zone) : "";
            return (
              <VisitCard
                key={visit.id}
                visit={visit}
                dateLabel={toDate(visit.arrivedAt)?.toLocaleDateString(i18n.language, {
                  timeZone: zone,
                  month: "short",
                  day: "numeric",
                  weekday: "short",
                })}
                footer={
                  date !== "" && (
                    <Pressable
                      testID={`visit-open-day-${visit.id}`}
                      onPress={() => router.push(lookbackDay(date))}
                    >
                      <Text className="mt-1 text-xs font-black text-brand">
                        {t("visits.openDay")}
                      </Text>
                    </Pressable>
                  )
                }
              />
            );
          })}
          <LoadMore button query={query} />
          <GazetteerCredit />
        </>
      )}
    </View>
  );
}

/** Where the person slept, night by night; the switch keeps only the nights away from home. */
export function NightsList() {
  const { t, i18n } = useTranslation(NS);
  const { colors } = useTheme();
  const zone = useAccountTimeZone();
  const [awayOnly, setAwayOnly] = useState(false);
  const query = useNights();
  const all = query.data?.pages.flatMap((page) => page.nights) ?? [];
  const nights = awayOnly ? all.filter((night) => !night.atHome) : all;
  const clock = (date: Date | undefined) =>
    date?.toLocaleTimeString(i18n.language, {
      timeZone: zone,
      hour: "2-digit",
      minute: "2-digit",
    }) ?? "";
  return (
    <View className="gap-3">
      <Section>
        <SwitchRow
          testID="history-nights-away"
          label={t("nights.awayOnly")}
          hint={t("nights.awayOnlyHint")}
          value={awayOnly}
          onChange={setAwayOnly}
        />
      </Section>
      {notRead(query) ? (
        <NotRead query={query} loading={<Spinner />} namespace={NS} />
      ) : nights.length === 0 ? (
        all.length > 0 ? (
          <EmptyState emoji="🏠" title={t("nights.emptyAway")} />
        ) : (
          <Nothing of="nights" />
        )
      ) : (
        <>
          {nights.map((night) => (
            <Pressable
              key={`${night.date}-${toMillis(night.from)}`}
              testID={`night-${night.date}`}
              accessibilityRole="button"
              onPress={() => router.push(lookbackDay(night.date))}
              className={`flex-row items-center gap-3 rounded-card p-4 ${night.atHome ? "bg-surface" : "bg-sky"}`}
              style={sticker(colors)}
            >
              <Text className="text-2xl">{night.atHome ? "🏠" : "🌙"}</Text>
              <View className="min-w-0 flex-1 gap-0.5">
                <Text
                  numberOfLines={1}
                  className={`font-black ${night.atHome ? "text-ink" : "text-[#17122b]"}`}
                >
                  {night.place?.name ||
                    night.name ||
                    (night.atHome ? t("nights.home") : t("nights.somewhere"))}
                </Text>
                <Text
                  className={`text-sm font-bold ${night.atHome ? "text-ink-soft" : "text-[#17122b]"}`}
                >
                  {new Date(`${night.date}T12:00:00`).toLocaleDateString(i18n.language, {
                    month: "short",
                    day: "numeric",
                    weekday: "short",
                  })}{" "}
                  {clock(toDate(night.from))}〜{clock(toDate(night.to))}
                </Text>
              </View>
              {night.withFriends.length > 0 && (
                <Faces users={night.withFriends.slice(0, 3)} size="xs" />
              )}
            </Pressable>
          ))}
          <LoadMore button query={query} />
          <GazetteerCredit />
        </>
      )}
    </View>
  );
}
