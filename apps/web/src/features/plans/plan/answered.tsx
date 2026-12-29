import { useInfiniteQuery } from "@tanstack/react-query";
import { plans } from "@tokuly/api";
import { quoted } from "@tokuly/core/format";
import { planQueries, rsvpKey } from "@tokuly/core/plans";
import { useState } from "react";
import { UserRow } from "#/components/identity";
import { Heading } from "#/components/ui/block";
import { Chip } from "#/components/ui/card";
import { ChoiceChips } from "#/components/ui/choice-chips";
import { LoadMore } from "#/components/ui/load-more";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Skeleton } from "#/components/ui/page";
import { useTranslation } from "#/lib/use-translation";
import { planClient } from "../api";
import { CheckedIn } from "./checked-in";

const LISTS = [
  { rsvp: plans.Rsvp.GOING, count: "going" },
  { rsvp: plans.Rsvp.MAYBE, count: "maybe" },
  { rsvp: plans.Rsvp.WAITLISTED, count: "waitlisted" },
  { rsvp: plans.Rsvp.INTERESTED, count: "interested" },
] as const;

/**
 * Who answered a community's plan, one answer at a time and in pages: it may be hundreds, where a
 * plan among friends has everyone on one page (`Participants`).
 */
export function Answered({ plan }: { plan: plans.Plan }) {
  const { t, i18n } = useTranslation("plans");
  const [rsvp, setRsvp] = useState<plans.Rsvp>(plans.Rsvp.GOING);
  const list = useInfiniteQuery(planQueries.people(planClient, plan.id, rsvp));
  const people = list.data?.pages.flatMap((page) => page.participants);
  return (
    <section>
      <Heading level={3} oneLine className="mb-2 px-1">
        {t("people.answered")}
      </Heading>
      <ChoiceChips<plans.Rsvp>
        label={t("people.answered")}
        rail
        options={LISTS.map(({ rsvp: value, count }) => ({
          value,
          label: `${t(`rsvp.short.${rsvpKey(value)}`)} ${plan.counts?.[count] ?? 0}`,
        }))}
        value={rsvp}
        onChange={setRsvp}
      />
      <div className="mt-2 rounded-card bg-surface p-1.5">
        {notRead(list) ? (
          <NotRead query={list} loading={<Skeleton className="h-14" />} namespace="plans" />
        ) : people?.length === 0 ? (
          <p className="px-3 py-6 text-center text-sm text-ink-faint">{t("people.nobody")}</p>
        ) : (
          <>
            {people?.map((participant) => (
              <UserRow
                key={participant.user?.id}
                user={participant.user}
                className="rounded-2xl px-3 py-2.5"
                hideHandle
                badges={
                  <>
                    {participant.role === plans.PlanRole.HOST && (
                      <Chip className="h-5 shrink-0 bg-sun px-2 text-[11px] text-[#17122b]">
                        {t("people.host")}
                      </Chip>
                    )}
                    {participant.waitlistPosition > 0 && (
                      <Chip className="h-5 shrink-0 px-2 text-[11px]">
                        #{participant.waitlistPosition}
                      </Chip>
                    )}
                  </>
                }
                note={
                  participant.comment && (
                    <span className="text-sm break-words text-ink-soft">
                      {quoted(i18n.language, participant.comment)}
                    </span>
                  )
                }
              >
                <CheckedIn plan={plan} participant={participant} />
              </UserRow>
            ))}
            <LoadMore query={list} />
          </>
        )}
      </div>
    </section>
  );
}
