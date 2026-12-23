import type { community } from "@tokuly/api";
import type { LinkActionsProps } from "#/seams/link-actions";
import { useCommunity, useEvent } from "./api";
import { EventActionRow } from "./event-actions";

/** An event's actions under its card in a conversation. */
export function EventLinkActions({ id }: LinkActionsProps) {
  const { data: event } = useEvent(id);
  return event ? <Row event={event} /> : null;
}

function Row({ event }: { event: community.CalendarEvent }) {
  const { data: c } = useCommunity(event.communityId);
  return c ? <EventActionRow event={event} community={c} /> : null;
}
