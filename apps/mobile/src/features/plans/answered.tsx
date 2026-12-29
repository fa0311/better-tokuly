import { useInfiniteQuery } from "@tanstack/react-query";
import { plans } from "@tokuly/api";
import { planQueries, rsvpKey } from "@tokuly/core/plans";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Heading } from "#/components/block";
import { Chip } from "#/components/card";
import { ChoiceChips } from "#/components/choice-chips";
import { UserRow } from "#/components/identity";
import { LoadMore } from "#/components/load-more";
import { NotRead, notRead } from "#/components/page";
import { sticker, useTheme } from "#/lib/theme";
import { CheckedIn } from "./checked-in";
import { planClient } from "./data";

const LISTS = [
  { key: "going", rsvp: plans.Rsvp.GOING },
  { key: "maybe", rsvp: plans.Rsvp.MAYBE },
  { key: "waitlisted", rsvp: plans.Rsvp.WAITLISTED },
  { key: "interested", rsvp: plans.Rsvp.INTERESTED },
] as const;

/**
 * Who answered a community's plan, one answer at a time and in pages: it may be hundreds, where a
 * plan among friends has everyone on one page (`Participants`).
 */
export function Answered({ plan }: { plan: plans.Plan }) {
  const { t } = useTranslation("plans");
  const { colors } = useTheme();
  const [list, setList] = useState<(typeof LISTS)[number]["key"]>("going");
  const rsvp = LISTS.find((each) => each.key === list)?.rsvp ?? plans.Rsvp.GOING;
  const query = useInfiniteQuery(planQueries.people(planClient, plan.id, rsvp));
  const people = query.data?.pages.flatMap((page) => page.participants);
  return (
    <View className="gap-3">
      <View className="px-1">
        <Heading>{t("people.answered")}</Heading>
      </View>
      <ChoiceChips
        testID="answered"
        label={t("people.answered")}
        options={LISTS.map(({ key, rsvp: each }) => ({
          value: key,
          label: `${t(`rsvp.short.${rsvpKey(each)}`)} ${plan.counts?.[key] ?? 0}`,
        }))}
        value={list}
        onChange={setList}
      />
      <View
        testID="plan-answered"
        className="gap-1 rounded-card bg-surface p-2"
        style={sticker(colors, "sm")}
      >
        {notRead(query) ? (
          <NotRead query={query} compact namespace="plans" />
        ) : people?.length === 0 ? (
          <Text className="py-4 text-center text-sm font-bold text-ink-soft">
            {t("people.nobody")}
          </Text>
        ) : (
          people?.map((participant) => (
            <UserRow
              key={participant.user?.id}
              testID={`answered-${participant.user?.handle}`}
              user={participant.user}
              size="sm"
              hideHandle
              badges={
                <>
                  {participant.role === plans.PlanRole.HOST && <Chip>{t("people.host")}</Chip>}
                  {participant.waitlistPosition > 0 && (
                    <Text className="text-xs font-black text-ink-soft">
                      #{participant.waitlistPosition}
                    </Text>
                  )}
                </>
              }
              note={
                participant.comment ? (
                  <Text className="text-sm text-ink-soft">「{participant.comment}」</Text>
                ) : undefined
              }
            >
              <CheckedIn plan={plan} participant={participant} />
            </UserRow>
          ))
        )}
        <LoadMore query={query} button testID="answered-more" />
      </View>
    </View>
  );
}
