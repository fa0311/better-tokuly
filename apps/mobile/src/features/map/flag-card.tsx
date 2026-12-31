import { useQuery, useQueryClient } from "@tanstack/react-query";
import { plans } from "@tokuly/api";
import type { FlagSubject } from "@tokuly/core/happenings";
import { planDay, planInLists, planQueries, planTimeText, untilText } from "@tokuly/core/plans";
import { orHeld } from "@tokuly/core/query";
import { type Href, router } from "expo-router";
import { ChevronRight } from "lucide-react-native";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Chip } from "#/components/card";
import { ScrollView } from "#/components/scroll-view";
import { ActionTiles } from "#/features/engagement/action-tiles";
import { planClient, usePlanZone } from "#/features/plans/data";
import { OnTheWay, usePlanTrips } from "#/features/plans/on-the-way";
import { AvatarStack, MyAnswerChip, PlanEmoji } from "#/features/plans/parts";
import { PlanActions } from "#/features/plans/plan-actions";
import { useTheme } from "#/lib/theme";

/** The plan's own tile at the head of its sheet, as on its card and its page; its place is kept while it is read. */
export function FlagFace({ flag: { id } }: { flag: FlagSubject }) {
  const zone = usePlanZone();
  const queryClient = useQueryClient();
  // Unread is quiet: the card under it says so.
  const read = useQuery(planQueries.plan(planClient, id));
  const plan = orHeld(read, () => planInLists(queryClient, id));
  if (!plan) return <View className="size-14" />;
  return <PlanEmoji emoji={plan.emoji} day={planDay(plan.time, zone)} size="md" />;
}

/**
 * A plan at its flag on the map, as the web's: when and where, one's answer, and what can be done
 * with it.
 */
export function FlagCard({ flag: { id } }: { flag: FlagSubject }) {
  const { t, i18n } = useTranslation("plans");
  const zone = usePlanZone();
  const queryClient = useQueryClient();
  const read = useQuery(planQueries.plan(planClient, id));
  // The flag was drawn from a list that holds it.
  const plan = orHeld(read, () => planInLists(queryClient, id));
  if (!plan) return <NoFlag words={read.isPending ? "" : t("plan.notFound")} />;
  const cancelled = plan.status === plans.PlanStatus.CANCELLED;
  const until = !cancelled && !plan.over ? untilText(i18n, plan.time, zone) : undefined;
  const people = plan.participants.flatMap(({ user }) => (user ? [user] : []));
  return (
    <Card
      title={plan.title}
      when={[planTimeText(i18n, plan.time, zone), until].filter(Boolean).join(" · ")}
      actions={
        <PlanActions plan={plan} surface="mapCard">
          {(shown, runs) => <ActionTiles offers={shown} about={plan.title} runs={runs} />}
        </PlanActions>
      }
      page={`/plans/${plan.id}`}
      pageName={t("map:flag.plan")}
      place={plan.place?.name}
      answer={
        cancelled ? <Chip tone="danger">{t("plan.cancelled")}</Chip> : <MyAnswerChip plan={plan} />
      }
      faces={<AvatarStack users={people} total={plan.counts?.going ?? people.length} />}
      going={t("plan.goingCount", { count: plan.counts?.going ?? 0 })}
      coming={<PlanTrips plan={plan} />}
    />
  );
}

/** In the line that is there anyway, so nothing moves when the first of them sets off. */
function PlanTrips({ plan }: { plan: plans.Plan }) {
  const trips = usePlanTrips(plan);
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      className="min-w-0 flex-1"
      contentContainerClassName="items-center gap-2"
    >
      {trips.map((trip) => (
        <OnTheWay key={trip.id} trip={trip} face />
      ))}
    </ScrollView>
  );
}

/** What can be done first, then the line that leads to its page. */
function Card({
  title,
  when,
  actions,
  page,
  pageName,
  place,
  answer,
  faces,
  going,
  coming,
}: {
  title: string;
  when: string;
  /** Nothing while what decides them is read: their row is kept. */
  actions: ReactNode;
  page: string | null | undefined;
  pageName: string;
  place: string | undefined;
  answer: ReactNode;
  faces?: ReactNode;
  going: string;
  coming?: ReactNode;
}) {
  const { colors } = useTheme();
  return (
    <View testID="flag-card" className="gap-2 pt-1">
      <Text className="text-sm font-bold text-ink-soft">{when}</Text>
      <View className="min-h-16">{actions}</View>
      <Pressable
        testID="flag-page"
        accessibilityRole="link"
        accessibilityLabel={`${title} · ${pageName}`}
        disabled={!page}
        onPress={() => page && router.push(page as Href)}
        className="-mx-2 h-11 flex-row items-center gap-2 rounded-2xl px-2 active:bg-surface-2"
      >
        <Text numberOfLines={1} className="min-w-0 flex-1 text-sm font-bold text-ink-soft">
          {place || pageName}
        </Text>
        {answer}
        <ChevronRight size={20} color={colors["ink-soft"]} />
      </Pressable>
      <View className="h-11 flex-row items-center gap-3">
        {faces}
        <Text className="text-xs font-bold text-ink-soft">{going}</Text>
        {coming}
      </View>
    </View>
  );
}

/** Taken back while its flag was still on the map; nothing until that is known, in the same room. */
function NoFlag({ words }: { words: string }) {
  return (
    <View className="min-h-48 items-center justify-center">
      <Text className="text-sm font-bold text-ink-soft">{words}</Text>
    </View>
  );
}
