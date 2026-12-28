import { useMutation, useQueryClient } from "@tanstack/react-query";
import { common, community } from "@tokuly/api";
import { type Offers, offers, type Subjects, type Surface } from "@tokuly/core/actions";
import { attendanceAnswer, communityKeys, placesLeft } from "@tokuly/core/community";
import { COMMUNITY_ANSWERS } from "@tokuly/core/community/answers";
import { router } from "expo-router";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "#/components/toast";
import { ActionRow, type ActionRuns } from "#/features/engagement/action-tiles";
import { useShareSheet } from "#/features/engagement/share-sheet";
import { useWayThere } from "#/features/map/way-there";
import { errorMessage } from "#/lib/errors";
import { openInMaps } from "#/lib/maps";
import { say } from "#/lib/say";
import { asAccount, eventClient, NS } from "./data";
import { useJoin } from "./membership";

const A = community.AttendanceStatus;
const R = community.RsvpAnswer;

/** An event as the subject of `@tokuly/core/actions`. */
export const eventSubject = (
  event: community.CalendarEvent,
  c: community.Community,
): Subjects["event"] => ({
  id: event.id,
  community: c.handle,
  at: event.online ? undefined : event.place?.location,
  called: event.online ? undefined : event.place?.name,
});

export const eventOffers = (
  event: community.CalendarEvent,
  c: community.Community,
  surface: Surface,
): Offers =>
  offers(
    "event",
    eventSubject(event, c),
    {
      cancelled: event.cancelled,
      endsAt: event.endsAt,
      viewer: c.viewer,
      visibility: c.visibility,
      now: Date.now(),
    },
    { surface, client: "app" },
  );

/** The three answers to an event, the one given marked; a full event puts "going" on the waitlist. */
export function useRsvp(event: community.CalendarEvent) {
  const { t } = useTranslation(NS);
  const queryClient = useQueryClient();
  const rsvp = useMutation({
    // The answer is the member's who gave it: another account that took over meanwhile hears nothing.
    mutationFn: (answer: community.RsvpAnswer) =>
      asAccount(() => eventClient().rsvp({ eventId: event.id, answer })),
    onSuccess: (answer) => {
      const next = answer?.event;
      if (!next) return;
      queryClient.setQueryData(communityKeys.event(event.id), next);
      void queryClient.invalidateQueries({ queryKey: communityKeys.attendeeLists(event.id) });
      void queryClient.invalidateQueries({
        queryKey: communityKeys.eventLists(event.communityId),
      });
      void queryClient.invalidateQueries({ queryKey: communityKeys.myEvents });
      say(COMMUNITY_ANSWERS, attendanceAnswer(next.viewer?.status), {
        position: next.viewer?.waitlistPosition,
      });
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: NS })),
  });
  const status = event.viewer?.status ?? A.UNSPECIFIED;
  const wantsToGo = status === A.GOING || status === A.WAITLISTED;
  const option = (key: string, answer: community.RsvpAnswer, active: boolean, label: string) => ({
    key,
    active,
    label,
    choose: () => void (active || rsvp.mutate(answer)),
  });
  return {
    pending: rsvp.isPending,
    options: [
      option(
        "going",
        R.GOING,
        wantsToGo,
        status === A.WAITLISTED
          ? t("event.rsvp.waitlisted")
          : placesLeft(event) === 0 && !wantsToGo
            ? t("event.rsvp.joinWaitlist")
            : t("event.rsvp.going"),
      ),
      option("interested", R.INTERESTED, status === A.INTERESTED, t("event.rsvp.interested")),
      option("not-going", R.NOT_GOING, status === A.NOT_GOING, t("event.rsvp.notGoing")),
    ],
  };
}

/** What an event's actions do, wherever it is shown; render `sheets` once beside them. */
export function useEventRuns(
  event: community.CalendarEvent,
  c: community.Community,
  { comments, join }: { comments?: () => void; join?: () => void } = {},
): { runs: ActionRuns; sheets: ReactNode } {
  const rsvp = useRsvp(event);
  const at = event.place?.location;
  const wayThere = useWayThere(at && { lat: at.lat, lng: at.lng, name: event.place?.name ?? "" });
  const share = useShareSheet(
    { type: common.SubjectType.COMMUNITY_EVENT, id: event.id },
    { title: event.title },
  );
  return {
    runs: {
      joinCommunity: join,
      join: rsvp.options.map(({ key, label, active, choose }) => ({
        key: `rsvp-${key}`,
        label: active ? `✓ ${label}` : label,
        onPress: choose,
      })),
      wayThere: wayThere.open,
      directions: () => event.place && openInMaps(event.place),
      comments: comments ?? (() => router.push(`/g/${c.handle}/e/${event.id}?comments=1`)),
      share: share.open,
    },
    sheets: (
      <>
        {wayThere.sheet}
        {share.sheet}
      </>
    ),
  };
}

/** The event's actions at the foot of a card of it. */
export function EventActionRow({
  event,
  community: c,
}: {
  event: community.CalendarEvent;
  community: community.Community;
}) {
  const joining = useJoin(c);
  const { runs, sheets } = useEventRuns(event, c, { join: joining.press });
  return (
    <>
      <ActionRow offers={eventOffers(event, c, "row")} about={event.title} runs={runs} />
      {sheets}
      {joining.sheet}
    </>
  );
}
