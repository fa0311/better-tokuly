import type { common } from "@tokuly/api";
import { plans } from "@tokuly/api";
import { formatDate } from "@tokuly/core/format";
import { rsvpKey } from "@tokuly/core/plans";
import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Button } from "#/components/button";
import { Chip, type ChipTone } from "#/components/card";
import { UserFace } from "#/components/identity";
import { NotRead, Page } from "#/components/page";

const RSVP_TONE: Record<number, ChipTone> = {
  [plans.Rsvp.GOING]: "lime",
  [plans.Rsvp.MAYBE]: "sun",
  [plans.Rsvp.DECLINED]: "gray",
  [plans.Rsvp.INVITED]: "pink",
  [plans.Rsvp.WAITLISTED]: "sky",
  [plans.Rsvp.INTERESTED]: "mint",
};

/** Someone's answer to a plan as a chip ("行く", "未回答"). */
export function RsvpChip({ rsvp }: { rsvp: plans.Rsvp }) {
  const { t } = useTranslation("plans");
  return <Chip tone={RSVP_TONE[rsvp] ?? "pink"}>{t(`rsvp.short.${rsvpKey(rsvp)}`)}</Chip>;
}

/** The viewer's own answer to a plan; nothing where nobody asked them for one (a community's plan). */
export function MyAnswerChip({ plan }: { plan: plans.Plan }) {
  return rsvpKey(plan.myRsvp) === "none" ? null : <RsvpChip rsvp={plan.myRsvp} />;
}

/** A few faces overlapping, and how many more there are. */
export function AvatarStack({ users, total }: { users: common.UserSummary[]; total: number }) {
  const shown = users.slice(0, 4);
  const more = total - shown.length;
  return (
    <View className="flex-row items-center">
      {shown.map((user, index) => (
        <View key={user.id} style={{ marginLeft: index === 0 ? 0 : -8 }}>
          <UserFace link={false} user={user} size="xs" />
        </View>
      ))}
      {more > 0 && <Text className="ml-1.5 text-xs font-black text-ink-soft">+{more}</Text>}
    </View>
  );
}

/** A plan that is not on screen (yet): on its way, not read, or gone, with the way back to the plans. */
export function PlanMissing({ query }: Pick<Parameters<typeof NotRead>[0], "query">) {
  const { t } = useTranslation("plans");
  return (
    <Page testID="plan-missing">
      <NotRead
        query={query}
        namespace="plans"
        gone={<Button onPress={() => router.replace("/plans")}>{t("plan.backToPlans")}</Button>}
      />
    </Page>
  );
}

/**
 * The face of a plan on its tile: its emoji, or else the month and day it is on (a calendar
 * emoji would show a date of its own), or a calendar emoji while the day is to be decided.
 */
export function PlanEmoji({
  emoji,
  day,
  size,
}: {
  emoji: string;
  /** `YYYY-MM-DD` on the account's calendar (`planDay`). */
  day?: string;
  size: "md" | "lg";
}) {
  const box = size === "lg" ? "size-20 rounded-[22px]" : "size-14 rounded-2xl";
  const { i18n } = useTranslation("plans");
  const [year, month, date] = day?.split("-").map(Number) ?? [];
  const monthName =
    year && month ? formatDate(i18n.language, Date.UTC(year, month - 1, 1), "month", "UTC") : "";
  return (
    <View className={`items-center justify-center border-2 border-ink bg-brand-soft ${box}`}>
      {!emoji && month && date ? (
        <>
          <Text
            className={`font-black text-brand-strong ${size === "lg" ? "text-sm" : "text-[11px]"}`}
          >
            {monthName}
          </Text>
          <Text className={`font-black text-ink ${size === "lg" ? "text-3xl" : "text-2xl"}`}>
            {date}
          </Text>
        </>
      ) : (
        <Text className={size === "lg" ? "text-5xl leading-[60px]" : "text-3xl leading-10"}>
          {emoji || "📅"}
        </Text>
      )}
    </View>
  );
}
