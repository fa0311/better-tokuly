import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { common, community } from "@tokuly/api";
import { type Offers, offers, type Subjects, type Surface } from "@tokuly/core/actions";
import { communityKeys, eventHref, placesLeft } from "@tokuly/core/community";
import { Check, Star, X } from "lucide-react";
import type { ReactNode } from "react";
import { toast } from "sonner";
import { commentsAt } from "#/features/comments";
import { ActionRow, type ActionRuns, useShareEntries, useWayThere } from "#/features/engagement";
import { errorMessage } from "#/lib/errors";
import { openInMaps } from "#/lib/maps";
import { useTranslation } from "#/lib/use-translation";
import { eventClient, NS } from "./api";
import { useJoin } from "./join";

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
    { surface, client: "web" },
  );

/** The three answers to an event, the one given marked; a full event puts "going" on the waitlist. */
export function useRsvp(event: community.CalendarEvent) {
  const { t } = useTranslation(NS);
  const queryClient = useQueryClient();
  const rsvp = useMutation({
    mutationFn: (answer: community.RsvpAnswer) => eventClient().rsvp({ eventId: event.id, answer }),
    onSuccess: ({ event: next }) => {
      if (!next) return;
      queryClient.setQueryData(communityKeys.event(event.id), next);
      void queryClient.invalidateQueries({ queryKey: communityKeys.attendeeLists(event.id) });
      void queryClient.invalidateQueries({
        queryKey: communityKeys.eventLists(event.communityId),
      });
      void queryClient.invalidateQueries({ queryKey: communityKeys.myEvents });
      const status = next.viewer?.status;
      if (status === A.WAITLISTED)
        toast(t("event.toast.waitlisted", { position: next.viewer?.waitlistPosition }), {
          icon: "⏳",
        });
      else if (status === A.GOING) toast.success(t("event.toast.going"));
      else if (status === A.INTERESTED) toast(t("event.toast.interested"), { icon: "⭐" });
      else toast(t("event.toast.notGoing"));
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: NS })),
  });
  const status = event.viewer?.status ?? A.UNSPECIFIED;
  const wantsToGo = status === A.GOING || status === A.WAITLISTED;
  const option = (
    key: string,
    answer: community.RsvpAnswer,
    active: boolean,
    label: string,
    icon: ReactNode,
  ) => ({ key, active, label, icon, choose: () => void (active || rsvp.mutate(answer)) });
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
        <Check className="size-4" />,
      ),
      option(
        "interested",
        R.INTERESTED,
        status === A.INTERESTED,
        t("event.rsvp.interested"),
        <Star className="size-4" />,
      ),
      option(
        "not-going",
        R.NOT_GOING,
        status === A.NOT_GOING,
        t("event.rsvp.notGoing"),
        <X className="size-4" />,
      ),
    ],
  };
}

/** What an event's actions do, wherever it is shown; render `sheets` once beside them. */
export function useEventRuns(
  event: community.CalendarEvent,
  c: community.Community,
  { comments, join }: { comments?: () => void; join?: () => void } = {},
): { runs: ActionRuns; sheets: ReactNode } {
  const router = useRouter();
  const rsvp = useRsvp(event);
  const path = eventHref(c.handle, event.id);
  const at = event.place?.location;
  const wayThere = useWayThere(at && { lat: at.lat, lng: at.lng, name: event.place?.name ?? "" });
  const share = useShareEntries(
    { type: common.SubjectType.COMMUNITY_EVENT, id: event.id },
    { title: event.title },
  );
  return {
    runs: {
      joinCommunity: join,
      join: rsvp.options.map(({ key, label, icon, choose }) => ({
        id: key,
        label,
        icon,
        onSelect: choose,
      })),
      wayThere: wayThere.open,
      directions: () => event.place && openInMaps(event.place),
      comments: comments ?? (() => void router.navigate({ href: commentsAt(path) })),
      share: share.actions,
    },
    sheets: (
      <>
        {wayThere.dialog}
        {share.sheets}
      </>
    ),
  };
}

/** The event's actions at the foot of a card of it; `join` joins its community (`useJoin`). */
export function EventActionRow({
  event,
  community: c,
  className,
}: {
  event: community.CalendarEvent;
  community: community.Community;
  className?: string;
}) {
  const joining = useJoin(c);
  const { runs, sheets } = useEventRuns(event, c, { join: joining.press });
  return (
    <>
      <ActionRow
        offers={eventOffers(event, c, "row")}
        about={event.title}
        runs={runs}
        className={className}
      />
      {sheets}
      {joining.dialogs}
    </>
  );
}
