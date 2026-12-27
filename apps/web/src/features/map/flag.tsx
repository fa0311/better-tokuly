import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { type community, plans, toMillis } from "@tokuly/api";
import type { Offers } from "@tokuly/core/actions";
import { eventHref, eventInLists } from "@tokuly/core/community";
import type { FlagSubject } from "@tokuly/core/happenings";
import { planDay, planInLists, planQueries, planTimeText, untilText } from "@tokuly/core/plans";
import { orHeld } from "@tokuly/core/query";
import { ChevronRight } from "lucide-react";
import type { ReactNode } from "react";
import { Chip } from "#/components/ui/card";
import { useCommunity, useEvent } from "#/features/community/api";
import { eventOffers, useEventRuns } from "#/features/community/event-actions";
import { MyAnswerChip } from "#/features/community/events";
import { useJoin } from "#/features/community/join";
import { useWhen } from "#/features/community/parts";
import { type ActionRuns, ActionTiles, linkTo } from "#/features/engagement";
import { planClient } from "#/features/plans/api";
import { planTimeZone } from "#/features/plans/dates";
import { AvatarStack, PlanEmoji } from "#/features/plans/parts";
import { planOffers, usePlanRuns } from "#/features/plans/plan/actions";
import { OnTheWay, usePlanTrips } from "#/features/plans/plan/on-the-way";
import { RsvpChip } from "#/features/plans/plan/plan-card";
import { useTranslation } from "#/lib/use-translation";
import { MapSheet } from "./sheet";
import { useMapUi } from "./ui-store";

/** A plan or an event at its flag on the map: when and where, one's answer, and what can be done with it. */
export function FlagSheet({ flag }: { flag: FlagSubject }) {
  return flag.kind === "plan" ? <PlanSheet id={flag.id} /> : <EventSheet id={flag.id} />;
}

function PlanSheet({ id }: { id: string }) {
  const { t, i18n } = useTranslation(["plans", "map"]);
  const queryClient = useQueryClient();
  const read = useQuery(planQueries.plan(planClient, id));
  // The flag was drawn from a list that holds it.
  const plan = orHeld(read, () => planInLists(queryClient, id));
  if (!plan) return <NoFlag title={read.isPending ? "" : t("plan.notFound")} />;
  const zone = planTimeZone();
  const cancelled = plan.status === plans.PlanStatus.CANCELLED;
  const until = !cancelled && !plan.over ? untilText(i18n, plan.time, zone) : undefined;
  const people = plan.participants.flatMap(({ user }) => (user ? [user] : []));
  return (
    <CardSheet
      title={plan.title}
      subtitle={[planTimeText(i18n, plan.time, zone), until].filter(Boolean).join(" · ")}
      leading={<PlanEmoji emoji={plan.emoji} day={planDay(plan.time, zone)} size="md" />}
      actions={<PlanActions plan={plan} />}
      page={`/plans/${plan.id}`}
      pageName={t("map:flag.plan")}
      place={plan.place?.name}
      answer={
        cancelled ? (
          <Chip className="bg-danger text-white">{t("plan.cancelled")}</Chip>
        ) : (
          <RsvpChip rsvp={plan.myRsvp} />
        )
      }
      going={
        <>
          <AvatarStack users={people} total={plan.counts?.going ?? people.length} />
          <span className="shrink-0">
            {t("plan.goingCount", { count: plan.counts?.going ?? 0 })}
          </span>
          <PlanTrips plan={plan} />
        </>
      }
    />
  );
}

/** In the line that is there anyway, so nothing moves when the first of them sets off. */
function PlanTrips({ plan }: { plan: plans.Plan }) {
  const trips = usePlanTrips(plan);
  return (
    <span className="flex min-w-0 flex-1 items-center gap-2 overflow-x-auto overscroll-x-contain">
      {trips.map((trip) => (
        <OnTheWay key={trip.id} trip={trip} face />
      ))}
    </span>
  );
}

function PlanActions({ plan }: { plan: plans.Plan }) {
  const { runs, sheets } = usePlanRuns(plan);
  return (
    <Tiles offers={planOffers(plan, "mapCard")} about={plan.title} runs={runs} dialogs={sheets} />
  );
}

function EventSheet({ id }: { id: string }) {
  const { t } = useTranslation("community");
  const queryClient = useQueryClient();
  const read = useEvent(id);
  const event = orHeld(read, () => eventInLists(queryClient, id));
  if (!event) return <NoFlag title={read.isPending ? "" : t("event.gone")} />;
  return <EventCardSheet event={event} />;
}

function EventCardSheet({ event }: { event: community.CalendarEvent }) {
  const { t } = useTranslation(["community", "map"]);
  const when = useWhen();
  const { data: c } = useCommunity(event.communityId);
  return (
    <CardSheet
      title={event.title}
      subtitle={when(toMillis(event.startsAt))}
      leading={
        <span className="grid size-12 shrink-0 place-items-center rounded-2xl border-2 border-ink bg-sun text-2xl">
          🎪
        </span>
      }
      actions={c && <EventActions event={event} community={c} />}
      page={c && eventHref(c.handle, event.id)}
      pageName={t("map:flag.event")}
      place={event.place?.name}
      answer={
        event.cancelled ? (
          <Chip className="bg-coral text-white">{t("event.cancelled")}</Chip>
        ) : (
          <MyAnswerChip event={event} />
        )
      }
      going={
        <span>
          {event.capacity > 0
            ? t("event.goingOf", { count: event.goingCount, capacity: event.capacity })
            : t("event.going", { count: event.goingCount })}
        </span>
      }
    />
  );
}

function EventActions({
  event,
  community: c,
}: {
  event: community.CalendarEvent;
  community: community.Community;
}) {
  const joining = useJoin(c);
  const { runs, sheets } = useEventRuns(event, c, { join: joining.press });
  return (
    <Tiles
      offers={eventOffers(event, c, "mapCard")}
      about={event.title}
      runs={runs}
      dialogs={
        <>
          {sheets}
          {joining.dialogs}
        </>
      }
    />
  );
}

function Tiles({
  dialogs,
  ...tiles
}: {
  offers: Offers;
  about: string;
  runs: ActionRuns;
  dialogs: ReactNode;
}) {
  return (
    <>
      <ActionTiles {...tiles} />
      {dialogs}
    </>
  );
}

/** The one shape of both: what can be done first, then the line that leads to its page. */
function CardSheet({
  title,
  subtitle,
  leading,
  actions,
  page,
  pageName,
  place,
  answer,
  going,
}: {
  title: string;
  subtitle: string;
  leading: ReactNode;
  /** Nothing while what decides them is read: their row is kept. */
  actions: ReactNode;
  page: string | null | undefined;
  pageName: string;
  place: string | undefined;
  answer: ReactNode;
  going: ReactNode;
}) {
  const { stack, back, close } = useMapUi();
  const line = (
    <>
      <span className="min-w-0 flex-1 truncate">{place || pageName}</span>
      {answer}
      <ChevronRight className="size-5 shrink-0" aria-hidden />
    </>
  );
  const look = "-mx-2 mt-2 flex h-11 items-center gap-2 rounded-2xl px-2 text-sm font-bold";
  return (
    <MapSheet
      testId="flag-sheet"
      title={title}
      subtitle={subtitle}
      leading={leading}
      onBack={stack.length > 1 ? back : undefined}
      onClose={close}
    >
      <div className="min-h-17 pt-1">{actions}</div>
      {page ? (
        <Link
          {...linkTo(page)}
          aria-label={`${title} · ${pageName}`}
          className={`pressable ${look} text-ink-soft hover:bg-surface-2`}
        >
          {line}
        </Link>
      ) : (
        <p className={`${look} text-ink-soft`}>{line}</p>
      )}
      <div className="flex h-11 items-center gap-3 text-xs font-bold text-ink-soft">{going}</div>
    </MapSheet>
  );
}

/** Taken back while its flag was still on the map. */
function NoFlag({ title }: { title: string }) {
  const { stack, back, close } = useMapUi();
  return (
    <MapSheet
      testId="flag-sheet"
      title={title}
      onBack={stack.length > 1 ? back : undefined}
      onClose={close}
    >
      <div className="h-37" />
    </MapSheet>
  );
}
