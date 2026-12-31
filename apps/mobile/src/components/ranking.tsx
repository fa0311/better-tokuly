import type { FirstRead } from "@tokuly/core/query";
import { aloneInIt, type Place, rankMark, shownPlaces } from "@tokuly/core/ranking";
import { router } from "expo-router";
import { ChevronLeft, ChevronRight } from "lucide-react-native";
import { type ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { useTheme } from "#/lib/theme";
import { Button } from "./button";
import { Card } from "./card";
import { ChoiceChips } from "./choice-chips";
import { Held } from "./held";
import { IconButton } from "./icon-button";
import { UserRow } from "./identity";
import { NotRead, notRead, Skeleton } from "./page";

/** The periods a ranking may count, in the words of `common:ranking.periods`. */
type Period = "week" | "season" | "allTime";
/** Among whom: `common:ranking.circles`. */
export type Circle = "friends" | "everyone";

/**
 * What a ranking counts over and among whom, above it: a line of chips for each that has a choice, in
 * the same words for every ranking. The web has the same component.
 */
export function RankingPicker<P extends Period = never>({
  periods,
  circle,
}: {
  periods?: { of: readonly P[]; value: P; onChange(period: NoInfer<P>): void };
  circle?: { value: Circle; onChange(circle: Circle): void };
}) {
  const { t } = useTranslation("common");
  return (
    <>
      {circle && (
        <ChoiceChips<Circle>
          testID="ranking-circle"
          label={t("ranking.among")}
          options={(["friends", "everyone"] as const).map((value) => ({
            value,
            label: t(`ranking.circles.${value}`),
          }))}
          {...circle}
        />
      )}
      {periods && periods.of.length > 1 && (
        <ChoiceChips<P>
          testID="ranking-period"
          label={t("choose.period")}
          options={periods.of.map((value) => ({
            value,
            label: t(`ranking.periods.${value as Period}`),
          }))}
          value={periods.value}
          onChange={periods.onChange}
        />
      )}
    </>
  );
}

/** One place: somebody, what they have, and what a press on them opens. */
export interface RankedPerson extends Place {
  value: string;
  unit?: string;
  /** Under the name. */
  note?: ReactNode;
  /** What a press opens; without it the row does nothing. */
  onOpen?(): void;
  /** What that is, for screen readers ("あおいのあしあとを見る"). */
  opens?: string;
}

/**
 * The one ranking list: the place, the person, the number and its unit. The first ten are shown and the
 * reader's own place with them, wherever it is; the rest at a press. The web has the same component.
 */
export function RankingList({
  label,
  read,
  namespace,
  entries = [],
  mine,
  waiting,
  dates,
  empty,
  invite,
  foot,
  testID = "ranking",
}: {
  /** What is ranked, for screen readers. */
  label: string;
  read: FirstRead;
  /** Of the words for what went wrong. */
  namespace: "quest" | "footprints" | "school" | "ask";
  entries?: readonly RankedPerson[];
  /** The reader's own place, when `entries` may be without it. */
  mine?: RankedPerson;
  /** Another ranking was picked and is on its way: the people stay, without places and numbers. */
  waiting?: boolean;
  /** Which days are counted, and the way to the ones before and after (`later` is undefined at the last). */
  dates?: { text: string; earlier?: () => void; later?: () => void };
  /** In place of the list when nobody is in it. */
  empty: ReactNode;
  /** Said to somebody who is the only one in it, with the way to more friends. */
  invite?: string;
  /** A rule of what counts, below. */
  foot?: string;
  testID?: string;
}) {
  const { t } = useTranslation("common");
  const { colors } = useTheme();
  const [all, setAll] = useState(false);
  const { places, more } = shownPlaces(entries, mine, all);
  return (
    <Card testID={testID} className="overflow-hidden">
      {dates && (
        <View className="min-h-9 flex-row items-center gap-1 border-b border-line px-2">
          {dates.earlier && (
            <IconButton
              testID="ranking-earlier"
              label={t("ranking.earlier")}
              icon={<ChevronLeft size={20} color={colors.ink} />}
              onPress={dates.earlier}
            />
          )}
          <Text
            className={`flex-1 text-xs font-bold text-ink-soft ${dates.earlier ? "text-center" : "px-2"}`}
          >
            {dates.text}
          </Text>
          {dates.earlier && (
            <IconButton
              testID="ranking-later"
              label={t("ranking.later")}
              icon={<ChevronRight size={20} color={colors.ink} />}
              disabled={!dates.later}
              onPress={() => dates.later?.()}
            />
          )}
        </View>
      )}
      {notRead(read) ? (
        <NotRead
          query={read}
          namespace={namespace}
          compact
          testID={`${testID}-failed`}
          loading={
            <Held>
              <View className="gap-3 p-4">
                <Skeleton className="h-11 w-full" />
                <Skeleton className="h-11 w-full" />
                <Skeleton className="h-11 w-full" />
              </View>
            </Held>
          }
        />
      ) : places.length === 0 ? (
        empty
      ) : (
        <View accessibilityLabel={label} className={waiting ? "opacity-50" : ""}>
          {places.map(({ place, apart }) => (
            <View key={place.user?.id ?? place.rank}>
              {apart && <Text className="py-1 text-center text-ink-faint">⋯</Text>}
              <PlaceRow place={place} waiting={waiting} />
            </View>
          ))}
        </View>
      )}
      {more > 0 && (
        <Button testID="ranking-all" variant="ghost" size="sm" block onPress={() => setAll(true)}>
          {t("ranking.all")}
        </Button>
      )}
      {invite && !notRead(read) && aloneInIt(entries) && (
        <View className="m-3 flex-row items-center gap-3 rounded-2xl bg-surface-2 p-3">
          <Text className="text-2xl">👯</Text>
          <Text className="flex-1 text-sm font-bold text-ink-soft">{invite}</Text>
          <Button size="sm" variant="lime" onPress={() => router.push("/add-friend")}>
            {t("ranking.addFriends")}
          </Button>
        </View>
      )}
      {foot && <Text className="px-4 pt-3 pb-3 text-xs text-ink-faint">{foot}</Text>}
    </Card>
  );
}

function PlaceRow({ place, waiting }: { place: RankedPerson; waiting?: boolean }) {
  return (
    <UserRow
      testID={place.me ? "ranking-me" : `ranking-${place.user?.handle}`}
      user={place.user}
      link={false}
      hideHandle
      you={place.me}
      selected={place.me}
      onPress={place.onOpen}
      hint={place.opens}
      note={place.note}
      leading={
        <Text className="w-8 text-center text-lg font-black text-ink">
          {waiting ? " " : rankMark(place.rank)}
        </Text>
      }
    >
      <Text className="font-black text-ink">
        {waiting ? " " : place.value}
        {!waiting && place.unit ? (
          <Text className="text-xs font-bold text-ink-faint">{` ${place.unit}`}</Text>
        ) : null}
      </Text>
    </UserRow>
  );
}
