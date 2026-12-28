import { type QueryKey, useQueryClient } from "@tanstack/react-query";
import { footprintKeys } from "@tokuly/core/footprints";
import { formatMonth } from "@tokuly/core/format";
import { historyKeys } from "@tokuly/core/history";
import {
  isCurrentRecap,
  parseRecap,
  RECAP_CHAPTERS,
  RECAP_SPANS,
  type RecapChapter,
  type RecapPeriod,
  type RecapSearch,
  type RecapSpan,
  recapOf,
  recapParam,
  recapPeriod,
  recapRange,
  recapSpan,
  shiftRecap,
} from "@tokuly/core/lookback";
import { momentKeys } from "@tokuly/core/moments";
import { placeKeys } from "@tokuly/core/places";
import { router } from "expo-router";
import { ChevronLeft, ChevronRight } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { ChoiceChips } from "#/components/choice-chips";
import { IconButton } from "#/components/icon-button";
import { Page } from "#/components/page";
import { Tabs } from "#/components/tabs";
import { FootprintsRecap } from "#/features/footprints/recap";
import { useAccountTimeZone, useAccountToday } from "#/features/history/data";
import { RecordingOff } from "#/features/history/recording-off";
import { StatsPanel } from "#/features/history/stats";
import { MomentsRecap } from "#/features/moments/recap";
import { RecapHighlights } from "#/features/notes/recap/recap-cards";
import { useTheme } from "#/lib/theme";

/** What each chapter reads, for a pull to read again. */
const READ: Record<RecapChapter, readonly QueryKey[]> = {
  highlights: [["feed", "recap"]],
  numbers: [historyKeys.all, footprintKeys.recap, placeKeys.all],
  moments: [momentKeys.calendars],
};

/**
 * `/recap`: a month or a year of one's own, in chapters, as on the web: the log's highlights as
 * cards to share, the numbers of going about, one's moments. The period is the route's `p`
 * (`2026-10`, `2026`; this month without it) and stays from chapter to chapter; the numbers can
 * also be of the last days or of all of time.
 */
export function RecapScreen(asked: { p?: string; chapter?: string }) {
  const { t, i18n } = useTranslation("lookback");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const today = useAccountToday();
  const zone = useAccountTimeZone();
  const search = parseRecap(asked);
  const { p } = search;
  const chapter: RecapChapter = search.chapter ?? "highlights";
  const period = recapPeriod(p, today);
  const span = recapSpan(p);
  const go = (next: { p?: RecapSearch["p"]; chapter: RecapChapter }) =>
    router.setParams({
      p: next.p === undefined ? undefined : String(next.p),
      chapter: next.chapter === "highlights" ? undefined : next.chapter,
    });
  const show = (next: RecapPeriod) => go({ p: recapParam(next, today), chapter });

  return (
    <Page
      testID="recap"
      refresh={() =>
        Promise.all(
          READ[chapter].map((queryKey) => queryClient.refetchQueries({ queryKey, type: "active" })),
        )
      }
    >
      <Tabs<RecapChapter>
        testID="recap-chapter"
        items={RECAP_CHAPTERS.map((value) => ({ value, label: t(`chapter.${value}`) }))}
        value={chapter}
        // The last days are of the numbers alone: any other chapter is of a month or a year.
        onChange={(next) => go({ p: span ? undefined : p, chapter: next })}
      />
      <ChoiceChips<"month" | "year" | RecapSpan>
        label={t("common:choose.period")}
        testID="recap-kind"
        value={span ?? (period.month ? "month" : "year")}
        onChange={(next) =>
          next === "month" || next === "year"
            ? show(recapOf(next, period, today))
            : go({ p: next, chapter })
        }
        options={[
          { value: "month", label: t("notes:recap.month") },
          { value: "year", label: t("notes:recap.year") },
          ...(chapter === "numbers"
            ? RECAP_SPANS.map((value) => ({ value, label: t(`span.${value}`) }))
            : []),
        ]}
      />
      <View className="flex-row items-center gap-1">
        <IconButton
          testID="recap-previous"
          label={t("notes:recap.previous")}
          icon={<ChevronLeft size={22} color={colors.ink} />}
          disabled={Boolean(span)}
          onPress={() => show(shiftRecap(period, -1))}
        />
        <Text
          testID="recap-period"
          accessibilityRole="header"
          accessibilityLiveRegion="polite"
          numberOfLines={1}
          className="min-w-0 flex-1 text-center text-lg font-black text-ink"
        >
          {span
            ? t(`span.${span}`)
            : period.month
              ? formatMonth(
                  `${period.year}-${String(period.month).padStart(2, "0")}`,
                  i18n.language,
                )
              : new Date(period.year, 0, 1).toLocaleDateString(i18n.language, { year: "numeric" })}
        </Text>
        <IconButton
          testID="recap-next"
          label={t("notes:recap.next")}
          icon={<ChevronRight size={22} color={colors.ink} />}
          disabled={Boolean(span) || isCurrentRecap(period, today)}
          onPress={() => show(shiftRecap(period, 1))}
        />
      </View>
      {chapter === "highlights" && <RecapHighlights period={period} />}
      {chapter === "numbers" && (
        <>
          <RecordingOff />
          <StatsPanel {...recapRange(p, today, zone)}>
            <FootprintsRecap />
          </StatsPanel>
        </>
      )}
      {chapter === "moments" && <MomentsRecap period={period} />}
    </Page>
  );
}
