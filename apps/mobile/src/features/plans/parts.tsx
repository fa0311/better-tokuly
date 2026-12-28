import type { common } from "@tokuly/api";
import { plans } from "@tokuly/api";
import { rsvpKey } from "@tokuly/core/plans";
import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Button } from "#/components/button";
import { UserFace } from "#/components/identity";
import { NotRead, Page } from "#/components/page";
import { INK_ON_BRIGHT } from "#/lib/theme";

const RSVP_TONE: Record<number, { box: string; ink?: string }> = {
  [plans.Rsvp.GOING]: { box: "bg-lime", ink: INK_ON_BRIGHT },
  [plans.Rsvp.MAYBE]: { box: "bg-sun", ink: INK_ON_BRIGHT },
  [plans.Rsvp.DECLINED]: { box: "bg-surface-3" },
  [plans.Rsvp.INVITED]: { box: "bg-pink", ink: "#ffffff" },
  [plans.Rsvp.WAITLISTED]: { box: "bg-sky", ink: INK_ON_BRIGHT },
  [plans.Rsvp.INTERESTED]: { box: "bg-mint", ink: INK_ON_BRIGHT },
};

/** A small pill: a word on a colour ("中止", "あした"). */
export function Chip({ label, box, ink }: { label: string; box: string; ink?: string }) {
  return (
    <View className={`rounded-full px-2.5 py-0.5 ${box}`}>
      <Text
        numberOfLines={1}
        className={`text-xs font-black ${ink ? "" : "text-ink-soft"}`}
        style={ink ? { color: ink } : undefined}
      >
        {label}
      </Text>
    </View>
  );
}

/** Someone's answer to a plan as a chip ("行く", "未回答"). */
export function RsvpChip({ rsvp }: { rsvp: plans.Rsvp }) {
  const { t } = useTranslation("plans");
  const tone = RSVP_TONE[rsvp] ?? RSVP_TONE[plans.Rsvp.INVITED]!;
  return <Chip label={t(`rsvp.short.${rsvpKey(rsvp)}`)} box={tone.box} ink={tone.ink} />;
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
    year && month
      ? new Intl.DateTimeFormat(i18n.language, { month: "short", timeZone: "UTC" }).format(
          Date.UTC(year, month - 1, 1),
        )
      : "";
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
